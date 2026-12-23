import { Readable } from "node:stream";

import { S3Client } from "@platformatic/fast-s3";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Files } from "../../../src/files";
import FastS3ApiAdapter from "../../../src/storage/fast-s3/fast-s3-api-adapter";
import FastS3MetaStorage from "../../../src/storage/fast-s3/fast-s3-meta-storage";
import FastS3Storage from "../../../src/storage/fast-s3/fast-s3-storage";
import type { FastS3StorageOptions } from "../../../src/storage/fast-s3/types";
import { getMetaVersion } from "../../../src/storage/meta-storage";
import { createAwsLightFake } from "../../__helpers__/fakes/aws-light";
import { decodingAwsChunked, serveFetch } from "../../__helpers__/fakes/serve-fetch";
import { acceptS3Post } from "../../__helpers__/s3-post";
import { describeStorageContract } from "../../__helpers__/storage-contract";

const credentials = { accessKeyId: "id", secretAccessKey: "secret" };

let server: Awaited<ReturnType<typeof serveFetch>>;
let s3 = createAwsLightFake();

const createStorage = (options: Partial<FastS3StorageOptions> = {}): FastS3Storage =>
    new FastS3Storage({
        bucket: "uploads",
        credentials,
        endpoint: server.url,
        forcePathStyle: true,
        region: "us-east-1",
        retryConfig: { maxRetries: 0 },
        ...options,
    });

const upload = async (storage: FastS3Storage, content: string): Promise<string> => {
    const file = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: content.length });

    await storage.write({ body: Readable.from([Buffer.from(content)]), contentLength: content.length, id: file.id, start: 0 });

    return file.id;
};

