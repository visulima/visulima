import { randomUUID } from "node:crypto";

import type { GaxiosOptions, GaxiosResponse, RetryConfig } from "gaxios";
import { request } from "gaxios";
import { GoogleAuth } from "google-auth-library";

import package_ from "../../../package.json";
import { detectFileTypeFromStream } from "../../utils/detect-file-type";
// @ts-expect-error - UploadError is used for type checking in error handling
import type { UploadError } from "../../utils/errors";
import { ERRORS, throwErrorCode } from "../../utils/errors";
import toMilliseconds from "../../utils/primitives/to-milliseconds";
import type { HttpError } from "../../utils/types";
import LocalMetaStorage from "../local/local-meta-storage";
import type MetaStorage from "../meta-storage";
import { BaseStorage } from "../storage";
import type { OperationOptions, StoredObject } from "../types";
import type { FileInit, FilePart, FileQuery, FileReturn } from "../utils/file";
import { getFileStatus, hasContent, partMatch } from "../utils/file";
import FetchError from "./fetch-error";
import GCSConfig from "./gcs-config";
import GCSFile from "./gcs-file";
import GCSMetaStorage from "./gcs-meta-storage";
import type { ClientError, GCStorageOptions } from "./types";
import { buildContentRange, getRangeEnd, retryOptions as baseRetryOptions } from "./utils";

const validateStatus = (code: number): boolean => (code >= 200 && code < 300) || code === 308 || code === 499;

/** Whether a gaxios error is GCS answering 404. */
const isNotFound = (error: unknown): boolean =>
    ((error as { status?: number }).status ?? (error as { response?: { status?: number } }).response?.status) === 404;

/**
 * Google cloud storage based backend.
 * @example
 * ```ts
 *  const storage = new GCStorage({
 *    bucket: <YOUR_BUCKET>,
 *    keyFile: <PATH_TO_KEY_FILE>,
 *    metaStorage: new MetaStorage(),
 *    clientDirectUpload: true,
 *    maxUploadSize: '15GB',
 *    allowMIME: ['video/*', 'image/*'],
 *    filename: file => file.originalName
 *  });
 * ```
 * @remarks
 * ## Supported Operations
 * - ✅ create, write, delete, get, list, listDirectory (native delimiter), update, copy, move
 * - ✅ Deferred upload length (TUS creation-defer-length): the session learns the total from the last chunk
 * - ✅ clientDirectUpload: `create()` returns the resumable session URI as `GCSUploadURI`
 * - ✅ Batch operations: deleteBatch, copyBatch, moveBatch (inherited from BaseStorage)
 * - ✅ exists: Implemented (checks metadata and GCS object)
 * - ❌ getStream: Not implemented natively (falls back to get())
 * - ❌ getReadUrl / getUploadUrl: Not implemented
 */
class GCStorage extends BaseStorage<GCSFile> {
    public static override readonly name: string = "gcs";

    public override readonly storageKind: string = "gcs";

    /** Parts are appended in order (see assertContiguousWrite). */
    public override readonly sequentialWrites: boolean = true;

    /** A part's length goes into the provider request before its bytes, so it must be known. */
    public override readonly requiresContentLength: boolean = true;

    /**
     * GCS resumable uploads only verify whole-object hashes on finalize, never a single chunk,
     * so no per-write checksum algorithm can be honoured.
     */
    public override checksumTypes: string[] = [];

    public override readonly supportsDelimiter: boolean = true;

    public override get raw(): GoogleAuth {
        return this.authClient;
    }

    protected meta: MetaStorage;

    private readonly bucket: string;

    private authClient: GoogleAuth;

    private readonly storageAPI: string;

    private readonly storageBaseURI: string;

    private readonly uploadBaseURI: string;

    private readonly isCustomEndpoint: boolean = false;

    private readonly retryOptions: RetryConfig = {};

    private readonly useAuthWithCustomEndpoint: boolean;

