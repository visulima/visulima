import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Files } from "../../src/files/files";
import S3Storage from "../../src/storage/aws/s3-storage";
import AwsLightStorage from "../../src/storage/aws-light/aws-light-storage";
import AzureStorage from "../../src/storage/azure/azure-storage";
import BunS3Storage from "../../src/storage/bun-s3/bun-s3-storage";
import type { BunS3StorageOptions } from "../../src/storage/bun-s3/types";
import BunnyStorage from "../../src/storage/bunny/bunny-storage";
import CloudinaryStorage from "../../src/storage/cloudinary/cloudinary-storage";
import DropboxStorage from "../../src/storage/dropbox/dropbox-storage";
import FastS3Storage from "../../src/storage/fast-s3/fast-s3-storage";
import FirebaseStorage from "../../src/storage/firebase/firebase-storage";
import FtpStorage from "../../src/storage/ftp/ftp-storage";
import GCStorage from "../../src/storage/gcs/gcs-storage";
import DiskStorage from "../../src/storage/local/disk-storage";
import MemoryMetaStorage from "../../src/storage/memory/memory-meta-storage";
import NetlifyBlobStorage from "../../src/storage/netlify-blob/netlify-blob-storage";
import OneDriveStorage from "../../src/storage/onedrive/onedrive-storage";
import PocketBaseStorage from "../../src/storage/pocketbase/pocketbase-storage";
import SftpStorage from "../../src/storage/sftp/sftp-storage";
import { BaseStorage } from "../../src/storage/storage";
import SupabaseStorage from "../../src/storage/supabase/supabase-storage";
import type { BaseStorageOptions } from "../../src/storage/types";
import UploadThingStorage from "../../src/storage/uploadthing/uploadthing-storage";
import VercelBlobStorage from "../../src/storage/vercel-blob/vercel-blob-storage";
import WebdavStorage from "../../src/storage/webdav/webdav-storage";
import canBeSameName from "../../src/utils/can-be-same-name";
import { ERRORS } from "../../src/utils/errors";