describe("fast-s3", () => {
    beforeAll(async () => {
        // One server for the file, answering from whichever fake the current test installed.
        server = await serveFetch(decodingAwsChunked(async (request) => s3.fetch(request)));
    });

    afterAll(async () => {
        await server.close();
    });

    describe("fast-s3 against an in-memory S3", () => {
        // Failures are injected through the client's own request hook, since it opens its own sockets.
        const backend = { failing: false };

        afterEach(() => {
            backend.failing = false;
        });

        describeStorageContract(() => {
            s3 = createAwsLightFake();

            return {
                createStorage: (options) =>
                    createStorage({
                        // The fake honours the conditional headers, which a custom endpoint doesn't advertise by default.
                        conditional: true,
                        ...options,
                        onRequest: () => {
                            if (backend.failing) {
                                throw new Error("service down");
                            }
                        },
                    }),
                failBackend: (failing) => {
                    backend.failing = failing;
                },
                hasObject: (key) => s3.objects.has(key),
                putObject: (key, content) => {
                    s3.put(key, Buffer.from(content));
                },
            };
        });

        it("should read an object back as a stream with its headers", async () => {
            expect.assertions(4);

            s3 = createAwsLightFake();

            const storage = createStorage();
            const id = await upload(storage, "hello world");
            const { headers, size, stream } = await storage.getStream({ id }, { range: { end: 4, start: 0 } });

            await expect(new Response(Readable.toWeb(stream) as never).text()).resolves.toBe("hello");
            expect(size).toBe(5);
            expect(headers).toHaveProperty("Content-Type", "text/plain");
            expect(headers).toHaveProperty("ETag");
        });

        it("should report a missing object as a 404", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            const storage = createStorage();

            await expect(storage.exists({ id: "nope" })).resolves.toBe(false);
            await expect(storage.get({ id: "nope" })).rejects.toMatchObject({ $metadata: { httpStatusCode: 404 } });
        });

        it("should keep the upload's metadata when completing it fails, even with a 200", async () => {
            expect.assertions(3);

            s3 = createAwsLightFake();
            // S3 documents that CompleteMultipartUpload can answer 200 with an error body.
            s3.state.override = (request) =>
                request.method === "POST" && new URL(request.url).searchParams.has("uploadId")
                    ? new Response("<Error><Code>InternalError</Code></Error>", { status: 200 })
                    : undefined;

            const storage = createStorage();
            const file = await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: 5 });

            await expect(storage.write({ body: Readable.from([Buffer.from("hello")]), contentLength: 5, id: file.id, start: 0 })).rejects.toThrow();
            await expect(storage.getMeta(file.id)).resolves.not.toHaveProperty("status", "completed");
            expect(s3.uploads.size).toBe(1);
        });

        it("should reject a part copy that answers 200 with an error body", async () => {
            expect.assertions(1);

            s3 = createAwsLightFake();
            s3.state.override = (request) =>
                request.method === "PUT" && request.headers.has("x-amz-copy-source") && new URL(request.url).searchParams.has("uploadId")
                    ? new Response("<Error><Code>InternalError</Code></Error>", { status: 200 })
                    : undefined;

            const adapter = new FastS3ApiAdapter(
                new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, maxAttempts: 1, region: "us-east-1" }),
            );
            const { UploadId } = await adapter.createMultipartUpload({ Bucket: "uploads", Key: "copy.txt" });

            await expect(
                adapter.uploadPartCopy({
                    Bucket: "uploads",
                    CopySource: "uploads/a.txt",
                    CopySourceRange: "bytes=0-4",
                    Key: "copy.txt",
                    PartNumber: 1,
                    UploadId,
                }),
            ).rejects.toThrow();
        });

        it("should not stack the client's retries under the storage's own", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();
            s3.put("k", Buffer.from("x"));
            s3.state.override = (request, key) =>
                request.method === "GET" && key === "k" ? new Response("<Error><Code>SlowDown</Code></Error>", { status: 503 }) : undefined;

            const requestsTo = (): number => s3.requests.filter((request) => request.method === "GET" && new URL(request.url).pathname.endsWith("/k")).length;

            await expect(createStorage().get({ id: "k" })).rejects.toMatchObject({ $metadata: { httpStatusCode: 503 } });
            // One request: the client's default of three attempts would have sent three.
            expect(requestsTo()).toBe(1);
        });

        it("should let a caller turn the client's retries back on", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();
            s3.put("k", Buffer.from("x"));
            s3.state.override = (request, key) =>
                request.method === "GET" && key === "k" ? new Response("<Error><Code>SlowDown</Code></Error>", { status: 503 }) : undefined;

            await expect(createStorage({ maxAttempts: 2 }).get({ id: "k" })).rejects.toMatchObject({ $metadata: { httpStatusCode: 503 } });
            expect(s3.requests.filter((request) => request.method === "GET" && new URL(request.url).pathname.endsWith("/k"))).toHaveLength(2);
        });

        it("should consult the user's shouldRetry before the default status codes", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            let failures = 0;

            s3.state.override = (request, key) => {
                if (request.method !== "GET" || key !== "k" || failures >= 1) {
                    return undefined;
                }

                failures += 1;

                return new Response("<Error><Code>Teapot</Code></Error>", { status: 418 });
            };
            s3.put("k", Buffer.from("x"));

            const shouldRetry = vi.fn((error: unknown) =>
                (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 418 ? true : undefined,
            );
            const storage = createStorage({ retryConfig: { initialDelay: 0, maxRetries: 1, shouldRetry } });

            await expect(storage.get({ id: "k" })).resolves.toHaveProperty("content", Buffer.from("x"));
            expect(shouldRetry).toHaveBeenCalledWith(expect.objectContaining({ $metadata: expect.objectContaining({ httpStatusCode: 418 }) }));
        });

        it("should fail a part upload whose body breaks off, without an uncaught exception", async () => {
            expect.assertions(1);

            s3 = createAwsLightFake();

            const adapter = new FastS3ApiAdapter(
                new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, maxAttempts: 1, region: "us-east-1" }),
            );
            const { UploadId } = await adapter.createMultipartUpload({ Bucket: "uploads", Key: "broken.bin" });
            const body = new Readable({
                read() {
                    this.push(Buffer.from("half"));
                    setImmediate(() => {
                        this.destroy(new Error("source went away"));
                    });
                },
            });

            await expect(
                adapter.uploadPart({ Body: body, Bucket: "uploads", ContentLength: 64, Key: "broken.bin", PartNumber: 1, UploadId }),
            ).rejects.toThrow();
        });

        it("should abort a request through the signal", async () => {
            expect.assertions(1);

            s3 = createAwsLightFake();
            s3.put("slow", Buffer.from("x"));
            s3.state.override = async (request, key) => (key === "slow" ? new Promise<Response>(() => {}) : undefined) as never;

            const controller = new AbortController();
            const adapter = new FastS3ApiAdapter(
                new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, maxAttempts: 1, region: "us-east-1" }),
            );
            const pending = adapter.headObject({ Bucket: "uploads", Key: "slow" }, { signal: controller.signal });

            controller.abort();

            await expect(pending).rejects.toThrow();
        });

        it("should hand out presigned URLs without checksum parameters, so a browser can use them", async () => {
            expect.assertions(8);

            s3 = createAwsLightFake();

            const storage = createStorage();
            const parts = await new FastS3ApiAdapter(storage.raw).getPresignedUrl({
                Bucket: "uploads",
                expiresIn: 600,
                Key: "k",
                PartNumber: 2,
                UploadId: "u1",
            });
            const urls = [
                parts,
                await storage.getReadUrl("k", { expiresIn: 600 }),
                await storage.getUploadUrl("k", { contentLength: 4, contentType: "text/plain", expiresIn: 600 }),
            ];

            for (const url of urls) {
                const { searchParams } = new URL(url);

                // `x-amz-checksum-mode` only asks a GET to report the object's checksum; a PUT must not
                // carry a checksum a browser could not have computed.
                expect([...searchParams.keys()].filter((name) => /checksum/iu.test(name) && name !== "x-amz-checksum-mode")).toStrictEqual([]);
                expect(searchParams.get("X-Amz-Signature")).toMatch(/^[\da-f]{64}$/u);
            }

            expect(new URL(parts).searchParams.get("partNumber")).toBe("2");
            expect(new URL(parts).searchParams.get("uploadId")).toBe("u1");
        });

        it("should hand out part URLs for clientDirectUpload that the bucket accepts", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            const file = (await createStorage({ clientDirectUpload: true }).create({
                contentType: "text/plain",
                metadata: {},
                originalName: "a.txt",
                size: 5,
            })) as { partsUrls?: string[] };

            expect(new URL(file.partsUrls?.[0] as string).searchParams.get("partNumber")).toBe("1");

            // A client PUTs the part with no credentials of its own.
            await expect(fetch(file.partsUrls?.[0] as string, { body: "hello", method: "PUT" })).resolves.toHaveProperty("ok", true);
        });

        it("should sign a POST policy that the bucket enforces", async () => {
            expect.assertions(7);

            s3 = createAwsLightFake();

            // A custom endpoint signs POST policies only when told the service accepts them.
            expect(new Files({ adapter: createStorage() }).capabilities.signedUploadPost).toBe(false);

            const files = new Files({ adapter: createStorage({ acl: "public-read", uploadPost: true }) });
            const signed = await files.signedUpload("in/up.txt", { contentType: "text/plain", maxSize: 8 });
            const { fields } = signed as { fields: Record<string, string> };
            const accept = (body: string, changed: Record<string, string> = {}) =>
                acceptS3Post({ ...fields, ...changed }, Buffer.from(body), { bucket: "uploads", secretAccessKey: "secret" });

            expect(signed).toMatchObject({ method: "POST", url: `${server.url}/uploads` });
            expect(accept("fits")).toMatchObject({ contentType: "text/plain", key: "in/up.txt" });
            // The size range, the type, the key and the ACL are all signed.
            expect(() => accept("too large!")).toThrow("EntityTooLarge");
            expect(() => accept("fits", { "Content-Type": "text/html" })).toThrow("AccessDenied");
            expect(() => accept("fits", { key: "other.txt" })).toThrow("AccessDenied");
            expect(() => accept("fits", { acl: "private" })).toThrow("AccessDenied");
        });

        it("should refuse a POST policy with an invalid size range or lifetime", async () => {
            expect.assertions(2);

            const storage = createStorage({ uploadPost: true });

            await expect(storage.getUploadPost("k", { maxSize: 1, minSize: 2 })).rejects.toThrow("Invalid size range");
            await expect(storage.getUploadPost("k", { expiresIn: 8 * 24 * 3600 })).rejects.toThrow("expiresIn");
        });

        it("should refuse a POST policy for a key the uploader could extend", async () => {
            expect.assertions(1);

            // eslint-disable-next-line no-template-curly-in-string
            await expect(createStorage({ uploadPost: true }).getUploadPost("in/${filename}")).rejects.toThrow("Invalid file id");
        });

        it("should sign the content type of an upload URL, and refuse to sign a metadata key", async () => {
            expect.assertions(4);

            const storage = createStorage();
            const url = new URL(await storage.getUploadUrl("k", { contentType: "text/plain" }));

            expect(url.searchParams.get("X-Amz-SignedHeaders")?.split(";")).toContain("content-type");
            expect(new URL(await storage.getUploadUrl("k")).searchParams.get("X-Amz-SignedHeaders")?.split(";")).not.toContain("content-type");
            await expect(storage.getReadUrl("k.META")).rejects.toThrow("META");
            await expect(storage.getUploadUrl("k.META")).rejects.toThrow("META");
        });

        it("should keep metadata keys reserved unless the records are said to live on another service", async () => {
            expect.assertions(5);

            s3 = createAwsLightFake();

            // Another host name can still be the same service, so only the option lifts the guard.
            const alias = server.url.replace("127.0.0.1", "localhost");

            await expect(createStorage().getReadUrl("k.META")).rejects.toThrow("META");
            await expect(createStorage({ metaStorageConfig: { endpoint: alias } }).getReadUrl("k.META")).rejects.toThrow("META");
            await expect(createStorage({ metaStorageConfig: { endpoint: `${server.url}/`, region: "eu-west-1" } }).getReadUrl("k.META")).rejects.toThrow(
                "META",
            );
            await expect(createStorage({ metaStorageConfig: { endpoint: alias, separateService: true } }).getReadUrl("k.META")).resolves.toContain("k.META");
            await expect(createStorage({ metaStorageConfig: { separateService: true } }).getReadUrl("k.META")).resolves.toContain("k.META");
        });

        it("should report the status and code of a client error, and leave other errors to the base", () => {
            expect.assertions(2);

            const storage = createStorage();
            const clientError = Object.assign(new Error("The specified key does not exist."), {
                $metadata: { httpStatusCode: 404 },
                Code: "NoSuchKey",
                name: "NoSuchKey",
            });

            expect(storage.normalizeError(clientError)).toStrictEqual({
                code: "NoSuchKey",
                message: "The specified key does not exist.",
                name: "NoSuchKey",
                statusCode: 404,
            });
            expect(storage.normalizeError(new Error("plain"))).toMatchObject({ message: "[fast-s3] plain", statusCode: 500 });
        });

        it("should fail the startup check for a missing bucket", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();
            s3.state.override = (request, key) => (key === "" && request.method === "HEAD" ? new Response(null, { status: 404 }) : undefined);

            const storage = createStorage();

            await expect(storage.ensureReady()).rejects.toThrow();
            expect(storage.isReady).toBe(false);
        });

        it("should only claim conditional support for AWS itself unless told to", () => {
            expect.assertions(2);

            // Without an endpoint the client would talk to AWS: the hook keeps the startup check offline.
            const offline = (): void => {
                throw new Error("offline");
            };

            expect(new Files({ adapter: createStorage() }).capabilities.conditional.read).toBe(false);
            expect(new Files({ adapter: createStorage({ endpoint: undefined, onRequest: offline, region: "us-east-1" }) }).capabilities.conditional.read).toBe(
                true,
            );
        });

        it("should take the service from the endpoint of a supplied client", async () => {
            expect.assertions(4);

            const offline = (): void => {
                throw new Error("offline");
            };
            // `createStorage` sets an endpoint of its own, which a supplied client must override.
            const custom = new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, onRequest: offline, region: "us-east-1" });
            const aws = new S3Client({ credentials, onRequest: offline, region: "us-east-1" });
            const onCustom = new Files({ adapter: createStorage({ client: custom }) });
            const onAws = new Files({ adapter: createStorage({ client: aws }) });

            expect(onCustom.capabilities.conditional.read).toBe(false);
            expect(onCustom.capabilities.signedUploadPost).toBe(false);
            expect(onAws.capabilities.conditional.read).toBe(true);
            expect(onAws.capabilities.signedUploadPost).toBe(true);

            await Promise.all([custom.close(), aws.close()]);
        });

        it("should retry a connection that dropped, unless the caller's shouldRetry says no", async () => {
            expect.assertions(3);

            s3 = createAwsLightFake();

            // The client's own retries are off, so a dropped connection is the storage's to retry.
            const hook = { remaining: 0 };
            const dropOnce = (): void => {
                if (hook.remaining > 0) {
                    hook.remaining -= 1;

                    throw Object.assign(new Error("other side closed"), { code: "UND_ERR_SOCKET" });
                }
            };
            const storage = createStorage({ onRequest: dropOnce, retryConfig: { initialDelay: 1, maxRetries: 2 } });
            const id = await upload(storage, "hello");

            hook.remaining = 1;

            await expect(storage.getStream({ id })).resolves.toMatchObject({ size: 5 });
            expect(hook.remaining).toBe(0);

            const declining = createStorage({ onRequest: dropOnce, retryConfig: { initialDelay: 1, maxRetries: 2, shouldRetry: () => false } });

            await declining.ensureReady();

            hook.remaining = 1;

            await expect(declining.getStream({ id })).rejects.toThrow("other side closed");
        });

        it("should reject a missing bucket at construction", () => {
            expect.assertions(1);

            vi.stubEnv("S3_BUCKET", "");
            vi.stubEnv("AWS_S3_BUCKET", "");

            expect(() => new FastS3Storage({ credentials, endpoint: server.url, region: "us-east-1" })).toThrow("S3 bucket is not defined");

            vi.unstubAllEnvs();
        });
    });

    describe("fast-s3 meta storage", () => {
        it("should keep records in the upload bucket and answer a lost conditional save with undefined", async () => {
            expect.assertions(4);

            s3 = createAwsLightFake();

            const storage = createStorage();
            const id = await upload(storage, "hello");
            const meta = storage as unknown as { meta: FastS3MetaStorage };

            expect(meta.meta).toBeInstanceOf(FastS3MetaStorage);
            expect(s3.objects.has(`${id}.META`)).toBe(true);

            const record = await meta.meta.get(id);

            await expect(meta.meta.saveIfVersion(id, record, '"stale-etag"')).resolves.toBeUndefined();
            await expect(meta.meta.saveIfVersion(id, record, getMetaVersion(record) as string)).resolves.toBeDefined();
        });

        it("should keep records in the bucket named by metaStorageConfig, and in the upload bucket by default", () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            const metaOf = (storage: FastS3Storage): FastS3MetaStorage => (storage as unknown as { meta: FastS3MetaStorage }).meta;

            expect(metaOf(createStorage()).bucket).toBe("uploads");
            expect(metaOf(createStorage({ metaStorageConfig: { bucket: "uploads-meta" } })).bucket).toBe("uploads-meta");
        });

        it("should share the storage's client unless the meta config selects another service", async () => {
            expect.assertions(3);

            s3 = createAwsLightFake();

            const shared = createStorage() as unknown as { meta: FastS3MetaStorage; raw: S3Client };
            const separate = createStorage({ metaStorageConfig: { endpoint: server.url } }) as unknown as { meta: FastS3MetaStorage; raw: S3Client };

            expect(shared.meta.client).toBe(shared.raw);
            expect(separate.meta.client).not.toBe(separate.raw);
            await expect(separate.meta.close()).resolves.toBeUndefined();
        });

        it("should use a client supplied through metaStorageConfig, not the storage's", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            const metaClient = new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, region: "us-east-1" });
            const storage = createStorage({ metaStorageConfig: { bucket: "uploads-meta", client: metaClient } }) as unknown as {
                meta: FastS3MetaStorage;
                raw: S3Client;
            };

            expect(storage.meta.client).toBe(metaClient);
            expect(storage.meta.client).not.toBe(storage.raw);

            await metaClient.close();
        });

        it("should retry a request for a record through the storage's retryConfig", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            // The first write of a record meets a throttled service; the client's own retries are off.
            let throttled = 0;

            s3.state.override = (request, key) => {
                if (key.endsWith(".META") && request.method === "PUT" && throttled === 0) {
                    throttled += 1;

                    return new Response("<Error><Code>SlowDown</Code><Message>Slow down</Message></Error>", { status: 503 });
                }

                return undefined;
            };

            const id = await upload(createStorage({ retryConfig: { initialDelay: 1, maxRetries: 2 } }), "hello");

            expect(throttled).toBe(1);
            expect(s3.objects.has(`${id}.META`)).toBe(true);
        });
    });

    describe("fast-s3 client lifecycle", () => {
        it("should close the client it created, and leave a supplied one open", async () => {
            expect.assertions(2);

            const created = createStorage();
            const closeCreated = vi.spyOn(created.raw, "close");

            await created.close();

            expect(closeCreated).toHaveBeenCalledTimes(1);

            const supplied = new S3Client({ credentials, endpoint: server.url, forcePathStyle: true, region: "us-east-1" });
            const closeSupplied = vi.spyOn(supplied, "close");

            await createStorage({ client: supplied }).close();

            expect(closeSupplied).not.toHaveBeenCalled();

            await supplied.close();
        });

        it("should keep the single-attempt default when maxAttempts is passed as undefined", () => {
            expect.assertions(2);

            expect(createStorage({ maxAttempts: undefined }).raw.config.maxAttempts).toBe(1);
            expect(createStorage({ maxAttempts: 2 }).raw.config.maxAttempts).toBe(2);
        });

        it("should give the meta storage its own client when the meta config sets a dispatcher", () => {
            expect.assertions(1);

            // The constructor only stores the dispatcher; no request is sent through it.
            const storage = createStorage({ metaStorageConfig: { dispatcher: {} as never } }) as unknown as { meta: FastS3MetaStorage; raw: S3Client };

            expect(storage.meta.client).not.toBe(storage.raw);
        });

        it("should retry a record whose body breaks off while it is read", async () => {
            expect.assertions(2);

            s3 = createAwsLightFake();

            const id = await upload(createStorage(), "hello");
            const meta = new FastS3MetaStorage({
                bucket: "uploads",
                credentials,
                endpoint: server.url,
                forcePathStyle: true,
                region: "us-east-1",
                retry: async (operation) => {
                    try {
                        return await operation();
                    } catch {
                        return operation();
                    }
                },
            });
            const { adapter } = meta as unknown as { adapter: { getObject: (...parameters: unknown[]) => Promise<object> } };
            const getObject = adapter.getObject.bind(adapter);
            let reads = 0;

            // The first read answers, then its body fails: the connection dropped part-way through.
            vi.spyOn(adapter, "getObject").mockImplementation(async (...parameters) => {
                reads += 1;

                const response = await getObject(...parameters);

                return reads === 1
                    ? {
                          ...response,
                          Body: new Readable({
                              read() {
                                  this.destroy(new Error("connection lost"));
                              },
                          }),
                      }
                    : response;
            });

            await expect(meta.get(id)).resolves.toMatchObject({ id });
            expect(reads).toBe(2);

            await meta.close();
        });

        it("should close the meta client it created, and leave a supplied meta storage open", async () => {
            expect.assertions(2);

            const separate = createStorage({ metaStorageConfig: { endpoint: server.url } }) as unknown as FastS3Storage & { meta: FastS3MetaStorage };
            const closeMetaClient = vi.spyOn(separate.meta.client, "close");

            await separate.close();

            expect(closeMetaClient).toHaveBeenCalledTimes(1);

            // Two storages may share one meta storage, so the first to close must not break the other.
            const metaStorage = new FastS3MetaStorage({ bucket: "uploads", credentials, endpoint: server.url, forcePathStyle: true, region: "us-east-1" });
            const closeMetaStorage = vi.spyOn(metaStorage, "close");

            await createStorage({ metaStorage }).close();

            expect(closeMetaStorage).not.toHaveBeenCalled();

            await metaStorage.close();
        });

        it("should still close its client when closing the meta storage fails", async () => {
            expect.assertions(2);

            const storage = createStorage() as unknown as FastS3Storage & { meta: FastS3MetaStorage };
            const closeClient = vi.spyOn(storage.raw, "close");

            vi.spyOn(storage.meta, "close").mockRejectedValue(new Error("meta close failed"));

            await expect(storage.close()).rejects.toThrow("meta close failed");
            expect(closeClient).toHaveBeenCalledTimes(1);
        });
    });
});