    private readonly userProject: string | undefined;

    public constructor(config: GCStorageOptions) {
        super(config);

        const bucketName = config.bucket || process.env.GCS_BUCKET;

        if (!bucketName) {
            throw new Error("GCS bucket is not defined");
        }

        if (!config.projectId) {
            throw new Error("Sorry, we cannot connect to Cloud Services without a project ID.");
        }

        this.bucket = bucketName;
        this.storageAPI = String(config.storageAPI || GCSConfig.storageAPI);
        this.storageBaseURI = `${this.storageAPI}/${this.bucket}/o`;
        this.uploadBaseURI = `${config.uploadAPI || GCSConfig.uploadAPI}/${this.bucket}/o`;
        this.isCustomEndpoint = new URL(this.storageBaseURI).hostname !== "storage.googleapis.com";

        const { retryOptions, useAuthWithCustomEndpoint, userProject } = config;

        this.userProject = userProject;
        this.useAuthWithCustomEndpoint = useAuthWithCustomEndpoint || false;
        this.retryOptions = {
            ...baseRetryOptions,
            ...retryOptions,
        };

        config.scopes ||= GCSConfig.authScopes;

        this.authClient = new GoogleAuth(config);

        const { bucket, metaStorage, metaStorageConfig, projectId } = config;

        if (metaStorage) {
            this.meta = metaStorage;
        } else {
            let metaConfig = { ...config, ...metaStorageConfig, logger: this.logger };

            const localMeta = "directory" in metaConfig;

            if (localMeta) {
                this.logger?.debug("Using local meta storage");

                this.meta = new LocalMetaStorage(metaConfig);
            } else {
                if (bucket === metaConfig.bucket && projectId === metaConfig.projectId) {
                    metaConfig = { ...metaConfig, authClient: this.authClient };
                }

                this.meta = new GCSMetaStorage(metaConfig);
            }
        }

        this.startAccessCheck(async () => this.accessCheck());
    }

    public override normalizeError(error: ClientError): HttpError {
        // Check if it's a client error with config
        if (error.config) {
            const statusCode = +error.code || 500;

            return {
                code: `GCS${statusCode}`,
                message: error.message,
                name: error.name,
                retryable: statusCode >= 499,
                statusCode,
            };
        }

        // For non-client errors, return generic upload error
        return {
            code: "GenericUploadError",
            message: `[${this.constructor.name}] ${error.message}`,
            name: error.name,
            statusCode: 500,
        };
    }

    public async create(config: FileInit, options?: OperationOptions): Promise<GCSFile> {
        return this.instrumentOperation("create", async () => {
            // Handle TTL option
            const processedConfig = { ...config };

            if (config.ttl) {
                const ttlMs = typeof config.ttl === "string" ? toMilliseconds(config.ttl) : config.ttl;

                if (ttlMs !== undefined) {
                    processedConfig.expiredAt = Date.now() + ttlMs;
                }
            }

            const file = new GCSFile(processedConfig);

            file.name = this.namingFunction(file);

            await this.validate(file);

            const existing = await this.findResumable(file.id);

            if (existing) {
                // Errors from the resumed session propagate: swallowing them would open a second session for the same upload.
                existing.bytesWritten = await this.internalWrite(existing, options);

                return existing;
            }

            const headers: Record<string, string> = {
                "Content-Type": "application/json; charset=utf-8",
                "X-Goog-Upload-Command": "start",
                "X-Goog-Upload-Protocol": "resumable",
                "X-Upload-Content-Type": file.contentType,
                // A deferred length (TUS creation-defer-length) is left open: the session takes the
                // total from the Content-Range of the last chunk ("bytes x-y/total").
                ...(file.size === undefined ? {} : { "X-Upload-Content-Length": String(file.size) }),
            };

            const requestOptions: GaxiosOptions = {
                // GCS takes string metadata values only; the upload's own metadata (`_chunks`, …) is not.
                body: JSON.stringify({
                    metadata: Object.fromEntries(
                        Object.entries(file.metadata).map(([key, value]) => [key, typeof value === "string" ? value : JSON.stringify(value)]),
                    ),
                }),
                headers,
                method: "POST" as const,
                params: { name: file.name, uploadType: "resumable" },
                url: this.uploadBaseURI,
            };
            const response = await this.makeRequest(requestOptions, options);

            if (response.status !== 200) {
                throw new Error("Expected 200 response from GCS");
            }

            const hdr = response.headers.get("X-Goog-Upload-Status") || response.headers.get("x-goog-upload-status");

            if (hdr !== "active") {
                throw new Error(`X-Goog-Upload-Status response header expected 'active' got: ${hdr}`);
            }

            file.uri = response.headers.get("location") as string;

            if (this.config.clientDirectUpload) {
                file.GCSUploadURI = file.uri;

                this.logger?.debug("send uploadURI to client: %s", file.GCSUploadURI);
            }

            file.bytesWritten = 0;

            await this.saveMeta(file);

            file.status = "created";

            await this.onCreate(file);

            return file;
        });
    }

