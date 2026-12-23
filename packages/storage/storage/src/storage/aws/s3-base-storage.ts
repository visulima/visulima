import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

import { parseBytes } from "@visulima/humanizer";

import { detectFileTypeFromStream } from "../../utils/detect-file-type";
import { ERRORS, throwErrorCode } from "../../utils/errors";
import { toHttpDate } from "../../utils/headers";
import mapValues from "../../utils/primitives/map-values";
import toMilliseconds from "../../utils/primitives/to-milliseconds";
import toSeconds from "../../utils/primitives/to-seconds";
import type { RetryConfig } from "../../utils/retry";
import { createRetryWrapper } from "../../utils/retry";
import type { HttpError } from "../../utils/types";
import LocalMetaStorage from "../local/local-meta-storage";
import type MetaStorage from "../meta-storage";
import { getMetaVersion, setMetaVersion } from "../meta-storage";
import { BaseStorage } from "../storage";
import type { BaseStorageOptions, ConditionalOptions, ConditionalSupport, CopyConditionalOptions, OperationOptions, StoredObject } from "../types";
import { hasCondition, quoteETag } from "../utils/etag";
import type { FileInit, FilePart, FileQuery, FileReturn } from "../utils/file";
import { getFileStatus, hasContent, partMatch, updateSize } from "../utils/file";
import type { Part, S3ApiOperations, S3CompatibleFile } from "./s3-api";
import { MAX_SIGV4_EXPIRES_IN } from "./s3-post-policy";
import { assertNextPartSize, buildRangeHeader, isBadDigest, isNotFound, MIN_PART_SIZE, PART_SIZE, rethrowConditionalFailure, withoutParts } from "./s3-utils";

/** CopyObject copies at most 5 GiB. */
const MAX_COPY_OBJECT_SIZE = 5 * 1024 ** 3;

/** S3 caps an object's user-defined metadata at 2 KiB. */
const MAX_USER_METADATA_SIZE = 2048;

// Re-exported for existing importers of this module.
export type { MultipartUpload, Part, S3ApiOperations, S3CallOptions, S3CompatibleFile } from "./s3-api";
export { buildRangeHeader } from "./s3-utils";

/**
 * Base class for S3-compatible storage implementations.
 * Contains all shared business logic for S3 operations.
 * @template TFile The file type used by this storage backend.
 */
export abstract class S3BaseStorage<TFile extends S3CompatibleFile = S3CompatibleFile> extends BaseStorage<TFile> {
    /**
     * Only `md5` is verified by S3 itself (`Content-MD5` on UploadPart, `BadDigest` on mismatch).
     * The flexible `x-amz-checksum-*` algorithms (sha1/sha256/crc32/crc32c) are not offered: S3
     * rejects a part checksum whose algorithm was not declared on CreateMultipartUpload, and a
     * TUS client only announces its algorithm per PATCH, after the multipart upload exists.
     */
    public override checksumTypes: string[] = ["md5"];

    public override readonly supportsRange: boolean = true;

    public override readonly supportsDelimiter: boolean = true;

    /** Parts are appended in order (see assertContiguousWrite). */
    public override readonly sequentialWrites: boolean = true;

    /** A part's length goes into the provider request before its bytes, so it must be known. */
    public override readonly requiresContentLength: boolean = true;

    /**
     * S3 evaluates `If-Match` / `If-None-Match` on CompleteMultipartUpload, GetObject, DeleteObject
     * and CopyObject (plus `x-amz-copy-source-if-match`). Enabled through the `conditional` option;
     * S3-compatible services differ in which of these headers they honour.
     */
    public override readonly conditionalSupport: ConditionalSupport;

    /** Set through the `uploadPost` option: not every S3-compatible service accepts browser-form POSTs. */
    public override readonly supportsUploadPost: boolean;

    public override readonly maxSignedUrlExpiresIn: number | undefined = MAX_SIGV4_EXPIRES_IN;

    protected bucket: string;

    /** Set here for a caller-supplied or local meta storage, otherwise by the subclass constructor. */
    protected meta!: MetaStorage<TFile>;

    /**
     * S3 multipart upload does not allow more than 10000 parts.
     */
    protected readonly MAX_PARTS = 10_000;

    protected readonly partSize: number;

    protected readonly retry: ReturnType<typeof createRetryWrapper>;

    protected readonly resolvedRetryConfig: RetryConfig;

    /**
     * Abstract method to get S3 API operations implementation.
     */
    protected abstract getS3Api(): S3ApiOperations;

    /**
     * Abstract method to get the file class constructor.
     */
    protected abstract getFileClass(): new (config: FileInit) => TFile;

    /**
     * Abstract method to get ACL value.
     */
    protected abstract getAcl(): string | undefined;

    /**
     * Abstract method for access check.
     */
    protected abstract accessCheck(maxWaitTime?: number): Promise<void>;