describe("relative path segments in names", () => {
    const requests: string[] = [];

    beforeEach(() => {
        requests.length = 0;

        vi.stubGlobal(
            "fetch",
            vi.fn(async (input: Request | URL | string, init?: RequestInit) => {
                const url = input instanceof Request ? input.url : String(input);

                requests.push(`${init?.method ?? "GET"} ${new URL(url).pathname}`);

                return new Response(undefined, { status: 201 });
            }),
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each(["..", ".", "x/..", "x/.", "x/./", "../x", "x/../y", String.raw`x\..`, String.raw`..\x`, "%2e%2e/x", "x/%2E.", "x/.%2e/y", ".\t./x", "%2e\n%2e/x", "%2\re./x", "..?x", "x/..#y", "x/%2e%2e?y", "x/.. ", "x/..\u0001", "..%2Fb/x", "x%5c%2e%2e"])("should refuse %s as an id", (id) => {
        expect.assertions(1);

        expect(() => {
            BaseStorage.assertSafeId(id);
        }).toThrow(expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }));
    });

    it.each(["./x", "x/./y", "a..b", "..a", "a..", ".env", "x/.env", "x/...", "a.b/c..d", "100%.txt", "a%2eb", "%2e%2ex", "a\tb", "x/a..?y", "..a?x", "x/ ..", "a#b", "a%2Fb"])("should accept %s as an id", (id) => {
        expect.assertions(1);

        expect(() => {
            BaseStorage.assertSafeId(id);
        }).not.toThrow();
    });

    // These SDKs put the key into a URL without encoding it, and the URL resolves `%2e%2e`.
    describe.each([
        [
            "bunny",
            (options: BaseStorageOptions) => new BunnyStorage({ accessKey: "key", metaStorage: new MemoryMetaStorage(), region: "de", zone: "zone", ...options }),
        ],
        [
            "supabase",
            (options: BaseStorageOptions) =>
                new SupabaseStorage({
                    bucket: "bucket",
                    metaStorage: new MemoryMetaStorage(),
                    serviceKey: "key",
                    url: "https://project.supabase.co",
                    ...options,
                }),
        ],
    ])("%s", (_, createStorage) => {
        it.each(["%2e%2e/b/secret.txt", "%2E./b/secret.txt", ".%2e/b/secret.txt", ".\t./b/secret.txt", "..?x", "..#x"])("should keep the key %s from leaving the prefix", async (key) => {
            expect.assertions(4);

            const files = new Files({ adapter: createStorage({}), prefix: "tenants/a" });
            const refusal = expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }) as Error;

            await expect(files.upload(key, "content")).rejects.toThrow(refusal);
            await expect(files.download(key)).rejects.toThrow(refusal);
            await expect(files.delete(key)).rejects.toThrow(refusal);

            expect(requests.filter((request) => request.includes("/tenants/b/"))).toStrictEqual([]);
        });

        it("should refuse a relative segment in a key", async () => {
            expect.assertions(1);

            const files = new Files({ adapter: createStorage({}), prefix: "tenants/a" });

            await expect(files.upload("x/./y", "content")).rejects.toThrow(expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }) as Error);
        });

        it("should refuse a prefix that leaves its folder", () => {
            expect.assertions(1);

            expect(() => new Files({ adapter: createStorage({}), prefix: "tenants/%2e%2e" })).toThrow(
                expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }),
            );
        });

        it.each([{ fileNameValidation: () => true }, { validation: { filename: { isValid: () => true } } }])("should refuse an original file name that leaves its folder, whatever the custom validation says (%o)", async (options) => {
            expect.assertions(1);

            const storage = createStorage({ filename: (file) => `users/7/${file.originalName}`, ...options });

            await expect(storage.create({ contentType: "text/plain", metadata: {}, originalName: "%2e%2e/8/avatar.png", size: 1 })).rejects.toThrow("Invalid");
        });
    });

    describe.each([
        ["azure", () => new AzureStorage({ accountKey: "a2V5", accountName: "account", containerName: "files", metaStorage: new MemoryMetaStorage() })],
        ["bun-s3", () => new BunS3Storage({ client: {} as BunS3StorageOptions["client"], metaStorage: new MemoryMetaStorage() })],
        ["bunny", () => new BunnyStorage({ accessKey: "key", metaStorage: new MemoryMetaStorage(), region: "de", zone: "zone" })],
        ["cloudinary", () => new CloudinaryStorage({ apiKey: "key", apiSecret: "secret", cloudName: "cloud", metaStorage: new MemoryMetaStorage() })],
        ["dropbox", () => new DropboxStorage({ accessToken: "token", metaStorage: new MemoryMetaStorage() })],
        ["gcs", () => new GCStorage({ bucket: "bucket", metaStorage: new MemoryMetaStorage(), projectId: "project" })],
        ["netlify", () => new NetlifyBlobStorage({ metaStorage: new MemoryMetaStorage(), siteID: "site", storeName: "store", token: "token" })],
        ["supabase", () => new SupabaseStorage({ bucket: "bucket", metaStorage: new MemoryMetaStorage(), serviceKey: "key", url: "https://project.supabase.co" })],
        ["vercel-blob", () => new VercelBlobStorage({ metaStorage: new MemoryMetaStorage(), token: "vercel_blob_rw_store_secret" })],
    ] as [string, () => BaseStorage][])("%s", (_, createStorage) => {
        beforeEach(() => {
            // Azure and GCS would otherwise look for the bucket with a real request.
            vi.spyOn(BaseStorage.prototype as unknown as { startAccessCheck: () => void }, "startAccessCheck").mockReturnValue();
        });

        afterEach(() => {
            vi.restoreAllMocks();
        });

        it.each(["users/7/../8/a.png", "users/7/%2e%2e/8/a.png", "../a.png", "users/7/.."])("should refuse to copy or move an upload to %s", async (destination) => {
            expect.assertions(3);

            const storage = createStorage();
            const refusal = expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }) as Error;

            await expect(storage.copy("users/7/a.png", destination)).rejects.toThrow(refusal);
            await expect(storage.move("users/7/a.png", destination)).rejects.toThrow(refusal);
            expect(requests).toStrictEqual([]);
        });
    });

    // A signed URL for `../other/x` would give access to another folder, on Azure even to another container,
    // and one for an empty key to the whole container.
    it.each([
        ["azure", AzureStorage, ["getReadUrl", "getUploadUrl"]],
        ["bun-s3", BunS3Storage, ["getReadUrl", "getUploadUrl"]],
        ["bunny", BunnyStorage, ["getReadUrl"]],
        ["cloudinary", CloudinaryStorage, ["getReadUrl"]],
        ["dropbox", DropboxStorage, ["getReadUrl"]],
        ["fast-s3", FastS3Storage, ["getReadUrl", "getUploadUrl"]],
        ["firebase", FirebaseStorage, ["getReadUrl", "getUploadUrl"]],
        ["onedrive", OneDriveStorage, ["getReadUrl", "getUploadUrl"]],
        ["pocketbase", PocketBaseStorage, ["getReadUrl"]],
        ["s3", S3Storage, ["getReadUrl", "getUploadUrl"]],
        ["supabase", SupabaseStorage, ["getReadUrl", "getUploadUrl"]],
        ["uploadthing", UploadThingStorage, ["getReadUrl"]],
    ] as [string, { prototype: BaseStorage }, ("getReadUrl" | "getUploadUrl")[]][])("should not build a URL that leaves the folder on %s", async (_, Storage, methods) => {
        expect.hasAssertions();

        // Without a constructor call there is no client, so the key has to be refused before anything uses one.
        const storage = Object.create(Storage.prototype) as BaseStorage;

        for (const method of methods) {
            for (const key of ["", "/", "../other/x", "users/7/../8/x", "users/7/%2e%2e/8/x", "users/7/.."]) {
                await expect(storage[method](key)).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
            }
        }
    });

    it.each([
        ["bun-s3", BunS3Storage, ["get", "delete", "copy", "move"]],
        ["bunny", BunnyStorage, ["get", "delete", "copy", "move"]],
        ["cloudinary", CloudinaryStorage, ["get", "delete", "copy", "move"]],
        ["dropbox", DropboxStorage, ["get", "delete", "copy", "move"]],
        ["firebase", FirebaseStorage, ["get", "delete", "copy", "move"]],
        ["gcs", GCStorage, ["get", "copy", "move"]],
        ["netlify", NetlifyBlobStorage, ["delete"]],
        ["onedrive", OneDriveStorage, ["get", "delete", "copy", "move"]],
        ["pocketbase", PocketBaseStorage, ["get", "delete", "copy", "move"]],
        ["s3", S3Storage, ["get", "delete", "copy", "move"]],
        ["supabase", SupabaseStorage, ["get", "delete", "copy", "move"]],
        ["uploadthing", UploadThingStorage, ["get", "delete", "copy", "move"]],
        ["vercel", VercelBlobStorage, ["delete"]],
    ] as [string, { prototype: BaseStorage }, ("copy" | "delete" | "get" | "move")[]][])("should not use an id without a record that leaves the folder on %s", async (_, Storage, methods) => {
        expect.hasAssertions();

        // Without a client, so the id has to be refused before anything uses one.
        const storage = Object.assign(Object.create(Storage.prototype) as BaseStorage, {
            findMeta: async () => undefined,
            instrumentOperation: async (_name: string, operation: () => Promise<unknown>) => operation(),
        }) as BaseStorage;
        const invalidName = { UploadErrorCode: ERRORS.INVALID_FILE_NAME };

        for (const method of methods) {
            for (const id of ["", "../other/x", "users/7/../8/x", "users/7/%2e%2e/8/x"]) {
                await expect(method === "copy" || method === "move" ? storage[method](id, "mine/x") : storage[method]({ id })).rejects.toMatchObject(invalidName);
            }
        }
    });

    it.each([
        ["aws-light", AwsLightStorage],
        ["azure", AzureStorage],
        ["bun-s3", BunS3Storage],
        ["bunny", BunnyStorage],
        ["cloudinary", CloudinaryStorage],
        ["dropbox", DropboxStorage],
        ["firebase", FirebaseStorage],
        ["ftp", FtpStorage],
        ["gcs", GCStorage],
        ["netlify", NetlifyBlobStorage],
        ["onedrive", OneDriveStorage],
        ["pocketbase", PocketBaseStorage],
        ["s3", S3Storage],
        ["sftp", SftpStorage],
        ["supabase", SupabaseStorage],
        ["uploadthing", UploadThingStorage],
        ["vercel", VercelBlobStorage],
        ["webdav", WebdavStorage],
    ] as [string, { prototype: BaseStorage }][])("should refuse to move an upload to another spelling of its own name on %s", async (_, Storage) => {
        const destinations = ["./x/a b", "x//a b", "x/a%20b", "x/a b/"];

        expect.assertions(destinations.length * 2 + 1);

        const record = { id: "id", name: "x/a b" };
        // Without a client, so any request, such as the delete after the copy, would fail in another way.
        const storage = Object.assign(Object.create(Storage.prototype) as BaseStorage, {
            findMeta: async () => record,
            getMeta: async () => record,
            instrumentOperation: async (_name: string, operation: () => Promise<unknown>) => operation(),
        }) as BaseStorage;

        for (const destination of destinations) {
            await expect(storage.move("id", destination)).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
            await expect(storage.move("x/a b", destination)).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
        }

        await expect(storage.move("id", "id")).resolves.toBe(record);
    });

    it("should refuse a Netlify move to a key that the SDK sends to the same URL", async () => {
        expect.assertions(1);

        const storage = Object.assign(Object.create(NetlifyBlobStorage.prototype) as NetlifyBlobStorage, {
            findMeta: async () => {
                return { id: "a", name: "a", pathname: "a" };
            },
            instrumentOperation: async (_name: string, operation: () => Promise<unknown>) => operation(),
        });

        await expect(storage.move("a", "a#x")).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
    });

    it.each([
        ["tenant#7/a.pdf", "tenant#7/b.pdf"],
        ["a?1.txt", "a?2.txt"],
        ["100% a.txt", "100% b.txt"],
        ["a.txt", "A.txt"],
        ["x/a", "xa"],
    ])("should tell %s from %s", (first, second) => {
        expect.assertions(1);

        expect(canBeSameName(first, second)).toBe(false);
    });

    it.each([
        ["Report%20%231.pdf", "Report #1.pdf"],
        ["100% a%20b.txt", "100% a b.txt"],
        [String.raw`x\a`, "x/a"],
        ["caf\u00E9.txt", "cafe\u0301.txt"],
    ])("should take %s and %s for one name", (first, second) => {
        expect.assertions(1);

        expect(canBeSameName(first, second)).toBe(true);
    });

    it("should not copy a GCS object onto itself through the name of its own bucket", async () => {
        expect.assertions(1);

        const record = { id: "a", name: "a" };
        const storage = Object.assign(Object.create(GCStorage.prototype) as GCStorage, {
            bucket: "own",
            getMeta: async () => record,
            instrumentOperation: async (_name: string, operation: () => Promise<unknown>) => operation(),
        });

        await expect(storage.move("a", "/own/a")).resolves.toBe(record);
    });

    it("should keep the record of a file on disk that is moved to another spelling of its ID", async () => {
        expect.assertions(2);

        const directory = await mkdtemp(join(tmpdir(), "relative-segments-"));

        try {
            const storage = new DiskStorage({ directory });

            await storage.create({ contentType: "text/plain", id: "x/a", metadata: {}, originalName: "a", size: 1 });

            await expect(storage.move("x/a", "x//a")).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
            await expect(storage.getMeta("x/a")).resolves.toHaveProperty("id", "x/a");
        } finally {
            await rm(directory, { force: true, recursive: true });
        }
    });

    it("should refuse a Netlify destination that has no valid record before the blob is written", async () => {
        expect.assertions(2);

        const storage = new NetlifyBlobStorage({ metaStorage: new MemoryMetaStorage(), siteID: "site", storeName: "store", token: "token" });

        await expect(storage.copy("a.png", "/a.png")).rejects.toThrow(expect.objectContaining({ UploadErrorCode: ERRORS.INVALID_FILE_NAME }) as Error);
        expect(requests).toStrictEqual([]);
    });

    it("should still read and delete an upload stored under a name with a harmless `.` segment", async () => {
        expect.assertions(2);

        const directory = await mkdtemp(join(tmpdir(), "relative-segments-"));

        try {
            const storage = new DiskStorage({ directory, filename: (file) => `./${file.originalName}` });
            const { id } = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: 3 });

            await storage.write({ body: Readable.from("abc"), contentLength: 3, id, start: 0 });

            await expect(storage.get({ id })).resolves.toMatchObject({ content: Buffer.from("abc") });
            await expect(storage.delete({ id })).resolves.toMatchObject({ id });
        } finally {
            await rm(directory, { force: true, recursive: true });
        }
    });

    it.each([{}, { fileNameValidation: () => true }])("should not let a WebDAV upload address the root folder (%o)", async (options) => {
        expect.assertions(2);

        const storage = new WebdavStorage({
            filename: (file) => file.originalName,
            metaStorage: new MemoryMetaStorage(),
            rootFolderPath: "uploads",
            url: "https://dav.example/files/app",
            ...options,
        });

        await expect(async () => {
            const file = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "abc/..", size: 1 });

            await storage.delete({ id: file.id });
        }).rejects.toThrow("Invalid");
        expect(requests.filter((request) => request.startsWith("DELETE"))).toStrictEqual([]);
    });
});