    public async write(part: FilePart | FileQuery | GCSFile, options?: OperationOptions): Promise<GCSFile> {
        return this.instrumentOperation("write", async () => {
            let file: GCSFile;

            if ("contentType" in part && "metadata" in part && !("body" in part) && !("start" in part)) {
                // part is a full file object (not a FilePart)
                file = part;
            } else {
                // part is FilePart or FileQuery
                file = await this.getMeta(part.id);

                await this.checkIfExpired(file);
            }

            if (file.status === "completed") {
                return file;
            }

            // An upload an earlier release began under a record's name must not be written over it.
            this.assertNotMetaKey(file.name);

            if (!partMatch(part, file)) {
                return throwErrorCode(ERRORS.FILE_CONFLICT);
            }

            if (hasContent(part)) {
                if (this.isUnsupportedChecksum(part.checksumAlgorithm)) {
                    return throwErrorCode(ERRORS.UNSUPPORTED_CHECKSUM_ALGORITHM);
                }

                // The resumable session only appends at the offset GCS has confirmed.
                this.assertContiguousWrite(part, file);
            }

            const lockToken = await this.lock(part.id);

            try {
                // Detect file type from stream if contentType is not set or is default
                // Only detect on first write (when bytesWritten is 0 or NaN)
                if (
                    hasContent(part) &&
                    (file.bytesWritten === 0 || Number.isNaN(file.bytesWritten)) &&
                    (!file.contentType || file.contentType === "application/octet-stream")
                ) {
                    try {
                        const { fileType, stream: detectedStream } = await detectFileTypeFromStream(part.body);

                        // Update contentType if file type was detected
                        if (fileType?.mime) {
                            file.contentType = fileType.mime;
                        }

                        // Use the stream from file type detection

                        part.body = detectedStream;
                    } catch {
                        // If file type detection fails, continue with original stream
                        // This is not a critical error
                    }
                }

                file.bytesWritten = await this.internalWrite({ ...file, ...part }, options);

                file.status = getFileStatus(file);

                if (file.status === "completed") {
                    file.uri = this.objectUrl(file.name);
                }

                // Completed uploads keep their metadata. Persist the offset after every partial write: HEAD
                // reports it and the next PATCH is checked against it.
                if (file.status === "completed" || hasContent(part)) {
                    await this.saveMeta(file);
                }
            } finally {
                await this.unlock(part.id, lockToken);
            }

            return file;
        });
    }