    public constructor(
        config: Omit<BaseStorageOptions<TFile>, "metaStorage" | "retryConfig"> & {
            bucket: string;
            clientDirectUpload?: boolean;

            /**
             * Advertise and send conditional (ETag) requests: every kind, or only the ones set. Direct
             * client uploads never are.
             */
            conditional?: boolean | Partial<ConditionalSupport>;
            metaStorage?: MetaStorage<TFile>;
            metaStorageConfig?: unknown;
            partSize?: number | string;
            retryConfig?: RetryConfig;
            /** Sign browser-form POST policies ({@link BaseStorage.getUploadPost}). */
            uploadPost?: boolean;
        },
    ) {
        super(config);

        this.bucket = config.bucket;

        const { conditional } = config;
        const enabled = (kind: keyof ConditionalSupport): boolean =>
            !config.clientDirectUpload && (conditional === true || (typeof conditional === "object" && conditional[kind] === true));

        this.conditionalSupport = {
            copy: enabled("copy"),
            create: enabled("create"),
            delete: enabled("delete"),
            read: enabled("read"),
            replace: enabled("replace"),
        };
        this.supportsUploadPost = config.uploadPost === true;

        this.partSize = typeof config.partSize === "string" ? parseBytes(config.partSize) : config.partSize || PART_SIZE;

        if (this.partSize < MIN_PART_SIZE) {
            throw new Error("Minimum allowed partSize value is 5MB");
        }

        const retryableStatusCodes = config.retryConfig?.retryableStatusCodes ?? [408, 429, 500, 502, 503, 504];
        const userShouldRetry = config.retryConfig?.shouldRetry;

        // The user's predicate decides first; `undefined` falls through to the S3 defaults.
        const retryConfig: RetryConfig = {
            backoffMultiplier: 2,
            initialDelay: 1000,
            maxDelay: 30_000,
            maxRetries: 3,
            ...config.retryConfig,
            retryableStatusCodes,
            shouldRetry: (error: unknown) => {
                const decision = userShouldRetry?.(error);

                if (decision !== undefined) {
                    return decision;
                }

                const sdkError = error as { $fault?: string; $metadata?: { httpStatusCode?: number }; retryable?: boolean; statusCode?: number };
                const statusCode = sdkError.statusCode ?? sdkError.$metadata?.httpStatusCode;

                if ((statusCode !== undefined && retryableStatusCodes.includes(statusCode)) || sdkError.$fault === "server" || sdkError.retryable === true) {
                    return true;
                }

                // Defer to the retry engine's built-in heuristics.
                return undefined;
            },
        };

        this.retry = createRetryWrapper(retryConfig);
        this.resolvedRetryConfig = retryConfig;

        const { metaStorage, metaStorageConfig } = config;

        if (metaStorage) {
            this.meta = metaStorage;
        } else {
            const metaConfig = { ...config, ...(metaStorageConfig as Record<string, unknown>), logger: this.logger } as Record<string, unknown>;
            const localMeta = "directory" in metaConfig;

            // Otherwise the subclass creates its bucket-backed meta storage once its client exists.
            // Building a LocalMetaStorage here regardless created a directory on local disk even
            // for storages that never use it (e.g. aws-light on an edge runtime).
            if (localMeta) {
                this.logger?.debug("Using local meta storage");
                this.meta = new LocalMetaStorage<TFile>(metaConfig);
            }
        }

        // Subclasses start the bucket probe (startAccessCheck) at the end of their own constructor:
        // their S3 client only exists after super() returns.
    }

    protected override getRetryConfig(): RetryConfig {
        return this.resolvedRetryConfig;
    }

    /**
     * Creates a new S3 multipart upload.
     */
    public async create(config: FileInit, options?: ConditionalOptions & OperationOptions): Promise<TFile> {
        return this.instrumentOperation("create", async () => {
            // Handle TTL option
            const processedConfig = { ...config };

            if (config.ttl) {
                const ttlMs = typeof config.ttl === "string" ? toMilliseconds(config.ttl) : config.ttl;

                if (ttlMs !== undefined) {
                    processedConfig.expiredAt = Date.now() + ttlMs;
                }
            }

            const file = new (this.getFileClass())(processedConfig);

            file.name = this.namingFunction(file);
            this.assertNotMetaKey(file.name);

            await this.validate(file);

            // A conditional upload always starts a new multipart upload: S3 evaluates the predicate
            // when the upload completes, against whatever the key holds by then.
            const conditional = hasCondition(options);
            const existing = conditional ? undefined : await this.findResumable(file.id);

            if (existing !== undefined) {
                return existing;
            }

            const metadata = mapValues({ originalName: file.originalName, ...file.metadata }, (value) => encodeURI(String(value)));

            // S3 refuses user metadata over 2 KiB (keys and values, UTF-8); say so instead of a generic create error.
            if (new TextEncoder().encode(Object.entries(metadata).flat().join("")).byteLength > MAX_USER_METADATA_SIZE) {
                return throwErrorCode(ERRORS.REQUEST_ENTITY_TOO_LARGE, "The upload's metadata exceeds the 2 KiB S3 allows");
            }

            const s3Api = this.getS3Api();
            let result;

            try {
                result = await this.runOperation(options, (signal) =>
                    s3Api.createMultipartUpload(
                        {
                            ACL: this.getAcl(),
                            Bucket: this.bucket,
                            ContentType: file.contentType,
                            Key: file.name,
                            Metadata: metadata,
                        },
                        { signal },
                    ),
                );
            } catch {
                return throwErrorCode(ERRORS.FILE_ERROR, "s3 create upload error");
            }

            const { UploadId } = result || {};

            if (!UploadId) {
                return throwErrorCode(ERRORS.FILE_ERROR, "s3 create upload error");
            }

            file.UploadId = UploadId;
            file.bytesWritten = 0;

            // The record of a conditional upload is only saved once S3 accepted the completion, so
            // a failed predicate leaves the record of the stored object as it was.
            if (conditional) {
                file.status = "created";
                // Parked only once onCreate accepted it: a parked record nothing takes locks its key.
                await this.onCreate(file);
                this.parkConditional(file);

                return file;
            }

            if (this.config.clientDirectUpload) {
                (file as TFile & { partSize?: number }).partSize ??= this.partSize;
            }

            try {
                await this.saveMeta(file);
            } catch (error: unknown) {
                // Without its record, nothing (purge included) would ever find the multipart upload again.
                await this.abortMultipartUpload(file).catch(() => undefined);

                throw error;
            }

            file.status = "created";

            await this.onCreate(file);

            if (this.config.clientDirectUpload) {
                return this.buildPresigned(file);
            }

            return file;
        });
    }

