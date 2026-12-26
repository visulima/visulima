import { Readable } from "node:stream";
import { buffer } from "node:stream/consumers";

import { BlobServiceClient } from "@azure/storage-blob";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Files } from "../../../src/files";
import RestFetch from "../../../src/handler/rest/rest-fetch";
import AzureStorage from "../../../src/storage/azure/azure-storage";
import { ERRORS } from "../../../src/utils/errors";
import { createdAgo, HOUR } from "../../__helpers__/clock";
import { describeStorageContract } from "../../__helpers__/storage-contract";

vi.mock(import("@azure/storage-blob"), async (importOriginal) => {
    const actual = await importOriginal();

    return { ...actual, BlobServiceClient: vi.fn() };
});

type Blob = {
    body: Buffer;
    contentType?: string;
    createdOn: Date;
    etag: string;
    lastModified: Date;
    metadata: Record<string, string>;
};

const ORIGIN = "https://acct.blob.core.windows.net/files/";

/** Azure metadata names are C# identifiers. */
const IDENTIFIER = /^[A-Z_]\w*$/iu;

/** What Node's HTTP stack sends as a header value. */
const HEADER_VALUE = /^[\t\u0020-\u007E\u0080-\u00FF]*$/u;

const statusError = (statusCode: number, code: string): Error => Object.assign(new Error(code), { code, statusCode });

/**
 * In-memory Azure Blob container ("files") answering the BlobServiceClient calls AzureStorage and
 * AzureMetaStorage make. `fail` answers a call with an error before the fake does, to inject failures.
 */
