import type { Readable } from "node:stream";

import type { S3Client } from "@platformatic/fast-s3";

import { toHttpDate } from "../../utils/headers";
import type { HttpError } from "../../utils/types";
import { S3BaseStorage } from "../aws/s3-base-storage";
import { buildRangeHeader } from "../aws/s3-utils";
import type { OperationOptions, UploadPostOptions, UploadPostPolicy } from "../types";
import type { FileInit, FileQuery } from "../utils/file";
import createClient, { CLIENT_SELECTORS } from "./create-client";
import FastS3ApiAdapter from "./fast-s3-api-adapter";
import FastS3File from "./fast-s3-file";
import FastS3MetaStorage from "./fast-s3-meta-storage";
import type { FastS3Error, FastS3StorageOptions } from "./types";

/** The codes undici gives a failure of the connection itself, which the client's own retries would cover. */
const TRANSPORT_ERROR_CODES = new Set(["UND_ERR_CONNECT_TIMEOUT", "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_SOCKET"]);

const isTransportError = (error: unknown): boolean => {
    const { cause, code } = error as { cause?: { code?: string }; code?: string };

    return TRANSPORT_ERROR_CODES.has(code ?? "") || TRANSPORT_ERROR_CODES.has(cause?.code ?? "");
};

/**
 * S3 storage over the `@platformatic/fast-s3` client (undici based; the AWS SDK is not needed).
 * @example
 * ```ts
 * const storage = new FastS3Storage({
 *  bucket: <YOUR_BUCKET>,
 *  region: <YOUR_REGION>,
 *  credentials: { accessKeyId: <YOUR_ACCESS_KEY_ID>, secretAccessKey: <YOUR_SECRET_ACCESS_KEY> },
 * });
 * ```
 * @remarks
 * ## Credentials and region
 * - Resolved like the AWS SDK: options, environment, shared config files, then the default chain
 * - With a custom `endpoint` and no region, the client signs for `us-east-1`
 *
 * ## S3-compatible services
 * - Set `endpoint` and, for a service without bucket-in-hostname support, `forcePathStyle: true`
 * - A service that rejects the default checksums needs `requestChecksumCalculation: "WHEN_REQUIRED"` and `responseChecksumValidation: "WHEN_REQUIRED"`
 *
 * ## Retry Behavior
 * - All S3 API calls are wrapped with configurable retry logic via `retryConfig`
 * - The client's own retries are off (`maxAttempts: 1`) so they do not multiply with `retryConfig`; set `maxAttempts` to turn them back on
 * - Streamed request bodies are not retried by the client either
 *
 * ## Requirements
 * - Node.js `^22.19.0 || >=24.10.0`, which is also this package's range (the client needs 22.19)
 * - The client's HTTP stack (undici 8) replaces the process's `fetch` dispatcher when it loads; the provider puts the original back
 */
class FastS3Storage extends S3BaseStorage {
    public static override readonly name: string = "fast-s3";

    public override readonly storageKind: string = "fast-s3";

    private readonly s3Api: FastS3ApiAdapter;

    /** Whether the storage created the client, and so has to close it. */
    private readonly ownsClient: boolean;

    /** The meta storage the constructor created; one passed in as `metaStorage` stays the caller's to close. */
    private readonly ownedMeta?: FastS3MetaStorage;

    public constructor(config: FastS3StorageOptions) {
        const { bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET, client: providedClient, ...clientConfig } = config;

        if (!bucket) {
            throw new Error("S3 bucket is not defined");
        }

        const client = providedClient ?? createClient(clientConfig);

        // A custom endpoint (on the client, in the config, the environment or the shared config file) is
        // an S3-compatible service, whose support for conditional headers and browser-form POST uploads
        // is unknown.
        const aws = client.config.endpoint === undefined;

        // Pass the whole config on: the base storage reads allowMIME, maxUploadSize, the hooks,
        // validation, acl, … from it.
        super({
            ...clientConfig,
            bucket,
            conditional: config.conditional ?? aws,
            metaStorageConfig: config.metaStorageConfig ? { ...config.metaStorageConfig, ...clientConfig } : { ...clientConfig },
            // The client's own retries are off, so a dropped connection is retried here.
            retryConfig: { ...config.retryConfig, shouldRetry: (error) => config.retryConfig?.shouldRetry?.(error) ?? (isTransportError(error) || undefined) },
            uploadPost: config.uploadPost ?? aws,
        });

        this.s3Api = new FastS3ApiAdapter(client);
        this.ownsClient = providedClient === undefined;

        // Bucket-backed metadata unless a meta storage, or a local one (`directory`), was configured.
        const { metaStorage, metaStorageConfig } = config;

        if (!metaStorage) {
            const metaConfig = { bucket, ...clientConfig, ...metaStorageConfig, logger: this.logger };

            if (!("directory" in metaConfig)) {
                // Shares the connection pool unless the meta config brings its own client or points at another
                // service or account. Its requests go through the storage's retries, as the client's are off.
                const ownClient = metaStorageConfig !== undefined && CLIENT_SELECTORS.some((option) => option in metaStorageConfig);

                this.ownedMeta = new FastS3MetaStorage({ ...metaConfig, retry: this.retry, ...(!ownClient && { client }) });
                this.meta = this.ownedMeta;
            }
        }

        this.startAccessCheck(async () => this.accessCheck());
    }