    /**
     * Writes data to an S3 multipart upload.
     */
    public async write(part: FilePart | FileQuery | TFile, options?: ConditionalOptions & OperationOptions): Promise<TFile> {
        // Taken before locking: a lock that can't be acquired must not strand the parked record.
        const conditional = this.takeConditional(part.id, options);
        // Read the metadata under the lock: one read before it could be stale by the time a
        // concurrent write to the same upload released it.
        const write = async (): Promise<TFile> =>
            this.instrumentOperation("write", async () => this.withLock(part.id, async () => this.writeLocked(part, options, conditional)));

        if (!conditional) {
            return write();
        }

        try {
            const written = await write();

            if (written.status !== "completed") {
                return throwErrorCode(ERRORS.FILE_CONFLICT, "A conditional upload has to be written in one request");
            }

            return written;
        } catch (error: unknown) {
            // Nothing of a failed conditional upload may linger as an unfinished multipart upload.
            await this.abortMultipartUpload(conditional).catch(() => undefined);

            throw error;
        }
    }

    /** {@link S3BaseStorage.write} under the upload's lock; `conditional` is a parked conditional upload. */
    private async writeLocked(
        part: FilePart | FileQuery | TFile,
        options: (ConditionalOptions & OperationOptions) | undefined,
        conditional?: TFile,
    ): Promise<TFile> {
        let file: TFile;

        if (conditional) {
            file = conditional;
        } else if ("contentType" in part && "metadata" in part && !("body" in part) && !("start" in part)) {
            file = part;
        } else {
            file = await this.getMeta(part.id);

            await this.checkIfExpired(file);
        }

        if (file.status === "completed") {
            return file;
        }

        if (typeof part.size === "number" && part.size > 0) {
            updateSize(file, part.size);
        }

        if (!partMatch(part, file)) {
            return throwErrorCode(ERRORS.FILE_CONFLICT);
        }

        if (this.config.clientDirectUpload) {
            return this.buildPresigned(file);
        }

        file.Parts ??= await this.getParts(file);
        file.bytesWritten = file.Parts.map((item) => item.Size || 0).reduce((p, c) => p + c, 0);

        if (hasContent(part)) {
            if (this.isUnsupportedChecksum(part.checksumAlgorithm)) {
                return throwErrorCode(ERRORS.UNSUPPORTED_CHECKSUM_ALGORITHM);
            }

            // Parts are appended strictly in order (PartNumber = Parts.length + 1). Persist the
            // offset S3 reports before rejecting a misplaced chunk, so a stale stored offset
            // heals and the client's next HEAD sees the real value.
            try {
                this.assertContiguousWrite(part, file);
            } catch (error: unknown) {
                await this.saveMeta(withoutParts(file));

                throw error;
            }

            assertNextPartSize(part, file);

            // Detect file type from stream if contentType is not set or is default
            if (file.Parts.length === 0 && (!file.contentType || file.contentType === "application/octet-stream")) {
                try {
                    const readable = part.body instanceof Readable ? part.body : Readable.fromWeb(part.body);

                    const { fileType, stream: detectedStream } = await detectFileTypeFromStream(readable);

                    if (fileType?.mime) {
                        file.contentType = fileType.mime;
                    }

                    part.body = detectedStream;
                } catch {
                    // If file type detection fails, continue with original stream
                }
            }

            if (file.Parts.length >= this.MAX_PARTS) {
                throw new Error(`Exceeded ${this.MAX_PARTS} as part of the upload to ${this.bucket}.`);
            }

            const partNumber = file.Parts.length + 1;
            const s3Api = this.getS3Api();

            const uploadId = file.UploadId;

            if (!uploadId) {
                throw new Error("UploadId is required");
            }

            const partBody = part.body as Readable | ReadableStream | Uint8Array;
            // A Readable/ReadableStream is consumed on first send and
            // cannot be replayed; only an in-memory buffer is safe to
            // retry. Forces maxRetries=0 for stream bodies.
            const replayable = partBody instanceof Uint8Array;
            // A body that errors or ends early (the client went away) must fail the part request:
            // the SDK's HTTP handler doesn't, and a server that waits for the announced length
            // (SeaweedFS, some S3 gateways) then holds the request, and the upload's lock, forever.
            const bodyGone = new AbortController();

            if (partBody instanceof Readable) {
                const abandon = (error?: Error): void => {
                    if (!partBody.readableEnded) {
                        bodyGone.abort(error ?? new Error("The upload body ended before its Content-Length"));
                    }
                };

                partBody.once("error", abandon);
                partBody.once("close", () => {
                    abandon();
                });
            }

            let ETag: string;

            try {
                ({ ETag } = await this.runOperation(
                    options,
                    (signal) =>
                        s3Api.uploadPart(
                            {
                                Body: partBody,
                                Bucket: this.bucket,
                                ContentLength: part.contentLength || 0,
                                Key: file.name,
                                PartNumber: partNumber,
                                UploadId: uploadId,
                                ...(part.checksumAlgorithm === "md5" && part.checksum ? { ContentMD5: part.checksum } : {}),
                            },
                            { signal: signal ? AbortSignal.any([signal, bodyGone.signal]) : bodyGone.signal },
                        ),
                    { replayable },
                ));
            } catch (error: unknown) {
                if (isBadDigest(error)) {
                    return throwErrorCode(ERRORS.CHECKSUM_MISMATCH);
                }

                // Report the body's failure, not the abort it caused.
                if (bodyGone.signal.aborted) {
                    throw bodyGone.signal.reason;
                }

                throw error;
            }

            const uploadPart: Part = { ETag, PartNumber: partNumber, Size: part.contentLength };

            file.Parts = [...file.Parts, uploadPart];
            file.bytesWritten += part.contentLength || 0;
        }

        this.cache.set(file.id, file);

        file.status = getFileStatus(file);

        if (file.status === "completed") {
            await this.internalOnComplete(file, conditional ? options : undefined);
        } else if (hasContent(part) && !conditional) {
            // Persist the offset after every partial write: HEAD reports it and the next PATCH is checked against it.
            await this.saveMeta(withoutParts(file));
        }

        return file;
    }

