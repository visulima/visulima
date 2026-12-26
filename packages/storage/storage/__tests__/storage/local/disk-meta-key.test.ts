import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

import { temporaryDirectory } from "tempy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Files } from "../../../src/files";
import DiskStorage from "../../../src/storage/local/disk-storage";
import LocalMetaStorage from "../../../src/storage/local/local-meta-storage";
import MemoryMetaStorage from "../../../src/storage/memory/memory-meta-storage";
import type { File } from "../../../src/storage/utils/file";
import { ERRORS } from "../../../src/utils/errors";
import { waitForStorageReady } from "../../__helpers__/utils";

const invalidName = { UploadErrorCode: ERRORS.INVALID_FILE_NAME };

describe("diskStorage: names of metadata records", () => {
    let directory: string;

    const createStorage = async (options: Partial<ConstructorParameters<typeof DiskStorage>[0]> = {}): Promise<DiskStorage> => {
        const storage = new DiskStorage({ directory, ...options });

        await waitForStorageReady(storage);

        return storage;
    };

    const init = (id: string, originalName = "a.txt") => {
        return { contentType: "text/plain", id, metadata: {}, originalName, size: 3 };
    };

    const upload = async (storage: DiskStorage, id: string, originalName?: string): Promise<void> => {
        await storage.create(init(id, originalName));
        await storage.write({ body: Readable.from([Buffer.from("abc")]), contentLength: 3, id, start: 0 });
    };

    beforeEach(() => {
        directory = temporaryDirectory();
    });

    afterEach(async () => {
        await rm(directory, { force: true, recursive: true });
    });

    it("should not let one Files prefix read or delete the files of another through an uploaded record", async () => {
        expect.assertions(4);

        const adapter = await createStorage();
        const tenantA = new Files({ adapter, prefix: "tenant-a" });
        const tenantB = new Files({ adapter, prefix: "tenant-b" });

        await tenantB.upload("secret.txt", "secret");

        const record = JSON.stringify({ id: "report.txt", metadata: {}, name: "tenant-b/secret.txt", status: "completed" });

        await expect(tenantA.upload("report.txt.META", record)).rejects.toMatchObject(invalidName);
        await expect(tenantA.download("report.txt")).rejects.toMatchObject({ UploadErrorCode: ERRORS.FILE_NOT_FOUND });
        await expect(tenantA.delete("report.txt")).rejects.toMatchObject({ UploadErrorCode: ERRORS.FILE_NOT_FOUND });
        await expect(readFile(join(directory, "tenant-b/secret.txt"), "utf8")).resolves.toBe("secret");
    });

    it.each(["dir/report.META", "./dir/report.META", "dir//report.META", "dir/report.META.lock", "dir/report.META.0b0e7e0a-6c1c-4f57-9a55-2f4c5d1e7a10.tmp"])(
        "should refuse %s on every write and leave the record intact",
        async (name) => {
            expect.assertions(8);

            const storage = await createStorage();

            await upload(storage, "dir/report");

            const record = await readFile(join(directory, "dir/report.META"), "utf8");
            const write = vi.fn();

            await expect(storage.create(init(name))).rejects.toMatchObject(invalidName);
            await expect(storage.create(init(name), { ifNoneMatch: "*" })).rejects.toMatchObject(invalidName);
            await expect(storage.copy("dir/report", name)).rejects.toMatchObject(invalidName);
            await expect(storage.move("dir/report", name)).rejects.toMatchObject(invalidName);
            await expect(storage.replaceUpload(name, init(name), write)).rejects.toMatchObject(invalidName);

            expect(write).not.toHaveBeenCalled();
            await expect(readFile(join(directory, "dir/report.META"), "utf8")).resolves.toBe(record);
            await expect(storage.get({ id: "dir/report" })).resolves.toMatchObject({ content: Buffer.from("abc") });
        },
    );

    it("should refuse a client's filename that names a record", async () => {
        expect.assertions(2);

        const storage = await createStorage({ filename: (file) => file.originalName });

        await upload(storage, "own", "own.txt");

        await expect(storage.create(init("other", "own.META"))).rejects.toMatchObject(invalidName);
        await expect(storage.get({ id: "own" })).resolves.toMatchObject({ content: Buffer.from("abc"), name: "own.txt" });
    });

    it("should refuse a record's name when the metadata directory lies inside the upload directory", async () => {
        expect.assertions(2);

        const storage = await createStorage({ metaStorageConfig: { directory: join(directory, "meta") } });

        await upload(storage, "report");

        await expect(storage.create(init("meta/report.META"))).rejects.toMatchObject(invalidName);
        await expect(storage.create(init("report.META"))).resolves.toMatchObject({ name: "report.META" });
    });

    it.each(["report.META.txt", "report-META", "report.META.lock.txt", "META/report.txt"])("should store %s, which is no record's name", async (name) => {
        expect.assertions(1);

        const storage = await createStorage();

        await upload(storage, name);

        await expect(storage.get({ id: name })).resolves.toMatchObject({ content: Buffer.from("abc") });
    });

    it("should treat such names as ordinary files when the metadata is stored elsewhere", async () => {
        expect.assertions(2);

        const elsewhere = temporaryDirectory();

        try {
            const separate = await createStorage({ metaStorageConfig: { directory: elsewhere } });

            await upload(separate, "separate.META");

            await expect(separate.get({ id: "separate.META" })).resolves.toMatchObject({ content: Buffer.from("abc") });

            const memory = await createStorage({ metaStorage: new MemoryMetaStorage() });

            await upload(memory, "memory.META");

            await expect(memory.get({ id: "memory.META" })).resolves.toMatchObject({ content: Buffer.from("abc") });
        } finally {
            await rm(elsewhere, { force: true, recursive: true });
        }
    });

    it.each([
        [".", "Invalid file"],
        ["./", "Invalid file"],
        ["dir/..", "Invalid file"],
        ["tenant-b", "is a directory"],
    ])("should not delete, replace or move the directory a forged record names as %s", async (name, reason) => {
        expect.assertions(4);

        const storage = await createStorage();

        await upload(storage, "tenant-b/kept");
        // Written past the storage, like a record an earlier release let a client upload.
        await writeFile(join(directory, "forged.META"), JSON.stringify({ id: "forged", metadata: {}, name, status: "completed" }));

        await expect(storage.delete({ id: "forged" })).rejects.toMatchObject(invalidName);
        await expect(storage.move("forged", "stolen")).rejects.toMatchObject(invalidName);
        await expect(storage.create(init("forged"))).rejects.toThrow(reason);
        await expect(readFile(join(directory, "tenant-b/kept"), "utf8")).resolves.toBe("abc");
    });

    it("should keep the content of an upload when its new name is a directory", async () => {
        expect.assertions(4);

        const storage = await createStorage({ filename: (file) => file.originalName });

        await upload(storage, "x", "a.txt");

        await expect(storage.create(init("x", "sub/.."))).rejects.toMatchObject(invalidName);
        await expect(storage.copy("x", "sub/..")).rejects.toMatchObject(invalidName);
        await expect(storage.move("x", "sub/..")).rejects.toMatchObject(invalidName);
        await expect(storage.get({ id: "x" })).resolves.toMatchObject({ content: Buffer.from("abc") });
    });

    it("should keep an upload when its replacement is named as a directory", async () => {
        expect.assertions(2);

        const storage = await createStorage({ filename: (file) => `${file.id}/${file.originalName}` });
        const write = async (id: string): Promise<File> => storage.write({ body: Readable.from([Buffer.from("new")]), contentLength: 3, id, start: 0 });

        await upload(storage, "x", "a.txt");

        await expect(storage.replaceUpload("x", init("x", "sub/.."), write)).rejects.toMatchObject(invalidName);
        await expect(storage.get({ id: "x" })).resolves.toMatchObject({ content: Buffer.from("abc") });
    });

    it.each(["report.META::$DATA", "dir::$INDEX_ALLOCATION/report.META"])("should refuse to copy to %s on Windows", async (name) => {
        expect.assertions(1);

        const storage = await createStorage();

        await upload(storage, "mine");

        const { platform } = process;

        Object.defineProperty(process, "platform", { configurable: true, value: "win32" });

        try {
            await expect(storage.copy("mine", name)).rejects.toMatchObject(invalidName);
        } finally {
            Object.defineProperty(process, "platform", { configurable: true, value: platform });
        }
    });

    it("should not write an upload an earlier release began under a record's name", async () => {
        expect.assertions(2);

        const storage = await createStorage();

        await storage.create(init("begun"));
        await storage.saveMeta({ ...(await storage.getMeta("begun")), name: "report.META" });
        await upload(storage, "report");

        await expect(storage.write({ body: Readable.from([Buffer.from("abc")]), contentLength: 3, id: "begun", start: 0 })).rejects.toMatchObject(invalidName);
        await expect(storage.get({ id: "report" })).resolves.toMatchObject({ content: Buffer.from("abc"), name: "report" });
    });

    it("should still read, move and delete a file an earlier release stored under such a name", async () => {
        expect.assertions(3);

        const storage = await createStorage();

        for (const id of ["old", "older"]) {
            await upload(storage, id);
            await writeFile(join(directory, `${id}-notes.META`), "old");
            await storage.saveMeta({ ...(await storage.getMeta(id)), name: `${id}-notes.META` });
        }

        await expect(storage.get({ id: "old" })).resolves.toMatchObject({ content: Buffer.from("old") });
        await expect(storage.delete({ id: "old" })).resolves.toMatchObject({ status: "deleted" });
        await expect(storage.move("older", "older.txt")).resolves.toMatchObject({ name: "older.txt" });
    });
});

