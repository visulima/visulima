/* eslint-disable max-classes-per-file -- small classes that only one test needs */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { temporaryDirectory } from "tempy";
import { describe, expect, it, vi } from "vitest";

import RestFetch from "../../src/handler/rest/rest-fetch";
import BunnyStorage from "../../src/storage/bunny/bunny-storage";
import DiskStorageWithChecksum from "../../src/storage/local/disk-storage-with-checksum";
import MemoryMetaStorage from "../../src/storage/memory/memory-meta-storage";
import MemoryStorage from "../../src/storage/memory/memory-storage";
import type { BaseStorageOptions } from "../../src/storage/types";
import type { File } from "../../src/storage/utils/file";
import type RangeHasher from "../../src/utils/range-hasher";
import type { HttpError } from "../../src/utils/types";

const createLogger = () => {
    return { debug: vi.fn<(message: string) => void>(), error: vi.fn(), info: vi.fn(), warn: vi.fn() };
};

const upload = async (rest: RestFetch, body = "abc"): Promise<string> => {
    const response = await rest.fetch(
        new Request("https://app.test/files", { body, headers: { "content-length": String(body.length), "content-type": "text/plain" }, method: "POST" }),
    );

    return new URL(response.headers.get("location") ?? "").pathname.split("/").pop()?.split(".")[0] ?? "";
};

describe("credentials in the debug log", () => {
    it.each([["accessKey"], ["accountKey"], ["applicationKey"], ["passphrase"], ["password"], ["privateKey"], ["private_key"], ["serviceKey"], ["token"]])(
        "hides the option %s, also in an object, a list and as bytes",
        (key) => {
            expect.assertions(2);

            const logger = createLogger();
            const options = { [key]: "s3cret-1", list: [{ [key]: "s3cret-2" }], nested: { [key]: Buffer.from("s3cret-3") } };

            // eslint-disable-next-line no-new, sonarjs/constructor-for-side-effects -- the constructor writes the log
            new MemoryStorage({ ...options, logger } as unknown as BaseStorageOptions);

            const log = logger.debug.mock.calls.flat().join(" ");

            expect(log).toContain("[REDACTED]");
            expect(log).not.toMatch(/s3cret|73 33 63/);
        },
    );

    it("hides credentials in URLs, and keeps the rest", () => {
        expect.assertions(3);

        const logger = createLogger();
        const login = ["user", "s3cret"].join(":");

        // eslint-disable-next-line no-new, sonarjs/constructor-for-side-effects -- the constructor writes the log
        new MemoryStorage({ endpoint: "https://a.test/c?sv=1&sig=s3cret", logger, url: `https://${login}@dav.test/x` } as unknown as BaseStorageOptions);

        const log = logger.debug.mock.calls.flat().join(" ");

        expect(log).not.toContain("s3cret");
        expect(log).toContain("https://[REDACTED]@dav.test/x");
        expect(log).toContain("https://a.test/c?sv=1&sig=[REDACTED]");
    });

    it("hides keys of a TLS connection, clients, cookies and key files", () => {
        expect.assertions(2);

        class Client {
            public readonly anything = "s3cret";
        }

        const logger = createLogger();
        const pem = ["-----BEGIN", "PRIVATE KEY-----\ns3cret"].join(" ");

        // eslint-disable-next-line no-new, sonarjs/constructor-for-side-effects -- the constructor writes the log
        new MemoryStorage({
            apiKeys: "s3cret",
            client: new Client(),
            connection: { secureOptions: { key: "s3cret", pfx: Buffer.from("s3cret") } },
            file: pem,
            headers: { Cookie: "s3cret" },
            logger,
            url: `https://${["user", "s3@cret"].join(":")}@dav.test/x?access_token=s3cret`,
        } as unknown as BaseStorageOptions);

        const log = logger.debug.mock.calls.flat().join(" ");

        expect(log).toContain("[Client]");
        expect(log).not.toMatch(/s3@?cret|cret@|73 33 63/);
    });

    it("does not throw for options that contain themselves or cannot be read", () => {
        expect.assertions(2);

        const list: unknown[] = [];

        list.push(list, {
            get broken(): string {
                throw new Error("not readable");
            },
        });

        expect(() => new MemoryStorage({ list: [list[0]], logger: createLogger() } as unknown as BaseStorageOptions)).not.toThrow();
        expect(() => new MemoryStorage({ list: [list[1]], logger: createLogger() } as unknown as BaseStorageOptions)).not.toThrow();
    });

    it("hides the key of an adapter", () => {
        expect.assertions(1);

        const logger = createLogger();

        // eslint-disable-next-line no-new, sonarjs/constructor-for-side-effects -- the constructor writes the log
        new BunnyStorage({ accessKey: "s3cret", logger, metaStorage: new MemoryMetaStorage(), region: "de", zone: "zone" });

        expect(logger.debug.mock.calls.flat().join(" ")).not.toContain("s3cret");
    });
});

