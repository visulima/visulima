import { readdir } from "node:fs/promises";

import { temporaryDirectory } from "tempy";
import { describe, expect, it } from "vitest";

import RestFetch from "../../src/handler/rest/rest-fetch";
import DiskStorage from "../../src/storage/local/disk-storage";
import DiskStorageWithChecksum from "../../src/storage/local/disk-storage-with-checksum";
import MemoryStorage from "../../src/storage/memory/memory-storage";

type Storage = DiskStorage | MemoryStorage;

const uploadChunks = async (storage: Storage, chunks: string[]): Promise<string> => {
    const rest = new RestFetch({ storage });
    const created = await rest.fetch(
        new Request("https://app.test/files", {
            headers: { "content-length": "0", "content-type": "text/plain", "x-chunked-upload": "true", "x-total-size": "4" },
            method: "POST",
        }),
    );
    const { pathname } = new URL(created.headers.get("location") ?? "");

    for (const [index, body] of chunks.entries()) {
        await rest.fetch(
            new Request(`https://app.test${pathname}`, { body, headers: { "content-length": "2", "x-chunk-offset": String(index * 2) }, method: "PATCH" }),
        );
    }

    return pathname.split("/").pop()?.split(".")[0] ?? "";
};

describe.each([
    ["DiskStorage", (directory: string): Storage => new DiskStorage({ directory })],
    ["DiskStorageWithChecksum", (directory: string): Storage => new DiskStorageWithChecksum({ directory })],
    ["MemoryStorage", (): Storage => new MemoryStorage({})],
])("a chunked upload in %s", (_name, create) => {
    it.each(["copy", "move"] as const)("can be read after a %s, and copied again", async (operation) => {
        expect.assertions(5);

        const storage = create(temporaryDirectory());
        const id = await uploadChunks(storage, ["ab", "cd"]);

        await expect(storage[operation](id, "target.txt")).resolves.toMatchObject({ id: "target.txt", name: "target.txt", status: "completed" });

        const target = await storage.get({ id: "target.txt" });
        const { metadata } = await storage.getMeta("target.txt");

        expect(target.content.toString()).toBe("abcd");
        expect(Object.keys(metadata ?? {})).not.toContain("_chunks");

        await storage.copy("target.txt", "again.txt");

        await expect(storage.exists({ id: "again.txt" })).resolves.toBe(true);
        await expect(storage.exists({ id })).resolves.toBe(operation === "copy");
    });

    it("can be copied before its first chunk, and finished there", async () => {
        expect.assertions(1);

        const storage = create(temporaryDirectory());
        const id = await uploadChunks(storage, []);

        if (storage instanceof MemoryStorage) {
            // Nothing is stored yet that could be copied.
            await expect(storage.copy(id, "target")).rejects.toHaveProperty("UploadErrorCode", "FileNotFound");

            return;
        }

        await storage.copy(id, "target");
        await new RestFetch({ storage }).fetch(
            new Request("https://app.test/files/target", { body: "abcd", headers: { "content-length": "4", "x-chunk-offset": "0" }, method: "PATCH" }),
        );

        await expect(storage.get({ id: "target" })).resolves.toHaveProperty("content", Buffer.from("abcd"));
    });

    it.each(["copy", "move"] as const)("is left as it is by a %s while chunks are missing", async (operation) => {
        expect.assertions(3);

        const directory = temporaryDirectory();
        const storage = create(directory);
        const id = await uploadChunks(storage, ["ab"]);
        const before = await readdir(directory);

        await expect(storage[operation](id, "target.txt")).rejects.toHaveProperty("UploadErrorCode", "FileConflict");
        await expect(readdir(directory)).resolves.toStrictEqual(before);
        await expect(storage.getMeta(id)).resolves.toMatchObject({ metadata: { _chunks: [{ length: 2, offset: 0 }] } });
    });
});