    /**
     * Deletes an upload and its metadata: aborts an unfinished multipart upload, or deletes the
     * object of a finished one. An object without metadata (completed by an older version, which
     * dropped it) is deleted too.
     */
    public async delete({ id }: FileQuery, options?: ConditionalOptions & OperationOptions): Promise<TFile> {
        return this.instrumentOperation("delete", async () => {
            const { file, tracked } = await this.findUpload(id, options);
            const ifMatch = options?.ifMatch;

            // Remove the data before the metadata, so a failure leaves a record to retry with
            // instead of an unreachable multipart upload that keeps incurring storage charges.
            if (file.status === "completed") {
                const s3Api = this.getS3Api();

                await this.runOperation(options, (signal) =>
                    s3Api.deleteObject({ Bucket: this.bucket, Key: file.name, ...(ifMatch !== undefined && { IfMatch: quoteETag(ifMatch) }) }, { signal }),
                ).catch(rethrowConditionalFailure(ifMatch !== undefined));
            } else if (ifMatch === undefined) {
                await this.abortMultipartUpload(file, options);
            } else {
                return throwErrorCode(ERRORS.PRECONDITION_FAILED, "The upload has no stored object to match");
            }

            if (tracked) {
                await this.deleteMeta(file.id);
            }

            const deletedFile = { ...file, status: "deleted" as const };

            await this.onDelete(deletedFile);

            return deletedFile;
        });
    }

    /**
     * Copies an upload's object to `destination`, a key in the same bucket. The copy is an object
     * without upload metadata.
     */
    public async copy(name: string, destination: string, options?: CopyConditionalOptions & OperationOptions & { storageClass?: string }): Promise<TFile> {
        return this.instrumentOperation("copy", async () => {
            S3BaseStorage.assertSafeId(destination);

            const { file } = await this.findUpload(name, options);

            return this.copyObject(file, destination, options);
        });
    }

    /**
     * Copies the staged object over the upload's server-side: CopyObject replaces it in one step,
     * without the bytes passing through this process. {@link BaseStorage.replaceUpload} then
     * deletes the staged object and its record.
     */
    protected override async commitReplacement(id: string, config: FileInit, staged: TFile): Promise<TFile> {
        const old = await this.findMeta(id);
        const name = this.nameOf({ ...config, id });

        // An unfinished upload (a multipart upload to abort), or one stored under another name, has
        // no object to copy over.
        if (old !== undefined && (old.status !== "completed" || old.name !== name)) {
            await this.delete({ id });
        }

        await this.copyObject(staged, name);

        const { partsUrls: _partsUrls, uri: _uri, ...record } = staged;

        return this.saveMeta({ ...record, ETag: await this.storedETag(name), id, name } as TFile);
    }

    /**
     * Moves an upload's object to `destination`, a key in the same bucket, and drops the source
     * object and its metadata.
     */
    public async move(name: string, destination: string, options?: OperationOptions): Promise<TFile> {
        return this.instrumentOperation("move", async () => {
            S3BaseStorage.assertSafeId(destination);

            const { file, tracked } = await this.findUpload(name, options);
            const moved = await this.copyObject(file, destination, options);
            const s3Api = this.getS3Api();

            await this.runOperation(options, (signal) => s3Api.deleteObject({ Bucket: this.bucket, Key: file.name }, { signal }));

            if (tracked) {
                await this.deleteMeta(file.id);
            }

            return moved;
        });
    }

    /**
     * The uploads {@link BaseStorage.purge} checks: every object in the bucket (purge skips the ones
     * without upload metadata), and this storage's own unfinished multipart uploads, which no object
     * listing shows. Another client's multipart upload in a shared bucket is not ours to abort;
     * untracked leftovers are for an S3 lifecycle rule (AbortIncompleteMultipartUpload).
     */
    protected override async listUploads(): Promise<TFile[]> {
        // Finished uploads: the records of a meta store that enumerates them (local, memory), which
        // also finds those stored under a custom `filename`. Otherwise the objects, whose metadata is
        // looked up by key: the upload id unless a custom `filename` is set.
        const records = await this.meta.list();
        const uploads = records === undefined ? await this.list(Number.POSITIVE_INFINITY) : records.filter(({ status }) => status === "completed");
        const s3Api = this.getS3Api();
        let marker: { KeyMarker?: string; UploadIdMarker?: string } | undefined = {};

        while (marker) {
            const previous: { KeyMarker?: string; UploadIdMarker?: string } = marker;
            const page = await this.runOperation(undefined, (signal) => s3Api.listMultipartUploads({ Bucket: this.bucket, ...previous }, { signal }));

            for (const { Key, UploadId } of page.Uploads ?? []) {
                const file = Key === undefined ? undefined : await this.findMeta(Key);

                if (UploadId !== undefined && file?.UploadId === UploadId) {
                    uploads.push(file);
                }
            }

            // A truncated page without new markers would loop forever; stop instead.
            marker =
                page.IsTruncated && (page.NextKeyMarker !== previous.KeyMarker || page.NextUploadIdMarker !== previous.UploadIdMarker)
                    ? { KeyMarker: page.NextKeyMarker, UploadIdMarker: page.NextUploadIdMarker }
                    : undefined;
        }

        return uploads;
    }