describe("batch delete", () => {
    it("looks up and deletes a limited number of files at the same time", async () => {
        expect.assertions(3);

        const storage = new MemoryStorage({});
        const ids = Array.from({ length: 500 }, (_, index) => `id${String(index)}`);
        let active = 0;
        let peak = 0;

        vi.spyOn(storage, "getMeta").mockImplementation(async (id) => {
            active += 1;
            peak = Math.max(peak, active);
            await new Promise((resolve) => {
                setTimeout(resolve, 1);
            });
            active -= 1;

            throw Object.assign(new Error("File not found"), { id, UploadErrorCode: "FileNotFound" });
        });

        await expect(storage.deleteUploads(ids)).resolves.toMatchObject({ failedCount: 500, successfulCount: 0 });
        expect(peak).toBeGreaterThan(1);
        expect(peak).toBeLessThanOrEqual(50);
    });

    it("reports a repeated id each time, also far apart", async () => {
        expect.assertions(1);

        const storage = new MemoryStorage({});
        const rest = new RestFetch({ storage });
        const ids: string[] = [];

        for (let index = 0; index < 60; index += 1) {
            ids.push(await upload(rest));
        }

        await expect(storage.deleteUploads([...ids, ids[0] as string])).resolves.toMatchObject({ failedCount: 0, successfulCount: 61 });
    });

    it("does not send the message of a provider in the header", async () => {
        expect.assertions(3);

        const storage = new MemoryStorage({});
        const rest = new RestFetch({ storage });
        const [first, second] = [await upload(rest), await upload(rest)];
        const { delete: original } = storage;

        vi.spyOn(storage, "delete").mockImplementation(async (query) => {
            if (query.id === second) {
                throw new Error("AccessDenied: arn:aws:iam::123:user/app on internal-bucket");
            }

            return original.call(storage, query);
        });

        const response = await rest.fetch(new Request(`https://app.test/files?ids=${first},${second}`, { method: "DELETE" }));

        expect(response.status).toBe(207);
        expect(response.headers.get("x-delete-errors")).toContain("Delete failed");
        expect(response.headers.get("x-delete-errors")).not.toContain("internal-bucket");
    });
});

describe("errors of a provider", () => {
    const forbidden = (message?: string): MemoryStorage => {
        const storage = new MemoryStorage({
            onError: (error: HttpError) => {
                if (message !== undefined) {
                    // eslint-disable-next-line no-param-reassign
                    error.message = message;
                }
            },
        });

        vi.spyOn(storage, "getMeta").mockRejectedValue(new Error("AccessDenied: internal-bucket"));
        vi.spyOn(storage, "normalizeError").mockReturnValue({
            code: "AccessDenied",
            message: "AccessDenied: internal-bucket",
            name: "AccessDenied",
            statusCode: 403,
        });

        return storage;
    };

    it.each([
        [undefined, "Something went wrong"],
        ["Not for you", "Not for you"],
    ])("keeps the status and hides the message, unless onError sets one: %s", async (message, expected) => {
        expect.assertions(2);

        const response = await new RestFetch({ storage: forbidden(message) }).fetch(new Request("https://app.test/files/abcdefghijklmnopqrstu"));

        expect(response.status).toBe(403);
        await expect(response.json()).resolves.toMatchObject({ error: { code: "AccessDenied", message: expected } });
    });
});