const createAzure = () => {
    const blobs = new Map<string, Blob>();
    // Uncommitted blocks per blob name; like Azure, a block can be staged before the blob exists.
    const staged = new Map<string, Map<string, Buffer>>();
    const state: { batchUnavailable?: boolean; fail?: (operation: string, name: string) => Error | undefined; pageSize: number } = { pageSize: 1000 };
    let etags = 0;

    const nextEtag = (): string => {
        etags += 1;

        return `"e${String(etags)}"`;
    };

    const response = (requestId = "r") => {
        return { _response: { headers: { get: () => undefined } }, etag: nextEtag(), requestId };
    };

    /**
     * What Azure (and Node's HTTP stack, which sends the values as `x-ms-meta-*` headers) accepts:
     * C# identifier names, header-safe values, 8 KiB names and values together.
     */
    const assertMetadata = (metadata: Record<string, string>): void => {
        const entries = Object.entries(metadata);

        for (const [key, value] of entries) {
            if (IDENTIFIER.exec(key) === null) {
                throw statusError(400, "InvalidMetadata");
            }

            if (HEADER_VALUE.exec(value) === null) {
                throw Object.assign(new TypeError(`Invalid character in header content ["x-ms-meta-${key}"]`), { code: "ERR_INVALID_CHAR" });
            }
        }

        if (entries.reduce((size, [key, value]) => size + key.length + value.length, 0) > 8 * 1024) {
            throw statusError(400, "MetadataTooLarge");
        }
    };

    const put = (name: string, body: Buffer, metadata: Record<string, string>, contentType?: string): void => {
        assertMetadata(metadata);

        const now = new Date();

        blobs.set(name, {
            body,
            contentType,
            createdOn: blobs.get(name)?.createdOn ?? now,
            etag: nextEtag(),
            lastModified: now,
            metadata,
        });
    };

    type Conditions = { ifMatch?: string; ifNoneMatch?: string };

    /**
     * Azure's access conditions, as the real service answers them: `If-None-Match: *` onto an
     * existing blob is 409 `BlobAlreadyExists`, any other unmet condition 412 `ConditionNotMet`.
     */
    const assertConditions = (name: string, conditions: Conditions | undefined, code = "ConditionNotMet"): void => {
        const blob = blobs.get(name);

        if (conditions?.ifNoneMatch === "*" && blob) {
            throw statusError(409, "BlobAlreadyExists");
        }

        if (conditions?.ifMatch !== undefined && conditions.ifMatch !== blob?.etag) {
            throw statusError(412, code);
        }
    };

    const blobClient = (name: string) => {
        const guard = (operation: string): void => {
            const error = state.fail?.(operation, name);

            if (error) {
                throw error;
            }
        };
        const existing = (): Blob => {
            const blob = blobs.get(name);

            if (!blob) {
                throw statusError(404, "BlobNotFound");
            }

            return blob;
        };

        return {
            beginCopyFromURL: async (url: string, options?: { conditions?: Conditions; sourceConditions?: Conditions }) => {
                guard("copy");

                const sourceName = decodeURIComponent(url.slice(ORIGIN.length));
                const source = blobs.get(sourceName);

                if (!source) {
                    throw statusError(404, "CannotVerifyCopySource");
                }

                assertConditions(sourceName, options?.sourceConditions, "SourceConditionNotMet");
                assertConditions(name, options?.conditions);

                put(name, Buffer.from(source.body), { ...source.metadata }, source.contentType);

                return { pollUntilDone: async () => undefined };
            },
            commitBlockList: async (ids: string[], options: { blobHTTPHeaders: { blobContentType: string }; metadata: Record<string, string> }) => {
                guard("commitBlockList");

                const blocks = staged.get(name) ?? new Map<string, Buffer>();

                put(name, Buffer.concat(ids.map((id) => blocks.get(id) as Buffer)), options.metadata, options.blobHTTPHeaders.blobContentType);
                staged.delete(name);

                return response("commit");
            },
            createIfNotExists: async (options: { metadata: Record<string, string> }) => {
                guard("createIfNotExists");

                if (blobs.has(name)) {
                    return { succeeded: false };
                }

                put(name, Buffer.alloc(0), options.metadata);

                return { etag: blobs.get(name)?.etag, succeeded: true };
            },
            deleteIfExists: async (options?: { conditions?: Conditions }) => {
                guard("delete");

                if (blobs.has(name)) {
                    assertConditions(name, options?.conditions);
                }

                staged.delete(name);

                return { succeeded: blobs.delete(name) };
            },
            downloadToBuffer: async (_offset?: number, _count?: number, options?: { conditions?: Conditions }) => {
                const { body } = existing();

                assertConditions(name, options?.conditions);

                return Buffer.from(body);
            },
            exists: async () => {
                guard("exists");

                return blobs.has(name);
            },
            getBlockList: async () => {
                return {
                    uncommittedBlocks: [...(staged.get(name) ?? [])].map(([id, body]) => {
                        return { name: id, size: body.byteLength };
                    }),
                };
            },
            getProperties: async (options?: { conditions?: Conditions }) => {
                guard("getProperties");

                const blob = existing();

                assertConditions(name, options?.conditions);

                return {
                    contentLength: blob.body.byteLength,
                    contentType: blob.contentType,
                    etag: blob.etag,
                    lastModified: blob.lastModified,
                    metadata: blob.metadata,
                };
            },
            name,
            setMetadata: async (metadata: Record<string, string>, options?: { conditions?: { ifMatch?: string } }) => {
                const blob = existing();

                if (options?.conditions?.ifMatch !== undefined && options.conditions.ifMatch !== blob.etag) {
                    throw statusError(412, "ConditionNotMet");
                }

                assertMetadata(metadata);
                blob.metadata = metadata;
                blob.etag = nextEtag();

                return { etag: blob.etag };
            },
            stageBlock: async (id: string, body: Buffer | Readable, length: number) => {
                guard("stageBlock");

                const bytes = Buffer.isBuffer(body) ? body : await buffer(body);

                if (bytes.byteLength !== length) {
                    throw statusError(400, "InvalidHeaderValue");
                }

                staged.set(name, (staged.get(name) ?? new Map<string, Buffer>()).set(id, bytes));

                return { requestId: "stage" };
            },
            uploadData: async (body: Buffer, options: { blobHTTPHeaders: { blobContentType?: string }; metadata: Record<string, string> }) => {
                guard("uploadData");
                put(name, body, options.metadata, options.blobHTTPHeaders.blobContentType);

                return response("upload");
            },
            url: `${ORIGIN}${name
                .split("/")
                .map((segment) => encodeURIComponent(segment))
                .join("/")}`,
        };
    };

    const listBlobsFlat = ({ prefix = "" }: { prefix?: string } = {}) => {
        const items = () =>
            [...blobs]
                .filter(([name]) => name.startsWith(prefix))
                .toSorted(([a], [b]) => a.localeCompare(b))
                .map(([name, blob]) => {
                    return { deleted: false, metadata: blob.metadata, name, properties: { createdOn: blob.createdOn, lastModified: blob.lastModified } };
                });

        return {
            byPage: ({ continuationToken, maxPageSize }: { continuationToken?: string; maxPageSize: number }) => {
                return {
                    next: async () => {
                        const error = state.fail?.("list", prefix);

                        if (error) {
                            throw error;
                        }

                        const start = Number(continuationToken ?? 0);
                        const end = start + Math.min(maxPageSize, state.pageSize);
                        const all = items();

                        return {
                            value: {
                                continuationToken: end < all.length ? String(end) : undefined,
                                segment: { blobItems: all.slice(start, end) },
                            },
                        };
                    },
                };
            },
            async *[Symbol.asyncIterator]() {
                yield* items();
            },
        };
    };

    const service = {
        getBlobBatchClient: () => {
            return {
                deleteBlobs: async (clients: { name: string }[]) => {
                    if (state.batchUnavailable) {
                        throw statusError(400, "FeatureNotSupported");
                    }

                    return {
                        subResponses: clients.map(({ name }) => {
                            const error = state.fail?.("delete", name);

                            if (error) {
                                return { errorCode: error.message, status: (error as { statusCode?: number }).statusCode ?? 500 };
                            }

                            return { status: blobs.delete(name) ? 202 : 404 };
                        }),
                    };
                },
            };
        },
        getContainerClient: (containerName: string) => {
            return {
                accountName: "acct",
                containerName,
                getAppendBlobClient: blobClient,
                getBlobClient: blobClient,
                getBlockBlobClient: blobClient,
                getProperties: async () => {
                    return {};
                },
                listBlobsFlat,
            };
        },
    };

    return { blobs, put, service, state };
};