describe("localMetaStorage.isMetaPath", () => {
    const { platform } = process;

    const onPlatform = (value: string): void => {
        Object.defineProperty(process, "platform", { configurable: true, value });
    };

    afterEach(() => {
        onPlatform(platform);
    });

    it("should match the configured prefix and suffix inside its directory only", () => {
        expect.assertions(4);

        const meta = new LocalMetaStorage({ directory: join(temporaryDirectory(), "meta"), prefix: "m-", suffix: ".json" });

        expect(meta.isMetaPath(meta.getMetaPath("a/b"))).toBe(true);
        expect(meta.isMetaPath(join(meta.directory, "b.json"))).toBe(false);
        expect(meta.isMetaPath(join(meta.directory, "m-b.META"))).toBe(false);
        expect(meta.isMetaPath(join(meta.directory, "../m-b.json"))).toBe(false);
    });

    it.each([
        ["linux", false],
        ["darwin", true],
        ["win32", true],
    ])("should compare names on %s the way its file system does", (value, expected) => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory: temporaryDirectory() });

        onPlatform(value);

        expect(meta.isMetaPath(join(meta.directory, "report.meta"))).toBe(expected);
    });

    it.each([
        ["REPORT~1.MET", true],
        ["backup~1.txt", false],
        ["report.met", false],
    ])("should tell whether %s opens a record on Windows", (name, expected) => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory: temporaryDirectory() });

        onPlatform("win32");

        expect(meta.isMetaPath(join(meta.directory, name))).toBe(expected);
    });

    it("should match a name macOS folds to the suffix although lower-casing it does not", () => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory: temporaryDirectory(), suffix: ".json" });

        onPlatform("darwin");

        expect(meta.isMetaPath(join(meta.directory, "report.j\u017Fon"))).toBe(true);
    });
});