describe("checksum of a chunked upload", () => {
    const CONTENT = "aabbccdd";
    // eslint-disable-next-line sonarjs/hashing -- the checksum of a file, as the storage calculates it
    const sha1 = (content: string): string => createHash("sha1").update(content).digest("hex");

    const start = async (rest: RestFetch, size = CONTENT.length): Promise<string> => {
        const created = await rest.fetch(
            new Request("https://app.test/files", {
                headers: { "content-length": "0", "content-type": "text/plain", "x-chunked-upload": "true", "x-total-size": String(size) },
                method: "POST",
            }),
        );

        return new URL(created.headers.get("location") ?? "").pathname;
    };

    const patch = async (rest: RestFetch, pathname: string, offset: number, body = CONTENT.slice(offset, offset + 2)): Promise<Response> =>
        rest.fetch(new Request(`https://app.test${pathname}`, { body, headers: { "content-length": "2", "x-chunk-offset": String(offset) }, method: "PATCH" }));

    const idOf = (pathname: string): string => pathname.split("/").pop()?.split(".")[0] ?? "";

    const spyOnReads = (storage: DiskStorageWithChecksum) => vi.spyOn((storage as unknown as { hashes: RangeHasher }).hashes, "updateFromFs");

    // The chunk at the end first, chunks appended after one out of order, and chunks in order.
    it.each([[[6, 0, 2, 4]], [[2, 4, 6, 0]], [[0, 2, 4, 6]]])("reads the file once: %j", async (offsets) => {
        expect.assertions(5);

        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory() });
        const reads = spyOnReads(storage);
        const rest = new RestFetch({ storage });
        const pathname = await start(rest);
        const responses: Response[] = [];

        for (const offset of offsets) {
            responses.push(await patch(rest, pathname, offset));
        }

        expect(responses.map((response) => response.status)).toStrictEqual([202, 202, 202, 200]);
        expect(responses.slice(0, -1).every((response) => response.headers.get("x-range-sha1") === null)).toBe(true);
        await expect(responses.at(-1)?.json()).resolves.toMatchObject({ hash: { algorithm: "sha1", value: sha1(CONTENT) } });

        // An update of the metadata changes no bytes.
        await storage.update({ id: idOf(pathname) }, { metadata: { title: "x" } });

        await expect(storage.getMeta(idOf(pathname))).resolves.toMatchObject({ hash: { value: sha1(CONTENT) } });
        expect(reads).toHaveBeenCalledTimes(1);
    });

    it("is that of the stored bytes when the chunks go to different instances", async () => {
        expect.assertions(1);

        const directory = temporaryDirectory();
        const [first, second] = [0, 1].map(() => new RestFetch({ storage: new DiskStorageWithChecksum({ checksum: "sha1", directory }) })) as [
            RestFetch,
            RestFetch,
        ];
        const pathname = await start(first);

        await patch(first, pathname, 0);
        await patch(second, pathname, 2);
        await patch(first, pathname, 4);

        const last = await patch(first, pathname, 6);

        await expect(last.json()).resolves.toMatchObject({ hash: { value: sha1(CONTENT) } });
    });

    it("is that of the stored bytes when another instance still receives a chunk that is sent again", async () => {
        expect.assertions(2);

        const directory = temporaryDirectory();
        const first = new RestFetch({ storage: new DiskStorageWithChecksum({ checksum: "sha1", directory }) });
        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory });
        const second = new RestFetch({ storage });
        const pathname = await start(first, 4);

        await patch(first, pathname, 0);

        let finish: () => void = () => undefined;
        const body = new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(new TextEncoder().encode("x"));
                finish = () => {
                    controller.enqueue(new TextEncoder().encode("y"));
                    controller.close();
                };
            },
        });
        const again = second.fetch(
            new Request(`https://app.test${pathname}`, {
                body,
                duplex: "half",
                headers: { "content-length": "2", "x-chunk-offset": "0" },
                method: "PATCH",
            } as RequestInit),
        );

        await vi.waitFor(async () => {
            const content = await readFile(join(directory, idOf(pathname)), "utf8");

            if (!content.startsWith("x")) {
                throw new Error("not written yet");
            }
        });
        await patch(first, pathname, 2);
        finish();
        await again;

        const { content } = await storage.get({ id: idOf(pathname) });

        expect(content.toString()).toBe("xybb");
        await expect(storage.getMeta(idOf(pathname))).resolves.toMatchObject({ hash: { value: sha1("xybb") } });
    });

    it("is that of the stored bytes when an upload starts again under the same name", async () => {
        expect.assertions(1);

        const rest = new RestFetch({ storage: new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory(), filename: () => "same.txt" }) });

        await patch(rest, await start(rest), 0, "xx");

        const pathname = await start(rest);

        await patch(rest, pathname, 0);
        await patch(rest, pathname, 2);
        await patch(rest, pathname, 4);

        const last = await patch(rest, pathname, 6);

        await expect(last.json()).resolves.toMatchObject({ hash: { value: sha1(CONTENT) } });
    });

    it("refuses a chunk that is sent again while the file is read", async () => {
        expect.assertions(3);

        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory() });
        const reads = spyOnReads(storage);
        const read = reads.getMockImplementation() ?? Object.getPrototypeOf((storage as unknown as { hashes: RangeHasher }).hashes).updateFromFs;
        const rest = new RestFetch({ storage });
        const pathname = await start(rest);
        let again: Response | undefined;

        reads.mockImplementation(async function hash(this: RangeHasher, path: string) {
            again = await patch(rest, pathname, 0, "xx");

            return read.call(this, path);
        });

        await patch(rest, pathname, 0);
        await patch(rest, pathname, 2);
        await patch(rest, pathname, 4);

        const last = await patch(rest, pathname, 6);
        const stored = await storage.get({ id: idOf(pathname) });

        expect(again?.status).toBe(423);
        expect(stored.content.toString()).toBe(CONTENT);
        await expect(last.json()).resolves.toMatchObject({ hash: { value: sha1(CONTENT) } });
    });

    it("is calculated with a limit for locks, and in a lock of the application", async () => {
        expect.assertions(3);

        const directory = temporaryDirectory();
        const storage = new DiskStorageWithChecksum({ checksum: "sha1", concurrency: 1, directory });
        const plain = new DiskStorageWithChecksum({ checksum: false, directory });

        for (const target of [storage, plain]) {
            const rest = new RestFetch({ storage: target });

            const pathname = await start(rest, 2);

            const last = await patch(rest, pathname, 0);

            expect(last.status).toBe(200);

            if (target === plain) {
                const id = idOf(pathname);

                await storage.withLock(id, async () => storage.update({ id }, { metadata: { title: "x" } }));

                await expect(storage.getMeta(id)).resolves.toMatchObject({ hash: { value: sha1("aa") } });
            }
        }
    });

    it("stays when an update began before the last chunk was recorded", async () => {
        expect.assertions(3);

        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory() });
        const reads = spyOnReads(storage);
        const rest = new RestFetch({ storage });
        const pathname = await start(rest, 4);
        const id = idOf(pathname);

        await patch(rest, pathname, 0);

        const early = await storage.getMeta(id);

        await patch(rest, pathname, 2);

        vi.spyOn(storage, "getMeta").mockResolvedValueOnce(structuredClone(early));

        await expect(storage.update({ id }, { metadata: { ...early.metadata, title: "x" } })).resolves.toMatchObject({ metadata: { title: "x" } });
        await expect(storage.getMeta(id)).resolves.toMatchObject({ hash: { value: sha1("aabb") }, metadata: { title: "x" }, status: "completed" });
        expect(reads).toHaveBeenCalledTimes(1);
    });

    it("is never missing in a finished record while the application updates it", { timeout: 30_000 }, async () => {
        expect.assertions(3);

        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory() });
        const { meta } = storage as unknown as { meta: { saveIfVersion: (id: string, file: File, version: string) => Promise<File | undefined> } };
        const save = meta.saveIfVersion.bind(meta);
        const hashes: (string | undefined)[] = [];
        const failures: unknown[] = [];
        const rest = new RestFetch({ storage });

        vi.spyOn(meta, "saveIfVersion").mockImplementation(async (id, file, version) => {
            const chunks = file.metadata?._chunks as { length: number }[] | undefined;
            const hash = file.hash?.value;
            const saved = await save(id, file, version);

            if (saved !== undefined && chunks?.[0]?.length === 4) {
                hashes.push(hash);
            }

            return saved;
        });

        const update = async (id: string, delay: number): Promise<void> => {
            await new Promise((resolve) => {
                setTimeout(resolve, delay);
            });

            const { metadata } = await storage.getMeta(id);

            await storage.update({ id }, { metadata: { ...metadata, title: "x" } }).catch((error: unknown) => failures.push(error));
        };

        for (let round = 0; round < 8; round += 1) {
            const pathname = await start(rest, 4);

            await patch(rest, pathname, 0);

            await Promise.all([patch(rest, pathname, 2), ...[0, 1, 2, 3, 4, 5].map(async (delay) => update(idOf(pathname), delay))]);
        }

        expect(hashes.length).toBeGreaterThanOrEqual(8);
        expect(new Set(hashes)).toStrictEqual(new Set([sha1("aabb")]));
        expect(failures).toStrictEqual([]);
    });

    it("lets a subclass see each save", async () => {
        expect.assertions(1);

        const saved: string[] = [];

        class Mirror extends DiskStorageWithChecksum {
            public override async saveMeta(file: File): Promise<File> {
                saved.push(String(file.metadata?.title));

                return super.saveMeta(file);
            }
        }

        const storage = new Mirror({ checksum: "sha1", directory: temporaryDirectory() });
        const id = await upload(new RestFetch({ storage }));

        await storage.update({ id }, { metadata: { title: "x" } });

        expect(saved.at(-1)).toBe("x");
    });

    it("exists for an empty upload", async () => {
        expect.assertions(1);

        const storage = new DiskStorageWithChecksum({ checksum: "sha1", directory: temporaryDirectory() });
        const pathname = await start(new RestFetch({ storage }), 0);

        await expect(storage.getMeta(idOf(pathname))).resolves.toMatchObject({ hash: { value: sha1("") }, status: "completed" });
    });
});