    /**
     * Lists files in the bucket.
     */
    public override async list(limit = 1000, options?: OperationOptions): Promise<TFile[]> {
        return this.instrumentOperation(
            "list",

            async () => {
                const s3Api = this.getS3Api();
                const pageSize = Math.min(limit, 1000);
                let parameters: { Bucket: string; ContinuationToken?: string; MaxKeys?: number } = {
                    Bucket: this.bucket,
                    MaxKeys: pageSize,
                };
                const items: TFile[] = [];

                let truncated = true;

                while (truncated && items.length < limit) {
                    try {
                        const response = await this.runOperation(options, (signal) => s3Api.listObjectsV2(parameters, { signal }));

                        for (const { Key, LastModified } of response?.Contents || []) {
                            if (items.length >= limit) {
                                break;
                            }

                            if (Key === undefined || this.isMetaKey(Key)) {
                                continue;
                            }

                            // Skip the per-object HEAD: it turned the listing into
                            // an N+1 call just to surface lazy expiry. Callers that
                            // want expiry-cleanup can run the purge loop separately.
                            items.push({
                                id: Key,
                                ...(LastModified && { createdAt: LastModified }),
                            } as TFile);
                        }

                        truncated = response.IsTruncated || false;

                        if (truncated && response.NextContinuationToken && items.length < limit) {
                            parameters = {
                                ...parameters,
                                ContinuationToken: response.NextContinuationToken,
                                MaxKeys: Math.min(pageSize, limit - items.length),
                            };
                        }
                    } catch (error) {
                        const httpError = this.normalizeError(error instanceof Error ? error : new Error(String(error)));

                        // Sequential error handling is intentional

                        await this.onError(httpError);
                        throw error;
                    }
                }

                return items;
            },
            { limit },
        );
    }

    /**
     * Directory-style listing via S3's native `Delimiter`/`Prefix` — the provider returns the direct
     * child objects plus the `CommonPrefixes` ("subdirectories") one delimiter level below `prefix`,
     * so the whole subtree never has to be fetched. Pages until exhausted or `limit` direct files
     * have been collected; common prefixes are accumulated (deduped) across pages.
     */
    public override async listDirectory(
        options?: OperationOptions & { delimiter: string; limit?: number; prefix?: string },
    ): Promise<{ files: TFile[]; prefixes: string[] }> {
        return this.instrumentOperation(
            "listDirectory",
            async () => {
                const s3Api = this.getS3Api();
                const limit = options?.limit ?? 1000;
                const pageSize = Math.min(limit, 1000);

                let parameters: { Bucket: string; ContinuationToken?: string; Delimiter?: string; MaxKeys?: number; Prefix?: string } = {
                    Bucket: this.bucket,
                    Delimiter: options?.delimiter,
                    MaxKeys: pageSize,
                    ...(options?.prefix !== undefined && { Prefix: options.prefix }),
                };

                const files: TFile[] = [];
                const prefixes = new Set<string>();

                let truncated = true;

                while (truncated && files.length < limit) {
                    try {
                        const response = await this.runOperation(options, (signal) => s3Api.listObjectsV2(parameters, { signal }));

                        for (const { Prefix } of response?.CommonPrefixes || []) {
                            if (Prefix !== undefined) {
                                prefixes.add(Prefix);
                            }
                        }

                        for (const { Key, LastModified } of response?.Contents || []) {
                            if (files.length >= limit) {
                                break;
                            }

                            if (Key === undefined || this.isMetaKey(Key)) {
                                continue;
                            }

                            files.push({ id: Key, ...(LastModified && { createdAt: LastModified }) } as TFile);
                        }

                        truncated = response.IsTruncated || false;

                        if (truncated && response.NextContinuationToken && files.length < limit) {
                            parameters = {
                                ...parameters,
                                ContinuationToken: response.NextContinuationToken,
                                MaxKeys: Math.min(pageSize, limit - files.length),
                            };
                        }
                    } catch (error) {
                        const httpError = this.normalizeError(error instanceof Error ? error : new Error(String(error)));

                        await this.onError(httpError);

                        throw error;
                    }
                }

                return { files, prefixes: [...prefixes] };
            },
            { limit: options?.limit ?? 1000 },
        );
    }

    /**
     * Whether an upload's object exists: the one its metadata names, or, for an ID without
     * metadata, the object stored under it. An unfinished upload has no object yet.
     */
    public override async exists({ id }: FileQuery, options?: OperationOptions): Promise<boolean> {
        return this.instrumentOperation("exists", async () => (await this.findStoredObject(await this.storedName(id), options)) !== undefined);
    }