type Azure = ReturnType<typeof createAzure>;

let azure: Azure;

const createStorage = (options: Partial<ConstructorParameters<typeof AzureStorage>[0]> = {}): AzureStorage =>
    new AzureStorage({ accountKey: "a2V5", accountName: "acct", containerName: "files", retryConfig: { maxRetries: 0 }, ...options });

const upload = async (storage: AzureStorage, text: string, id?: string): Promise<string> => {
    const file = await storage.create({ contentType: "text/plain", id, metadata: { owner: "me" }, originalName: "a.txt", size: text.length });

    await storage.write({ body: Readable.from([Buffer.from(text)]), contentLength: text.length, id: file.id, start: 0 });

    return file.id;
};

describe("azure storage against an in-memory container", () => {
    beforeEach(() => {
        azure = createAzure();

        // eslint-disable-next-line func-names, prefer-arrow-callback -- constructor mock
        vi.mocked(BlobServiceClient).mockImplementation(function () {
            return azure.service as unknown as BlobServiceClient;
        });
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    describeStorageContract(() => {
        return {
            createStorage,
            failBackend: (failing) => {
                azure.state.fail = failing ? () => statusError(403, "AuthorizationFailure") : undefined;
            },
            hasObject: (key) => azure.blobs.has(key),
            putObject: (key, content) => {
                azure.put(key, Buffer.from(content), {});
            },
        };
    });

    it("should refuse the names of metadata records on every write and leave the record intact", async () => {
        expect.assertions(6);

        const storage = createStorage();
        const id = await upload(storage, "abc", "dir/report");
        const key = `${id}.META`;
        const record = azure.blobs.get(key)?.metadata;
        const invalidName = { UploadErrorCode: ERRORS.INVALID_FILE_NAME };

        await expect(storage.create({ contentType: "text/plain", id: key, metadata: {}, originalName: "x", size: 3 })).rejects.toMatchObject(invalidName);
        await expect(storage.copy(id, key)).rejects.toMatchObject(invalidName);
        await expect(storage.move(id, key)).rejects.toMatchObject(invalidName);
        await expect(storage.getUploadUrl(key)).rejects.toMatchObject(invalidName);

        expect(record).toHaveProperty("file");
        expect(azure.blobs.get(key)?.metadata).toStrictEqual(record);
    });

    it.each(["meta/", "./meta/", "meta\\"])("should recognize a record's name in the form its URL resolves to, with the prefix %s", async (prefix) => {
        expect.assertions(15);

        const storage = createStorage({ metaStorageConfig: { prefix } });
        const id = await upload(storage, "abc");
        const invalidName = { UploadErrorCode: ERRORS.INVALID_FILE_NAME };

        await expect(storage.copy(id, `meta/${id}.META`)).rejects.toMatchObject(invalidName);

        for (const name of [
            `./meta/${id}.META`,
            `meta\\${id}.META`,
            `.\\meta\\${id}.META`,
            String.raw`.\./meta/${id}.META`,
            String.raw`x\y/../meta/${id}.META`,
            `../files/meta/${id}.META`,
        ]) {
            await expect(storage.copy(id, name)).rejects.toMatchObject(invalidName);

            await expect(storage.getUploadUrl(name)).rejects.toMatchObject(invalidName);
        }

        await expect(storage.getUploadUrl("../other/a.txt")).rejects.toMatchObject(invalidName);
        await expect(storage.copy(id, `./files/${id}.META`)).resolves.toBeDefined();
    });

    it("should recognize a record's name when the suffix has a backslash", async () => {
        expect.assertions(2);

        const storage = createStorage({ metaStorageConfig: { suffix: String.raw`\.META` } });
        const id = await upload(storage, "abc");

        await expect(storage.getUploadUrl(String.raw`${id}\.META`)).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
        await expect(storage.getUploadUrl(`${id}/.META`)).rejects.toMatchObject({ UploadErrorCode: ERRORS.INVALID_FILE_NAME });
    });

    it.each(["../other/x", "users/7/../8/x", ""])("should not read, copy or delete the blob %j, which is outside the container or folder", async (name) => {
        expect.assertions(6);

        const storage = createStorage();
        const invalidName = { UploadErrorCode: ERRORS.INVALID_FILE_NAME };

        azure.put(name, Buffer.from("secret"), {});

        await expect(storage.get({ id: name })).rejects.toMatchObject(invalidName);
        await expect(storage.exists({ id: name })).rejects.toMatchObject(invalidName);
        await expect(storage.copy(name, "mine/x")).rejects.toMatchObject(invalidName);
        await expect(storage.move(name, "mine/x")).rejects.toMatchObject(invalidName);

        await storage.deleteBatch([name]);

        expect(azure.blobs.has(name)).toBe(true);
        expect(azure.blobs.has("mine/x")).toBe(false);
    });

    it("should not write an upload an earlier release began under a record's name", async () => {
        expect.assertions(2);

        const storage = createStorage();
        const id = await upload(storage, "abc");
        const begun = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "x", size: 3 });

        await storage.saveMeta({ ...begun, name: `${id}.META` });

        const record = azure.blobs.get(`${id}.META`)?.metadata;

        await expect(storage.write({ body: Readable.from([Buffer.from("xyz")]), contentLength: 3, id: begun.id, start: 0 })).rejects.toMatchObject({
            UploadErrorCode: ERRORS.INVALID_FILE_NAME,
        });
        expect(azure.blobs.get(`${id}.META`)?.metadata).toStrictEqual(record);
    });

    it("should treat such names as ordinary blobs when no record can have them", async () => {
        expect.assertions(2);

        const init = { contentType: "text/plain", id: "report.META", metadata: {}, originalName: "x", size: 3 };

        await expect(createStorage({ metaStorageConfig: { containerName: "records" } }).validateInit(init)).resolves.toBeUndefined();
        // Blobs go below `root`, records don't: with a record prefix outside it the two never meet.
        await expect(createStorage({ metaStorageConfig: { prefix: "records/" }, root: "uploads" }).validateInit(init)).resolves.toBeUndefined();
    });

    it("should take the container from AZURE_STORAGE_CONTAINER when none is passed", async () => {
        expect.assertions(2);

        vi.stubEnv("AZURE_STORAGE_CONTAINER", "from-env");

        try {
            const getContainerClient = vi.spyOn(azure.service, "getContainerClient");
            const storage = createStorage({ containerName: undefined });

            // The storage and its metadata sidecars both use it.
            expect(getContainerClient.mock.calls).toStrictEqual([["from-env"], ["from-env"]]);
            await expect(storage.exists({ id: await upload(storage, "x") })).resolves.toBe(true);
        } finally {
            vi.unstubAllEnvs();
        }
    });

    it("should write a chunked upload, resume after an interrupted chunk and keep its metadata", async () => {
        expect.assertions(7);

        const storage = createStorage();
        const file = await storage.create({ contentType: "text/plain", metadata: { owner: "me" }, originalName: "a.txt", size: 12 });

        await storage.write({ body: Readable.from([Buffer.from("0123")]), contentLength: 4, id: file.id, start: 0 });

        // The connection drops halfway through the second chunk.
        const broken = new Readable({
            read() {
                this.push(Buffer.from("45"));
                this.destroy(new Error("socket hang up"));
            },
        });

        await expect(storage.write({ body: broken, contentLength: 4, id: file.id, start: 4 })).rejects.toThrow("socket hang up");
        await expect(storage.getMeta(file.id)).resolves.toMatchObject({ bytesWritten: 4, status: "part" });

        // The client resumes from the persisted offset.
        await storage.write({ body: Readable.from([Buffer.from("4567")]), contentLength: 4, id: file.id, start: 4 });

        const done = await storage.write({ body: Readable.from([Buffer.from("89ab")]), contentLength: 4, id: file.id, start: 8 });

        expect(done.status).toBe("completed");
        expect(azure.blobs.get(file.id)?.body.toString()).toBe("0123456789ab");
        expect(azure.blobs.get(file.id)?.contentType).toBe("text/plain");

        const meta = await storage.getMeta(file.id);

        expect(meta).toMatchObject({ bytesWritten: 12, metadata: { owner: "me" }, originalName: "a.txt", status: "completed" });

        // Writing again to a completed upload is a no-op.
        await storage.write({ body: Readable.from([Buffer.from("zz")]), contentLength: 2, id: file.id, start: 12 });

        expect(azure.blobs.get(file.id)?.body.toString()).toBe("0123456789ab");
    });

    it("should abort a chunk whose body broke off before the write", async () => {
        expect.assertions(1);

        const container = azure.service.getContainerClient();

        // Like a server waiting for the announced length: only the abort ends the request.
        const stageBlock = async (_id: string, _body: unknown, _length: number, { abortSignal }: { abortSignal: AbortSignal }): Promise<never> =>
            new Promise((_resolve, reject) => {
                const abort = (): void => {
                    reject(new Error("aborted"));
                };

                if (abortSignal.aborted) {
                    abort();
                }

                abortSignal.addEventListener("abort", abort);
            });

        vi.spyOn(azure.service, "getContainerClient").mockReturnValue({
            ...container,
            getBlockBlobClient: (name: string) => {
                return { ...container.getBlockBlobClient(name), stageBlock };
            },
        } as never);

        const storage = createStorage();
        const file = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: 5 });
        const body = new Readable({ read() {} });

        body.on("error", () => {});
        body.destroy(new Error("client went away"));
        await new Promise((resolve) => {
            body.once("close", resolve);
        });

        await expect(storage.write({ body, contentLength: 5, id: file.id, start: 0 })).rejects.toThrow("aborted");
    });

    it("should store and read back a non-Latin-1 name and metadata under any key", async () => {
        expect.assertions(3);

        const storage = createStorage();
        const metadata = { "file-name": "Ünïcödé 文件", name: "photo.txt", tags: ["a", "b"] };
        const file = await storage.create({ contentType: "text/plain", metadata, originalName: "文件.pdf", size: 2 });

        await storage.write({ body: Readable.from([Buffer.from("hi")]), contentLength: 2, id: file.id, start: 0 });

        await expect(storage.get({ id: file.id })).resolves.toMatchObject({ content: Buffer.from("hi"), metadata, name: file.id, originalName: "文件.pdf" });
        await expect(storage.getMeta(file.id)).resolves.toMatchObject({ metadata, originalName: "文件.pdf" });

        // Blobs written before the values were encoded still read, with Azure's lower-cased names.
        azure.put("legacy", Buffer.from("old"), { name: "legacy", originalname: "old.txt", owner: '"me"' });

        await expect(storage.get({ id: "legacy" })).resolves.toMatchObject({ name: "legacy", originalName: "old.txt" });
    });

    it("should not let a metadata.name replace the stored name", async () => {
        expect.assertions(1);

        const storage = createStorage();
        const file = await storage.create({ contentType: "text/plain", metadata: { name: "photo.txt" }, originalName: "photo.txt", size: 2 });

        await storage.write({ body: Readable.from([Buffer.from("hi")]), contentLength: 2, id: file.id, start: 0 });

        await expect(storage.get({ id: file.id })).resolves.toMatchObject({ metadata: { name: "photo.txt" }, name: file.id });
    });

    it("should not store a write claim in the finished blob's metadata", async () => {
        expect.assertions(1);

        const storage = createStorage();
        const file = await storage.create({ contentType: "text/plain", metadata: { _writeClaim: { expiresAt: 1, token: "t" }, note: "kept" }, originalName: "a.txt", size: 2 });

        await storage.write({ body: Readable.from([Buffer.from("hi")]), contentLength: 2, id: file.id, start: 0 });

        await expect(storage.get({ id: file.id })).resolves.toHaveProperty("metadata", { note: "kept" });
    });

    it("should reject metadata Azure cannot store before creating a blob", async () => {
        expect.assertions(2);

        const storage = createStorage();

        // Fits a blob's 8 KiB raw, but not once the upload record encodes it.
        await expect(storage.create({ contentType: "text/plain", metadata: { note: "x".repeat(6000) }, originalName: "a.txt", size: 1 })).rejects.toMatchObject(
            {
                UploadErrorCode: ERRORS.REQUEST_ENTITY_TOO_LARGE,
            },
        );
        expect(azure.blobs.size).toBe(0);
    });

    it("should remove the blob when the upload record cannot be saved", async () => {
        expect.assertions(3);

        const storage = createStorage();

        azure.state.fail = (operation) => (operation === "createIfNotExists" ? statusError(503, "ServerBusy") : undefined);

        await expect(storage.create({ contentType: "text/plain", id: "retry", metadata: {}, originalName: "a.txt", size: 2 })).rejects.toThrow("ServerBusy");
        expect(azure.blobs.size).toBe(0);

        azure.state.fail = undefined;

        await expect(storage.create({ contentType: "text/plain", id: "retry", metadata: {}, originalName: "a.txt", size: 2 })).resolves.toMatchObject({
            status: "created",
        });
    });

    it("should buffer a chunk without a declared length", async () => {
        expect.assertions(1);

        const storage = createStorage();
        const file = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: 5 });

        await storage.write({ body: Readable.from([Buffer.from("he"), Buffer.from("llo")]), id: file.id, start: 0 });

        expect(azure.blobs.get(file.id)?.body.toString()).toBe("hello");
    });

    it("should return the existing upload when created twice with the same id", async () => {
        expect.assertions(2);

        const storage = createStorage();
        const first = await storage.create({ contentType: "text/plain", id: "same", metadata: {}, originalName: "a.txt", size: 4 });

        await storage.write({ body: Readable.from([Buffer.from("ab")]), contentLength: 2, id: first.id, start: 0 });

        const second = await storage.create({ contentType: "text/plain", id: "same", metadata: {}, originalName: "a.txt", size: 4 });

        expect(second.id).toBe(first.id);
        expect(second.bytesWritten).toBe(2);
    });

    it("should tell a missing blob from a deleted one", async () => {
        expect.assertions(2);

        const storage = createStorage();
        const id = await upload(storage, "hello");

        azure.blobs.delete(id);

        await expect(storage.get({ id })).rejects.toMatchObject({ UploadErrorCode: "Gone" });
        await expect(storage.get({ id: "never" })).rejects.toMatchObject({ UploadErrorCode: "FileNotFound" });
    });

    it("should check existence against the blob, with or without upload metadata", async () => {
        expect.assertions(8);

        const storage = createStorage();
        const id = await upload(storage, "hello");

        azure.blobs.set("foreign", { ...(azure.blobs.get(id) as Blob) });

        await expect(storage.exists({ id })).resolves.toBe(true);
        // A blob without upload metadata (copied, or written by other means) still exists.
        await expect(storage.exists({ id: "foreign" })).resolves.toBe(true);
        await expect(storage.exists({ id: "missing" })).resolves.toBe(false);
        await expect(storage.getCompletedFile("foreign")).resolves.toMatchObject({ id: "foreign", size: 5, status: "completed" });
        await expect(storage.getCompletedFile("missing")).resolves.toBeUndefined();

        azure.state.fail = (operation) => (operation === "getProperties" ? statusError(403, "AuthorizationFailure") : undefined);

        await expect(storage.getCompletedFile("foreign")).rejects.toThrow("AuthorizationFailure");
        // Only a missing blob reads as absent; any other failure surfaces.
        await expect(storage.exists({ id })).rejects.toThrow("AuthorizationFailure");

        azure.state.fail = undefined;

        await storage.copy(id, "copied");

        await expect(storage.exists({ id: "copied" })).resolves.toBe(true);
    });

    it("should read, copy, move and batch-delete an upload stored under a custom filename", async () => {
        expect.assertions(7);

        const storage = createStorage({ filename: (file) => `named/${file.originalName}` });
        const id = await upload(storage, "hello");

        expect(azure.blobs.has("named/a.txt")).toBe(true);
        await expect(storage.exists({ id })).resolves.toBe(true);
        await expect(storage.get({ id })).resolves.toMatchObject({ content: Buffer.from("hello") });

        await storage.copy(id, "copied");

        expect(azure.blobs.get("copied")?.body.toString()).toBe("hello");

        await storage.move(id, "moved");

        expect([azure.blobs.has("named/a.txt"), azure.blobs.get("moved")?.body.toString()]).toStrictEqual([false, "hello"]);

        const other = await upload(storage, "bye");
        const result = await storage.deleteBatch([other]);

        expect(result.successfulCount).toBe(1);
        expect(azure.blobs.has("named/a.txt")).toBe(false);
    });

    it("should copy and move a blob, dropping the moved source's metadata", async () => {
        expect.assertions(6);

        const storage = createStorage();
        const id = await upload(storage, "hello");

        await expect(storage.copy(id, "copied")).resolves.toMatchObject({ id: "copied", name: "copied" });
        expect(azure.blobs.get("copied")?.body.toString()).toBe("hello");

        await storage.move(id, "moved");

        expect(azure.blobs.get("moved")?.body.toString()).toBe("hello");
        expect(azure.blobs.has(id)).toBe(false);
        // No orphaned sidecar is left behind for the moved upload.
        expect(azure.blobs.has(`${id}.META`)).toBe(false);

        await expect(storage.copy("missing", "x")).rejects.toMatchObject({ UploadErrorCode: "FileNotFound" });
    });

    it("should copy a blob written by other means", async () => {
        expect.assertions(2);

        const storage = createStorage();

        azure.blobs.set("foreign", {
            body: Buffer.from("other"),
            contentType: "text/plain",
            createdOn: new Date(),
            etag: '"x"',
            lastModified: new Date(),
            metadata: {},
        });

        await expect(storage.copy("foreign", "copy")).resolves.toMatchObject({ id: "copy", name: "copy" });
        expect(azure.blobs.get("copy")?.body.toString()).toBe("other");
    });

    it("should list blobs across pages without the metadata sidecars", async () => {
        expect.assertions(3);

        const storage = createStorage();

        for (const id of ["f-a", "f-b", "f-c"]) {
            await upload(storage, id, id);
        }

        // Pages of two blobs, mostly filled with sidecars.
        azure.state.pageSize = 2;

        await expect(storage.list().then((files) => files.map((file) => file.id))).resolves.toStrictEqual(["f-a", "f-b", "f-c"]);
        await expect(storage.list(2).then((files) => files.map((file) => file.id))).resolves.toStrictEqual(["f-a", "f-b"]);

        azure.state.fail = () => statusError(403, "AuthorizationFailure");

        await expect(storage.list()).rejects.toThrow("AuthorizationFailure");
    });

    it("should list only the blobs under root and assetFolder", async () => {
        expect.assertions(2);

        const storage = createStorage({ assetFolder: "assets", root: "tenant" });
        const id = await upload(storage, "hi");

        await upload(createStorage(), "other", "outside");

        expect(azure.blobs.has(`tenant/assets/${id}`)).toBe(true);
        await expect(storage.list().then((files) => files.map((file) => file.id))).resolves.toStrictEqual([id]);
    });

    it("should delete in a batch, keeping the metadata of failed sub-requests", async () => {
        expect.assertions(4);

        const storage = createStorage();
        const ids = [await upload(storage, "a", "f-a"), await upload(storage, "b", "f-b")];

        azure.state.fail = (operation, name) => (operation === "delete" && name === "f-b" ? statusError(403, "AuthorizationFailure") : undefined);

        const result = await storage.deleteBatch([...ids, "missing"]);

        expect(result.successful.map((file) => file.id)).toStrictEqual(["f-a", "missing"]);
        expect(result.failed).toStrictEqual([{ error: "AuthorizationFailure", id: "f-b" }]);
        expect([azure.blobs.has("f-a"), azure.blobs.has("f-a.META")]).toStrictEqual([false, false]);
        expect([azure.blobs.has("f-b"), azure.blobs.has("f-b.META")]).toStrictEqual([true, true]);
    });

    it("should fall back to per-key deletes when the batch API is unavailable", async () => {
        expect.assertions(4);

        const storage = createStorage();
        const id = await upload(storage, "a");

        azure.state.batchUnavailable = true;

        const result = await storage.deleteBatch([id, "missing"]);

        expect(result.successful.map((file) => file.id)).toStrictEqual([id]);
        expect(result.failed.map((failure) => failure.id)).toStrictEqual(["missing"]);
        expect(azure.blobs.has(id)).toBe(false);
        await expect(storage.deleteBatch([])).resolves.toMatchObject({ successfulCount: 0 });
    });

    it("should purge an expired upload stored under a custom filename", async () => {
        expect.assertions(2);

        const storage = createStorage({ expiration: { maxAge: "1h" }, filename: (file) => `named/${file.originalName}` });
        const id = await createdAgo(2 * HOUR, async () => upload(storage, "old", "aged"));

        const purged = await storage.purge();

        expect(purged.items.map((item) => item.id)).toStrictEqual([id]);
        expect([azure.blobs.has("named/a.txt"), azure.blobs.has(`${id}.META`)]).toStrictEqual([false, false]);
    });

    it("should run a chunked REST upload, HEAD, PUT replace and DELETE", async () => {
        expect.assertions(6);

        const rest = new RestFetch({ storage: createStorage() });
        const endpoint = "https://app.local/upload";
        const created = await rest.fetch(
            new Request(endpoint, {
                headers: { "content-type": "application/octet-stream", "x-chunked-upload": "true", "x-total-size": "10" },
                method: "POST",
            }),
        );
        const location = new URL(created.headers.get("location") as string, endpoint).href;
        const id = (location.split("/").pop() as string).replace(/\.[^.]*$/u, "");
        const statuses: number[] = [];

        for (const [start, text] of [
            [0, "01234"],
            [5, "56789"],
        ] as const) {
            const response = await rest.fetch(
                new Request(location, {
                    body: text,
                    headers: { "content-length": "5", "content-type": "application/octet-stream", "x-chunk-offset": String(start) },
                    method: "PATCH",
                }),
            );

            statuses.push(response.status);
        }

        expect(statuses).toStrictEqual([202, 200]);
        expect(azure.blobs.get(id)?.body.toString()).toBe("0123456789");

        const head = await rest.fetch(new Request(location, { method: "HEAD" }));

        expect([head.status, head.headers.get("x-upload-complete")]).toStrictEqual([200, "true"]);

        const put = await rest.fetch(new Request(location, { body: "next", headers: { "content-length": "4", "content-type": "text/plain" }, method: "PUT" }));

        expect([put.status, azure.blobs.get(id)?.body.toString()]).toStrictEqual([200, "next"]);

        const deleted = await rest.fetch(new Request(location, { method: "DELETE" }));

        expect(deleted.status).toBeLessThan(300);
        expect([azure.blobs.has(id), azure.blobs.has(`${id}.META`)]).toStrictEqual([false, false]);
    });

    it("should refuse conditional uploads it cannot commit atomically", async () => {
        expect.assertions(3);

        const files = new Files({ adapter: createStorage() });

        expect(files.capabilities.conditional).toStrictEqual({ copy: true, create: false, delete: true, read: true, replace: false });
        await expect(files.upload("a.txt", "x", { ifNoneMatch: "*" })).rejects.toThrow(expect.objectContaining({ UploadErrorCode: ERRORS.METHOD_NOT_ALLOWED }));
        expect(azure.blobs.has("a.txt")).toBe(false);
    });
});