    /**
     * Deletes an upload and its metadata.
     * @param query File query containing the file ID to delete.
     * @param query.id File ID to delete.
     * @returns Promise resolving to the deleted file object with status: "deleted".
     * @throws {UploadError} If the file metadata cannot be found.
     */
    public async delete({ id }: FileQuery, options?: OperationOptions): Promise<GCSFile> {
        return this.instrumentOperation("delete", async () => {
            const file = await this.getMeta(id);

            if (!file.uri) {
                throw new Error(`File ${id} does not have a valid URI`);
            }

            file.status = "deleted";

            // Sequence the blob delete before the metadata delete so a partial failure leaves a recoverable
            // metadata orphan instead of an unreachable resumable upload that keeps consuming quota.
            // A 404 means the object or resumable session is already gone; only the metadata is left.
            await this.makeRequest({ method: "DELETE", url: file.uri, validateStatus }, options).catch((error: unknown) => {
                if (!isNotFound(error)) {
                    throw error;
                }
            });
            await this.deleteMeta(file.id);

            const deletedFile = { ...file };

            await this.onDelete(deletedFile);

            return deletedFile;
        });
    }

    /**
     * Copies an upload file to a new location.
     * @param name Source file name/ID.
     * @param destination Destination file name/ID.
     * @returns Promise resolving to the copied file object.
     * @throws {UploadError} If the source file cannot be found.
     */
    public async copy(name: string, destination: string, options?: OperationOptions & { storageClass?: string }): Promise<GCSFile> {
        return this.instrumentOperation("copy", async () => {
            interface CopyProgress {
                done: boolean;
                kind: string;
                objectSize: number;
                resource: Record<string, unknown>;
                rewriteToken?: string;
                totalBytesRewritten: number;
            }

            // "/<bucket>/<name>" is a name in another bucket, anything else one in the same bucket.
            const [bucket = "", ...segments] = destination.startsWith("/") ? destination.slice(1).split("/") : [this.bucket, destination];
            const filename = segments.join("/");

            if (!bucket || !filename) {
                throwErrorCode(ERRORS.INVALID_FILE_NAME, `Invalid file name: "${destination}"`);
            }

            this.assertStaysInFolder(bucket);
            this.assertStaysInFolder(filename);

            // The records may lie in the destination's bucket even when that is not the files' own.
            if (this.isMetaKey(filename, bucket)) {
                throwErrorCode(ERRORS.INVALID_FILE_NAME, `"${destination}" is reserved for upload metadata`);
            }

            const url = `${this.objectUrl(await this.storedName(name))}/rewriteTo/b/${encodeURIComponent(bucket)}/o/${encodeURIComponent(filename)}`;

            let progress = {} as CopyProgress;

            const requestOptions = {
                body: "",
                headers: { "Content-Type": "application/json" },
                method: "POST" as const,
                url,
            };

            do {
                requestOptions.body = progress.rewriteToken ? JSON.stringify({ rewriteToken: progress.rewriteToken }) : "";

                const response = await this.makeRequest<CopyProgress>(requestOptions, options);

                progress = response.data || ({} as CopyProgress);
            } while (progress.rewriteToken);

            // The copy is an object only: it has no upload metadata of its own.
            const source = await this.findMeta(name);

            return { ...source, id: destination, name: destination } as GCSFile;
        });
    }

    /**
     * Moves an upload file to a new location.
     * @param name Source file name/ID.
     * @param destination Destination file name/ID.
     * @returns Promise resolving to the moved file object.
     * @throws {UploadError} If the source file cannot be found.
     */
    public async move(name: string, destination: string, options?: OperationOptions): Promise<GCSFile> {
        return this.instrumentOperation("move", async () => {
            // `copy` reads `/<bucket>/<name>` as a name in that bucket, which can be the own one.
            const ownBucket = `/${this.bucket}/`;

            if (!destination.startsWith("/") || destination.startsWith(ownBucket)) {
                const unmoved = await this.findUnmoved(name, destination.startsWith("/") ? destination.slice(ownBucket.length) : destination);

                if (unmoved) {
                    return unmoved;
                }
            }

            const url = this.objectUrl(await this.storedName(name));
            const copiedFile = await this.copy(name, destination, options);

            await this.makeRequest({ method: "DELETE" as const, url }, options);
            // An object written by other means has no metadata to drop.
            await this.deleteMeta(name).catch(() => undefined);

            return copiedFile;
        });
    }