    /**
     * Gets an uploaded file by ID.
     */
    public async get({ id }: FileQuery, options?: ConditionalOptions & OperationOptions & { range?: { end?: number; start: number } }): Promise<FileReturn> {
        return this.instrumentOperation("get", async () => {
            const s3Api = this.getS3Api();
            const key = await this.readableName(id);
            const rangeHeader = buildRangeHeader(options?.range);
            const ifMatch = options?.ifMatch;
            const { Body, ContentLength, ContentType, ETag, LastModified, Metadata } = await this.runOperation(options, (signal) =>
                s3Api.getObject(
                    {
                        Bucket: this.bucket,
                        Key: key,
                        ...(ifMatch !== undefined && { IfMatch: quoteETag(ifMatch) }),
                        ...(rangeHeader !== undefined && { Range: rangeHeader }),
                    },
                    { signal },
                ),
            ).catch(rethrowConditionalFailure(false));

            const chunks: Uint8Array[] = [];

            if (Body) {
                // Handle both ReadableStream and Readable
                if (Body instanceof Readable) {
                    // Node.js Readable stream
                    for await (const chunk of Body) {
                        chunks.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
                    }
                } else {
                    // Web ReadableStream
                    const reader = (Body as ReadableStream<Uint8Array>).getReader();

                    try {
                        while (true) {
                            const { done, value } = await reader.read();

                            if (done) {
                                break;
                            }

                            chunks.push(value);
                        }
                    } finally {
                        reader.releaseLock();
                    }
                }
            }

            const { originalName, ...meta } = Metadata || {};

            return {
                content: Buffer.concat(chunks),
                contentType: ContentType as string,
                ETag,
                id,
                metadata: meta,
                modifiedAt: LastModified,
                name: key,
                originalName: originalName || key,
                size: Number(ContentLength),
            };
        });
    }

    /**
     * The status of an error from an S3 client that reports it in `$metadata` (the AWS SDK, and
     * `@platformatic/fast-s3`). Other errors fall to the base; aws-light maps its own.
     */
    public override normalizeError(error: Error): HttpError {
        const { $metadata, Code } = error as Error & { $metadata?: { httpStatusCode?: number }; Code?: string };

        if ($metadata) {
            return {
                code: Code || error.name,
                message: error.message,
                name: error.name,
                statusCode: $metadata.httpStatusCode || 500,
            };
        }

        return super.normalizeError(error);
    }

    /**
     * With `clientDirectUpload` an update answers with fresh presigned part URLs.
     */
    public override async update({ id }: FileQuery, metadata: Partial<TFile>): Promise<TFile> {
        if (this.config.clientDirectUpload) {
            const file = await this.getMeta(id);

            return this.buildPresigned({ ...file, ...metadata });
        }

        return super.update({ id }, metadata);
    }

    /**
     * Gets a file's stream, or the byte `range` of it. The body is returned as it arrives, so the
     * consumer's pace sets the pace of the read: a proxy that subscribed inside `read()` re-added
     * its listeners on every pull and pushed each chunk once per listener.
     */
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