    /**
     * Normalizes S3 errors with S3-specific context.
     */
    public override normalizeError(error: FastS3Error): HttpError {
        if (error.$metadata) {
            return {
                code: error.Code || error.name,
                message: error.message,
                name: error.name,
                statusCode: error.$metadata.httpStatusCode || 500,
            };
        }

        return super.normalizeError(error);
    }

    public override async update({ id }: FileQuery, metadata: Partial<FastS3File>): Promise<FastS3File> {
        if (this.config.clientDirectUpload) {
            const file = await this.getMeta(id);

            return this.buildPresigned({ ...file, ...metadata });
        }

        return super.update({ id }, metadata);
    }

    public override async getStream(
        { id }: FileQuery,
        options?: OperationOptions & { range?: { end?: number; start: number } },
    ): Promise<{ headers?: Record<string, string>; size?: number; stream: Readable }> {
        return this.instrumentOperation("getStream", async () => {
            const s3Api = this.getS3Api();
            const key = await this.readableName(id);
            const rangeHeader = buildRangeHeader(options?.range);
            const { Body, ContentLength, ContentType, ETag, LastModified } = await this.runOperation(options, (signal) =>
                s3Api.getObject(
                    {
                        Bucket: this.bucket,
                        Key: key,
                        ...(rangeHeader !== undefined && { Range: rangeHeader }),
                    },
                    { signal },
                ),
            );

            // The client's body is a Readable already; returning it as-is keeps backpressure.
            return {
                headers: {
                    "Content-Length": ContentLength?.toString() ?? "0",
                    "Content-Type": ContentType as string,
                    ...(ETag && { ETag }),
                    ...(LastModified && { "Last-Modified": toHttpDate(LastModified) }),
                },
                size: Number(ContentLength),
                stream: Body as Readable,
            };
        });
    }

    public override get raw(): S3Client {
        return this.s3Api.client;
    }

    public override async getReadUrl(
        key: string,
        options?: { expiresIn?: number; responseContentDisposition?: string; responseContentType?: string },
    ): Promise<string> {
        this.assertNotMetaKey(key);

        return this.s3Api.client.presign(
            "getObject",
            {
                Bucket: this.bucket,
                Key: key,
                ...(options?.responseContentDisposition && { ResponseContentDisposition: options.responseContentDisposition }),
                ...(options?.responseContentType && { ResponseContentType: options.responseContentType }),
            },
            { expiresIn: options?.expiresIn ?? 3600 },
        );
    }

    public override async getUploadUrl(key: string, options?: { contentLength?: number; contentType?: string; expiresIn?: number }): Promise<string> {
        this.assertNotMetaKey(key);

        return this.s3Api.client.presign(
            "putObject",
            {
                Bucket: this.bucket,
                Key: key,
                ...(options?.contentType && { ContentType: options.contentType }),
                ...(options?.contentLength !== undefined && { ContentLength: options.contentLength }),
            },
            // The client leaves `content-type` unsigned by default, so S3 would store whatever type the uploader sends.
            { expiresIn: options?.expiresIn ?? 3600, ...(options?.contentType && { signableHeaders: ["content-type"] }) },
        );
    }

    public override async getUploadPost(key: string, options?: UploadPostOptions): Promise<UploadPostPolicy> {
        FastS3Storage.assertSafeId(key);
        this.assertNotMetaKey(key);

        return this.s3Api.presignPost(this.bucket, key, { ...options, acl: this.getAcl() });
    }

    /** Closes the client, unless it was supplied, and the meta storage's own client. */
    public override async close(): Promise<void> {
        try {
            await super.close();
            await this.ownedMeta?.close();
        } finally {
            if (this.ownsClient) {
                await this.s3Api.client.close();
            }
        }
    }

    protected getS3Api(): FastS3ApiAdapter {
        return this.s3Api;
    }

    // eslint-disable-next-line class-methods-use-this
    protected getFileClass(): new (config: FileInit) => FastS3File {
        return FastS3File;
    }

    protected getAcl(): string | undefined {
        return this.config.acl as string | undefined;
    }

    protected async accessCheck(_maxWaitTime = 30): Promise<void> {
        await this.s3Api.checkBucketAccess({ Bucket: this.bucket });
    }
}

export default FastS3Storage;