    /**
     * Gets an uploaded file by ID with content buffer.
     * @param query File query object containing the file ID.
     * @param query.id Unique identifier of the file to retrieve.
     * @returns Promise resolving to file object with content buffer.
     * @throws {UploadError} If the file cannot be found (ERRORS.FILE_NOT_FOUND) or has expired (ERRORS.GONE).
     */
    public async get({ id }: FileQuery, options?: OperationOptions): Promise<FileReturn> {
        return this.instrumentOperation("get", async () => {
            const url = this.objectUrl(await this.readableName(id));
            const { data } = await this.makeRequest<{
                contentType?: string;
                etag?: string;
                generation?: string;
                size?: number | string;
                timeDeleted?: string;
                updated?: string;
            }>({ params: { alt: "json" }, url }, options);

            await this.checkIfExpired({ expiredAt: data.timeDeleted } as GCSFile);

            // The object resource carries no download URI of ours; the media is served from the object URL itself.
            // Pinned to the generation just read, so the content matches the ETag and size returned with it.
            const response = await this.makeRequest<ArrayBuffer>(
                { params: { alt: "media", ...(data.generation !== undefined && { generation: data.generation }) }, responseType: "arraybuffer", url },
                options,
            );
            const content = Buffer.from(response.data);

            return {
                ...data,
                content,
                ETag: data.etag,
                id,
                modifiedAt: data.updated,
                size: content.byteLength,
            } as FileReturn;
        });
    }

    protected override async statObject(id: string, options?: OperationOptions): Promise<StoredObject | undefined> {
        try {
            const { data: object } = await this.makeRequest<{ contentType?: string; etag?: string; size?: number | string }>(
                { params: { alt: "json" }, url: this.objectUrl(id) },
                options,
            );

            return { contentType: object?.contentType, etag: object?.etag, size: Number(object?.size ?? 0) || 0 };
        } catch (error) {
            if (isNotFound(error)) {
                return undefined;
            }

            throw error;
        }
    }

    /**
     * Whether an upload's object exists: the one its metadata names, or, for an ID without metadata
     * (a copied object, or one written by other means), the object stored under it. Only a missing
     * object answers `false`; any other failure throws.
     */
    public override async exists({ id }: FileQuery, options?: OperationOptions): Promise<boolean> {
        return this.instrumentOperation("exists", async () => (await this.findStoredObject(await this.storedName(id), options)) !== undefined);
    }