            return {
                headers: {
                    "Content-Length": ContentLength?.toString() ?? "0",
                    "Content-Type": ContentType as string,
                    ...(ETag && { ETag }),
                    ...(LastModified && { "Last-Modified": toHttpDate(LastModified) }),
                },
                size: Number(ContentLength),
                stream: Body instanceof ReadableStream ? Readable.fromWeb(Body as unknown as NodeReadableStream<Uint8Array>) : (Body as Readable),
            };
        });
    }

    /**
     * Builds presigned URLs for client uploads.
     */
    protected async buildPresigned(file: TFile): Promise<TFile> {
        const fileWithParts = file as TFile & { bytesWritten?: number; Parts?: Part[]; partsUrls?: string[]; uri?: string };

        if (!fileWithParts.Parts?.length) {
            fileWithParts.Parts = await this.getParts(file);
        }

        // Calculate bytesWritten as sum of actual part sizes (same as write method)
        fileWithParts.bytesWritten = fileWithParts.Parts.map((item) => item.Size || 0).reduce((p, c) => p + c, 0);
        file.status = getFileStatus(fileWithParts);

        if (!fileWithParts.partsUrls?.length) {
            fileWithParts.partsUrls = await this.getPartsPresignedUrls(file);
        }

        if (file.status === "completed") {
            await this.internalOnComplete(file);
        }

        return file;
    }

    /**
     * Gets presigned URLs for all parts.
     */
    protected async getPartsPresignedUrls(file: TFile): Promise<string[]> {
        (file as TFile & { partSize?: number }).partSize ??= this.partSize;

        const uploadId = file.UploadId;

        if (!uploadId) {
            throw new Error("UploadId is required for getting presigned URLs");
        }

        const partsNumber = Math.trunc((file.size as number) / this.partSize) + 1;
        const promises = [];
        const expiresIn = Math.trunc(toSeconds(this.config.expiration?.maxAge || "6hrs"));
        const s3Api = this.getS3Api();

        for (let index = 0; index < partsNumber; index++) {
            promises.push(
                s3Api.getPresignedUrl({
                    Bucket: this.bucket,
                    expiresIn,
                    Key: file.name,
                    PartNumber: index + 1,
                    UploadId: uploadId,
                }),
            );
        }

        return Promise.all(promises);
    }

    /**
     * Gets parts for a multipart upload.
     */
    protected async getParts(file: TFile): Promise<Part[]> {
        const s3Api = this.getS3Api();
        const uploadId = file.UploadId;

        if (!uploadId) {
            throw new Error("UploadId is required");
        }

        // ListParts answers at most 1,000 parts per call; page through the rest (#916).
        const parts: Part[] = [];
        let partNumberMarker: string | undefined;

        do {
            const marker = partNumberMarker;

            const {
                IsTruncated,
                NextPartNumberMarker,
                Parts = [],
            } = await this.runOperation(undefined, (signal) =>
                s3Api.listParts(
                    {
                        Bucket: this.bucket,
                        Key: file.name,
                        PartNumberMarker: marker,
                        UploadId: uploadId,
                    },
                    { signal },
                ),
            );

            parts.push(...Parts);

            // A truncated page without a usable marker would loop forever; stop instead.
            partNumberMarker = IsTruncated && NextPartNumberMarker && NextPartNumberMarker !== marker ? NextPartNumberMarker : undefined;
        } while (partNumberMarker !== undefined);

        return parts;
    }

    /**
     * Completes a multipart upload.
     */
    protected async completeMultipartUpload(file: TFile, condition?: ConditionalOptions): Promise<{ ETag?: string; Location: string }> {
        const s3Api = this.getS3Api();
        const uploadId = file.UploadId;

        if (!uploadId) {
            throw new Error("UploadId is required");
        }

        const parts =
            file.Parts?.map(({ ETag, PartNumber }) => {
                if (!ETag || !PartNumber) {
                    throw new Error("ETag and PartNumber are required");
                }

                return { ETag, PartNumber };
            }) || [];

        // S3 refuses to complete an upload without parts (an empty file that got no body): it gets one
        // empty part, which S3 takes as the last part has no minimum size.
        if (parts.length === 0) {
            const { ETag } = await this.runOperation(
                undefined,
                (signal) =>
                    s3Api.uploadPart(
                        { Body: new Uint8Array(0), Bucket: this.bucket, ContentLength: 0, Key: file.name, PartNumber: 1, UploadId: uploadId },
                        { signal },
                    ),
                { replayable: true },
            );

            parts.push({ ETag, PartNumber: 1 });
        }

        return this.runOperation(undefined, (signal) =>
            s3Api.completeMultipartUpload(
                {
                    Bucket: this.bucket,
                    ...(condition?.ifMatch !== undefined && { IfMatch: quoteETag(condition.ifMatch) }),
                    ...(condition?.ifNoneMatch !== undefined && { IfNoneMatch: condition.ifNoneMatch }),
                    Key: file.name,
                    Parts: parts,
                    UploadId: uploadId,
                },
                { signal },
            ),
        ).catch(rethrowConditionalFailure(condition?.ifMatch !== undefined));
    }

    /**
     * Aborts a multipart upload.
     */
    protected async abortMultipartUpload(file: TFile, options?: OperationOptions): Promise<void> {
        const s3Api = this.getS3Api();
        const uploadId = file.UploadId;

        if (!uploadId) {
            return;
        }

        try {
            await this.runOperation(options, (signal) =>
                s3Api.abortMultipartUpload(
                    {
                        Bucket: this.bucket,
                        Key: file.name,
                        UploadId: uploadId,
                    },
                    { signal },
                ),
            );
        } catch (error) {
            // NoSuchUpload: already aborted or completed. Any other failure must keep the metadata.
            if (!isNotFound(error)) {
                throw error;
            }
        }
    }

    /** Every lookup of an object without upload metadata (exists, delete, copy, move) comes through here. */
    protected override async statObject(id: string, options?: OperationOptions): Promise<StoredObject | undefined> {
        this.assertNotMetaKey(id);

        const s3Api = this.getS3Api();

        try {
            const head = await this.runOperation(options, (signal) => s3Api.headObject({ Bucket: this.bucket, Key: id }, { signal }));

            return { contentType: head.ContentType, etag: head.ETag, size: head.ContentLength ?? 0 };
        } catch (error) {
            if (isNotFound(error)) {
                return undefined;
            }

            throw error;
        }
    }

    /** Also refuses a name {@link S3BaseStorage.create} would refuse, so a replacement fails before it is staged. */
    public override async validateInit(config: FileInit): Promise<void> {
        this.assertNotMetaKey(this.nameOf(config));

        await super.validateInit(config);
    }

    /** The key get and getStream read: never a metadata record, which an id without metadata would name. */
    protected override async readableName(id: string): Promise<string> {
        const name = await super.readableName(id);

        this.assertNotMetaKey(name);

        return name;
    }

    /** Asks S3 for the object's ETag: the record's may predate a write by another client. */
    protected override async currentETag(file: TFile, options?: OperationOptions): Promise<string | undefined> {
        return this.storedETag(file.name, options);
    }

    /**
     * Whether a bucket key is a metadata record: they live next to the objects when the meta
     * storage uses this bucket, and must not be listed or purged as uploads of their own. With the
     * metadata stored elsewhere, a key ending in the suffix is an ordinary object.
     */
    protected isMetaKey(key: string): boolean {
        const { prefix, suffix } = this.meta;

        return (
            "bucket" in this.meta &&
            this.meta.bucket === this.bucket &&
            this.metaSharesBackend() &&
            (prefix !== "" || suffix !== "") &&
            key.startsWith(prefix) &&
            key.endsWith(suffix)
        );
    }

    /**
     * Whether a bucket of the meta storage's name is the storage's own bucket. A provider whose meta
     * storage can talk to another service or account overrides it: the same bucket name there is
     * another bucket, so its keys are ordinary objects.
     */
    // eslint-disable-next-line class-methods-use-this
    protected metaSharesBackend(): boolean {
        return true;
    }

    /**
     * Refuses an object key that names a metadata record in this bucket: an upload stored there
     * would overwrite the record, and a read, copy or delete of it would expose or drop the record.
     * @throws {UploadError} INVALID_FILE_NAME
     */
    protected assertNotMetaKey(key: string): void {
        if (this.isMetaKey(key)) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `"${key}" is reserved for upload metadata`);
        }
    }

    /**
     * The upload's metadata, or for an ID without any, the object stored under it. `tracked` tells
     * whether there is metadata to delete with the upload.
     */
    protected async findUpload(id: string, options?: OperationOptions): Promise<{ file: TFile; tracked: boolean }> {
        S3BaseStorage.assertSafeId(id);

        const meta = await this.findMeta(id);

        if (meta) {
            return { file: meta, tracked: true };
        }

        const file = await this.findStoredObject(id, options);

        return file === undefined ? throwErrorCode(ERRORS.FILE_NOT_FOUND) : { file, tracked: false };
    }

    /**
     * Copies `file`'s object to `destination` in the same bucket.
     */
    protected async copyObject(
        file: TFile,
        destination: string,
        options?: CopyConditionalOptions & OperationOptions & { storageClass?: string },
    ): Promise<TFile> {
        this.assertNotMetaKey(destination);

        const s3Api = this.getS3Api();
        const { ifMatch, ifNoneMatch, sourceIfMatch } = options ?? {};
        const copy = {
            // S3 doesn't copy the source's ACL: apply the configured one, as `create` does.
            ...(this.getAcl() !== undefined && { ACL: this.getAcl() }),
            Bucket: this.bucket,
            // The source is "bucket/key" with the key URL-encoded.
            CopySource: `${this.bucket}/${file.name
                .split("/")
                .map((segment) => encodeURIComponent(segment))
                .join("/")}`,
            // Always the same bucket: a leading "/" in `destination` once re-targeted another one.
            Key: destination,
            ...(sourceIfMatch !== undefined && { CopySourceIfMatch: quoteETag(sourceIfMatch) }),
            ...(ifMatch !== undefined && { IfMatch: quoteETag(ifMatch) }),
            ...(ifNoneMatch !== undefined && { IfNoneMatch: ifNoneMatch }),
            ...(options?.storageClass && { StorageClass: options.storageClass }),
        };

        await (
            typeof file.size === "number" && file.size > MAX_COPY_OBJECT_SIZE
                ? this.copyObjectInParts(file.name, file.size, copy, options)
                : this.runOperation(options, (signal) => s3Api.copyObject(copy, { signal }))
        ).catch(rethrowConditionalFailure(ifMatch !== undefined));

        return { ...file, id: destination, name: destination };
    }

    /**
     * CopyObject refuses sources over 5 GiB: copy those part by part (UploadPartCopy) into a
     * multipart upload, which takes over the source's type and metadata as CopyObject does.
     */
    private async copyObjectInParts(name: string, size: number, copy: Parameters<S3ApiOperations["copyObject"]>[0], options?: OperationOptions): Promise<void> {
        const s3Api = this.getS3Api();
        const { ACL, Bucket, CopySource, CopySourceIfMatch, IfMatch, IfNoneMatch, Key, StorageClass } = copy;
        const source = await this.runOperation(options, (signal) => s3Api.headObject({ Bucket, Key: name }, { signal }));
        const { UploadId } = await this.runOperation(options, (signal) =>
            s3Api.createMultipartUpload({ ACL, Bucket, ContentType: source.ContentType, Key, Metadata: source.Metadata, StorageClass }, { signal }),
        );
        const upload = { Bucket, Key, UploadId };
        const partSize = Math.max(this.partSize, Math.ceil(size / this.MAX_PARTS));
        const parts: { ETag: string; PartNumber: number }[] = [];

        try {
            // ponytail: sequential parts; copy several at once if large copies are too slow.
            for (let start = 0; start < size; start += partSize) {
                const PartNumber = parts.length + 1;
                const CopySourceRange = `bytes=${String(start)}-${String(Math.min(start + partSize, size) - 1)}`;
                const { ETag } = await this.runOperation(options, (signal) =>
                    s3Api.uploadPartCopy({ ...upload, CopySource, CopySourceIfMatch, CopySourceRange, PartNumber }, { signal }),
                );

                parts.push({ ETag, PartNumber });
            }

            await this.runOperation(options, (signal) => s3Api.completeMultipartUpload({ ...upload, IfMatch, IfNoneMatch, Parts: parts }, { signal }));
        } catch (error: unknown) {
            await this.runOperation(undefined, (signal) => s3Api.abortMultipartUpload(upload, { signal })).catch(() => undefined);

            throw error;
        }
    }

    /**
     * Completes the multipart upload and keeps the finished upload's metadata, as the other
     * storages do. A failed completion leaves the metadata of the unfinished upload in place, so it
     * can be retried or aborted.
     */
    protected internalOnComplete = async (file: TFile, condition?: ConditionalOptions): Promise<[{ ETag?: string; Location: string }, TFile]> => {
        const completed = await this.completeMultipartUpload(file, condition);

        delete file.Parts;
        file.uri = completed.Location;
        file.ETag = completed.ETag;

        // Presigned part URLs are only useful while uploading and would bloat the record.
        const { partsUrls: _partsUrls, ...record } = file;

        setMetaVersion(record, getMetaVersion(file));
        await this.saveMeta(record as TFile);

        return [completed, file];
    };
}