    public override async list(limit = 1000, options?: OperationOptions): Promise<GCSFile[]> {
        return this.instrumentOperation(
            "list",
            async () => {
                const items: GCSFile[] = [];
                const pageSize = Math.min(limit, 1000);

                // Declare truncated as a flag that the while loop is based on.
                let truncated = true;
                let parameters: GaxiosOptions = { params: { maxResults: pageSize }, url: this.storageBaseURI };

                while (truncated && items.length < limit) {
                    try {
                        const { data } = await this.makeRequest<{
                            items: { metadata?: GCSFile; name: string; timeCreated: string; updated: string }[];
                            nextPageToken?: string;
                        }>(parameters, options);

                        for (const { name, timeCreated, updated } of data?.items || []) {
                            if (items.length >= limit) {
                                break;
                            }

                            if (this.isMetaObject(name)) {
                                continue;
                            }

                            items.push({
                                createdAt: timeCreated,
                                id: name,
                                modifiedAt: updated,
                            } as GCSFile);
                        }

                        truncated = data?.nextPageToken !== undefined;

                        if (truncated && items.length < limit) {
                            parameters = {
                                ...parameters,
                                params: {
                                    ...(parameters.params as Record<string, unknown>),
                                    maxResults: Math.min(pageSize, limit - items.length),
                                    pageToken: data.nextPageToken,
                                },
                            };
                        }
                    } catch (error) {
                        const httpError = this.normalizeError((error instanceof Error ? error : new Error(String(error))) as ClientError);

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
     * Directory-style listing via the GCS JSON API's native `delimiter`/`prefix` — the API returns
     * the direct child objects in `items` and the common prefixes ("subdirectories") in `prefixes`,
     * so the subtree is never fully walked. Pages until exhausted or `limit` files are collected.
     */
    public override async listDirectory(
        options?: OperationOptions & { delimiter: string; limit?: number; prefix?: string },
    ): Promise<{ files: GCSFile[]; prefixes: string[] }> {
        return this.instrumentOperation(
            "listDirectory",
            async () => {
                const limit = options?.limit ?? 1000;
                const pageSize = Math.min(limit, 1000);
                const files: GCSFile[] = [];
                const prefixes = new Set<string>();

                let truncated = true;
                let parameters: GaxiosOptions = {
                    params: {
                        delimiter: options?.delimiter,
                        maxResults: pageSize,
                        ...(options?.prefix !== undefined && { prefix: options.prefix }),
                    },
                    url: this.storageBaseURI,
                };

                while (truncated && files.length < limit) {
                    try {
                        const { data } = await this.makeRequest<{
                            items?: { name: string; timeCreated: string; updated: string }[];
                            nextPageToken?: string;
                            prefixes?: string[];
                        }>(parameters, options);

                        for (const commonPrefix of data?.prefixes || []) {
                            prefixes.add(commonPrefix);
                        }

                        for (const { name, timeCreated, updated } of data?.items || []) {
                            if (files.length >= limit) {
                                break;
                            }

                            if (this.isMetaObject(name)) {
                                continue;
                            }

                            files.push({ createdAt: timeCreated, id: name, modifiedAt: updated } as GCSFile);
                        }

                        truncated = data?.nextPageToken !== undefined;

                        if (truncated && files.length < limit) {
                            parameters = {
                                ...parameters,
                                params: {
                                    ...(parameters.params as Record<string, unknown>),
                                    maxResults: Math.min(pageSize, limit - files.length),
                                    pageToken: data.nextPageToken,
                                },
                            };
                        }
                    } catch (error) {
                        const httpError = this.normalizeError((error instanceof Error ? error : new Error(String(error))) as ClientError);

                        await this.onError(httpError);

                        throw error;
                    }
                }

                return { files, prefixes: [...prefixes] };
            },
            { limit: options?.limit ?? 1000 },
        );
    }

    protected async internalWrite(part: GCSFile & Partial<FilePart>, callOptions?: OperationOptions): Promise<number> {
        const { body, bytesWritten, size, uri = "" } = part;
        const contentRange = buildContentRange(part);
        // GCS answers an incomplete chunk with 308, which gaxios rejects by default.
        const requestOptions: Record<string, unknown> = { method: "PUT", validateStatus };

        if (body?.on) {
            const abortController = new AbortController();

            body.on("aborted", () => {
                abortController.abort();
            });

            requestOptions.body = body;
            requestOptions.signal = abortController.signal;
            // A streamed upload body is single-use: a gaxios retry would
            // re-send an already-drained source and PUT truncated data.
            requestOptions.retry = false;
        }

        requestOptions.headers = {
            Accept: "application/json",
            "Content-Range": contentRange,
            ...(size === bytesWritten ? { "X-Goog-Upload-Command": "upload, finalize" } : {}),
        };

        try {
            const response = await this.makeRequest({ url: uri, ...requestOptions }, callOptions);

            if (response.status === 308) {
                const range = response.headers.get("range");

                return range ? getRangeEnd(range) : 0;
            }

            if (response.status === 200 || response.status === 201) {
                this.logger?.debug("uploaded %O", response.data);

                return size as number;
            }

            throw new FetchError(String(response.data), `GCS${response.status}`, { uri });
        } catch (error) {
            this.logger?.error(uri, error);

            const httpError = this.normalizeError((error instanceof Error ? error : new Error(String(error))) as ClientError);

            await this.onError(httpError);
            throw error;
        }
    }

    /**
     * Merge a body-level abort signal with the caller's per-operation
     * `options.signal` so gaxios cancels the in-flight request on either.
     * `options.timeout` is handed to gaxios' native `timeout` instead of a
     * second `AbortSignal.timeout` to avoid two competing deadlines.
     */
    private static buildCallSignal(options?: OperationOptions, bodySignal?: AbortSignal): AbortSignal | undefined {
        const signals: AbortSignal[] = [];

        if (bodySignal) {
            signals.push(bodySignal);
        }

        if (options?.signal) {
            signals.push(options.signal);
        }

        if (signals.length === 0) {
            return undefined;
        }

        return signals.length === 1 ? signals[0] : AbortSignal.any(signals);
    }

    private async makeRequest<T = unknown>(data: GaxiosOptions, callOptions?: OperationOptions): Promise<GaxiosResponse<T>> {
        if (typeof data.url === "string") {
            data.url = data.url
                // Some URIs have colon separators.
                // Bad: https://.../projects/:list
                // Good: https://.../projects:list
                .replaceAll("/:", ":");
        }

        const signal = GCStorage.buildCallSignal(callOptions, data.signal as AbortSignal | undefined);

        // gaxios owns retry/timeout natively, so map the per-call overrides
        // onto its config rather than layering BaseStorage.runOperation on top
        // (that would double-retry every request).
        let retryConfig: RetryConfig = this.retryOptions;

        if (callOptions?.retries !== undefined) {
            const maxRetries = typeof callOptions.retries === "number" ? callOptions.retries : callOptions.retries.maxRetries;

            if (typeof maxRetries === "number") {
                retryConfig = { ...this.retryOptions, retry: maxRetries };
            }
        }

        const timeout = typeof callOptions?.timeout === "number" && callOptions.timeout > 0 ? callOptions.timeout : 60_000;

        // Merge caller-supplied headers/params with our defaults instead of
        // overwriting them — otherwise paginated calls (list pageToken,
        // upload range/content-length, etc.) silently drop everything.
        data = {
            ...data,
            headers: {
                "User-Agent": `${package_.name}/${package_.version}`,
                "x-goog-api-client": `gl-node/${process.versions.node} gccl/${package_.version} gccl-invocation-id/${randomUUID()}`,
                ...data.headers,
            },
            params: {
                ...(this.userProject === undefined ? {} : { userProject: this.userProject }),
                ...(data.params as Record<string, unknown>),
            },
            // An explicit `retry: false` from the caller (e.g. a one-shot
            // stream upload) wins over the per-call retries override.
            retry: data.retry === false ? false : callOptions?.retries !== 0,
            retryConfig,
            timeout,
            ...(signal ? { signal } : {}),
        };

        if (this.isCustomEndpoint && !this.useAuthWithCustomEndpoint) {
            return request(data);
        }

        return this.authClient.request(data);
    }

    /** The JSON API takes the object name as one path segment, so a "/" in it must be encoded. */
    private objectUrl(name: string): string {
        return `${this.storageBaseURI}/${encodeURIComponent(name)}`;
    }

    /** By default the metadata sidecars lie next to the files, in the same bucket. */
    protected override isMetaKey(name: string, bucket: string = this.bucket): boolean {
        return this.meta instanceof GCSMetaStorage && this.meta.isMetaObject(`${this.storageAPI}/${bucket}/o`, name);
    }

    /** Upload metadata sidecars share the bucket with the files. */
    private isMetaObject(name: string): boolean {
        return this.meta instanceof GCSMetaStorage && name.endsWith(this.meta.suffix);
    }

    private async accessCheck(): Promise<GaxiosResponse> {
        return this.makeRequest({ url: this.storageBaseURI.replace("/o", "") });
    }
}

export default GCStorage;
