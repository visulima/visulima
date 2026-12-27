import { Readable } from "node:stream";
import { inspect } from "node:util";

import { parseBytes } from "@visulima/humanizer";
import { isAbsolute, normalize } from "@visulima/path";
import mimeTypes from "mime";
import { nanoid } from "nanoid";
import { DEFAULT_LOOKUP, TypeIs } from "type-is";

import { runConcurrent } from "../files/internal";
import NoOpMetrics from "../metrics/no-op-metrics";
import type { Cache } from "../utils/cache";
import { NoOpCache } from "../utils/cache";
import canBeSameName from "../utils/can-be-same-name";
import { isFreshChunkedRecord, mergeChunkedProgress, withRecordedChunks } from "../utils/chunked-upload";
import { isSingleMediaType } from "../utils/content-type";
// @ts-expect-error - UploadError is used for type checking in error handling
import type { ErrorResponses, UploadError } from "../utils/errors";
import { ErrorMap, ERRORS, throwErrorCode } from "../utils/errors";
import { leavesFolder } from "../utils/has-relative-segment";
import { toHttpDate } from "../utils/headers";
import Locker from "../utils/locker";
import toMilliseconds from "../utils/primitives/to-milliseconds";
import type { RetryConfig } from "../utils/retry";
import { retry } from "../utils/retry";
import type { HttpError, Metrics, ValidatorConfig } from "../utils/types";
// @ts-expect-error - ValidationError is used for type checking in error handling
import ValidationError from "../utils/validation-error";
import { Validator } from "../utils/validator";
import type MetaStorage from "./meta-storage";
import { getMetaVersion, isMetaNotFound, setMetaVersion, WRITE_CLAIM_KEY } from "./meta-storage";
import type {
    BaseStorageOptions,
    BatchOperationResponse,
    ConditionalOptions,
    ConditionalSupport,
    CopyConditionalOptions,
    OperationOptions,
    PurgeList,
    StoredObject,
    UploadPostOptions,
    UploadPostPolicy,
} from "./types";
import { assertCondition, hasCondition } from "./utils/etag";
import type { FileInit, FilePart, FileQuery } from "./utils/file";
import { File, isExpired, updateMetadata } from "./utils/file";
import type { FileReturn } from "./utils/file/types";

const SECRET_KEY_PATTERN = /secret|passw|passphrase|pwd|token|credential|authorization|cookie|sas|signature|connectionstring|configjson/i;
// `key` and `pfx` are options of a TLS connection. `accessKeyId` is no secret.
const SECRET_KEY_NAME_PATTERN = /(?:^|access|account|api|app|application|encryption|private|service|shared|signing)[_-]?keys?$|^pfx$/i;
const PRIVATE_KEY_PATTERN = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;

// Credentials in the value of a harmless option, such as `url: "https://user:password@host"` or a signed Azure URL.
const URL_CREDENTIALS_PATTERN = /(:\/\/)[^/?#\s]+@/g;
const URL_PARAMETER_PATTERN = /([?&])([^=&?#\s]+)=([^&#\s]+)/g;
const URL_SECRET_NAME_PATTERN = /sig$|signature$|token$|secret$|key$/i;

/** `inspect` shows three levels. Ends a cycle too. */
const MAX_LOG_DEPTH = 4;

const redactSecret = (key: string, value: unknown, depth: number): unknown => {
    if (typeof value === "string" || value instanceof Uint8Array) {
        if (SECRET_KEY_PATTERN.test(key) || SECRET_KEY_NAME_PATTERN.test(key) || PRIVATE_KEY_PATTERN.test(String(value))) {
            return "[REDACTED]";
        }

        return typeof value === "string"
            ? value
                  .replaceAll(URL_CREDENTIALS_PATTERN, "$1[REDACTED]@")
                  .replaceAll(URL_PARAMETER_PATTERN, (match: string, separator: string, name: string) =>
                      URL_SECRET_NAME_PATTERN.test(name) ? `${separator}${name}=[REDACTED]` : match,
                  )
            : "[Bytes]";
    }

    // Functions, switches such as `useUserDelegationSas`, numbers
    if (typeof value !== "object" || value === null) {
        return value;
    }

    if (Array.isArray(value)) {
        return depth > MAX_LOG_DEPTH ? "[Array]" : value.map((item) => redactSecret(key, item, depth + 1));
    }

    const prototype = Object.getPrototypeOf(value) as { constructor?: { name?: string } } | null;

    if (depth > MAX_LOG_DEPTH || (prototype !== null && prototype !== Object.prototype)) {
        // The client of an SDK holds its credentials in fields of any name.
        return `[${prototype?.constructor?.name ?? "Object"}]`;
    }

    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, redactSecret(name, item, depth + 1)]));
};

/**
 * Text of `config` for the constructor debug log, without credentials (S3 keys, Vercel tokens,
 * Azure SAS, Netlify tokens, etc.). Never throws: a log line must not stop the storage.
 */
const describeConfig = (config: Record<string, unknown>): string => {
    try {
        return inspect(redactSecret("", config, 0));
    } catch {
        return "[not readable]";
    }
};

/** How many files of a batch are looked up or deleted at the same time. The client decides how many there are. */
export const BATCH_CONCURRENCY = 50;

/** Longest a lock is renewed for; after that it expires LOCK_TTL_MS later like an abandoned one. */
const LOCK_MAX_HOLD_MS = 15 * 60 * 1000;

/** How long an upload lock outlives its holder; a held lock is renewed well before this runs out. */
const LOCK_TTL_MS = 30_000;

/** Conditional saves of a chunked record before giving up on a record that keeps changing. */
const CONDITIONAL_SAVE_ATTEMPTS = 20;

const defaults: BaseStorageOptions = {
    allowMIME: ["*/*"],
    filename: ({ id }: File): string => id,
    maxMetadataSize: "8MB",
    maxUploadSize: "5TB",
    onComplete: () => {
        // No return value needed - hook modifies response in place
    },
    onCreate: () => {
        // No return value needed - hook is for side effects only
    },
    onDelete: () => {
        // No return value needed - hook is for side effects only
    },
    onError: () => {
        // No return value needed - hook modifies error in place
    },
    onUpdate: () => {
        // No return value needed - hook is for side effects only
    },
    useRelativeLocation: false,
    validation: {},
};

/**
 * Default filename validation for cloud storage platforms.
 * Permissive validation that only blocks dangerous patterns (path traversal, null bytes).
 * Cloud storage platforms (S3, Azure, GCS) accept most special characters and handle URL encoding automatically.
 */
export const defaultCloudStorageFileNameValidation = (name: string): boolean => {
    if (!name || name.length < 3 || name.length > 255 || isAbsolute(name)) {
        return false;
    }

    const upperCase = name.toUpperCase();

    // Block path traversal and null bytes
    return !(upperCase.includes("../") || name.includes("\0"));
};

/**
 * Default filename validation for local filesystems.
 * Stricter validation that blocks filesystem-incompatible characters.
 */
export const defaultFilesystemFileNameValidation = (name: string): boolean => {
    if (!name || name.length < 3 || name.length > 255 || isAbsolute(name)) {
        return false;
    }

    const upperCase = name.toUpperCase();
    const filesystemInvalidChars = ['"', "*", ":", "<", ">", "?", "\\", "|", "../", "\0"];

    return !filesystemInvalidChars.some((char) => upperCase.includes(char));
};

/**
 * Abstract base class for all storage backends.
 * @template TFile The file type used by this storage backend.
 * @template TFileReturn The return type for file retrieval operations.
 * @remarks
 * ## Error Handling
 *
 * All storage operations follow consistent error handling patterns:
 * - Operations throw `UploadError` with specific error codes (see ERRORS enum)
 * - Common error codes: FILE_NOT_FOUND, GONE (expired), FILE_LOCKED, STORAGE_BUSY
 * - Errors are normalized with storage class context via `normalizeError()`
 * - Batch operations capture individual failures without stopping the batch
 *
 * ## Retry Behavior
 *
 * Storage implementations handle retries differently:
 *
 * ### Cloud Storage (S3, GCS, Azure, Netlify Blob)
 * - Use configurable retry wrappers via `retryConfig` option
 * - Default retryable status codes: 408, 429, 500, 502, 503, 504
 * - Retry logic handles transient network errors and rate limiting
 * - Custom `shouldRetry` functions can be provided for advanced retry logic
 *
 * ### Local Storage (DiskStorage)
 * - No automatic retries (filesystem operations are typically immediate)
 * - Errors are thrown directly for immediate feedback
 *
 * ## Operation Instrumentation
 *
 * All public operations are automatically instrumented via `instrumentOperation()`:
 * - Metrics are recorded for operation count, duration, and errors
 * - File sizes are tracked for operations that return file objects
 * - Error metrics include error messages for debugging
 *
 * ## Metadata Caching
 *
 * File metadata is automatically cached to reduce storage API calls:
 * - Cache is updated on save, delete, and get operations
 * - Cache is invalidated when metadata is deleted
 * - Implementations can override caching behavior if needed
 */
export abstract class BaseStorage<TFile extends File = File, TFileReturn extends FileReturn = FileReturn> {
    /**
     * Hook called when a new file is created.
     * @param file The newly created file object.
     * @remarks This hook is called after file metadata is saved but before returning the file.
     * Can be used for side effects like logging, notifications, or custom processing.
     */
    public onCreate: (file: TFile) => Promise<void> | void;

    /**
     * Hook called when file metadata is updated.
     * @param file The updated file object.
     * @remarks This hook is called after metadata is updated and saved.
     * Can be used for side effects like logging or custom processing.
     */
    public onUpdate: (file: TFile) => Promise<void> | void;

    /**
     * Hook called when a file upload is completed.
     * @param file The completed file object.
     * @param response The response object that can be modified in place (headers, statusCode, body).
     * @param request Optional request object for additional context.
     * @remarks This hook is called when file status becomes "completed".
     * The response object can be modified directly to add headers or change the status code.
     */
    public onComplete: (file: TFile, response: unknown, request?: unknown) => Promise<void> | void;

    /**
     * Hook called when a file is deleted.
     * @param file The deleted file object.
     * @remarks This hook is called after the file is deleted but before returning.
     * Can be used for side effects like cleanup or logging.
     */
    public onDelete: (file: TFile) => Promise<void> | void;

    /**
     * Hook called when an error occurs during storage operations.
     * @param error The HTTP error object that can be modified in place.
     * @remarks This hook allows customizing error responses by modifying the error object.
     * The error object can be modified to change headers, statusCode, or body properties.
     * Error formatting happens in handlers after this hook is called.
     */
    public onError: (error: HttpError) => Promise<void> | void;

    public isReady = true;

    /**
     * Backend access probe registered by {@link BaseStorage.startAccessCheck}.
     */
    protected accessProbe?: () => Promise<unknown>;

    private readyPromise?: Promise<void>;

    public errorResponses = {} as ErrorResponses;

    public cache: Cache<string, TFile>;

    public readonly logger?: Console;

    public readonly metrics: Metrics;

    public readonly genericConfig: BaseStorageOptions<TFile>;

    public maxMetadataSize: number;

    public checksumTypes: string[] = [];

    /**
     * Adapter capability flag: when `true`, the adapter honours
     * `OperationOptions.range` on {@link BaseStorage.get} and
     * {@link BaseStorage.getStream}, returning only the requested byte slice.
     * The `Files` facade gates `download({ range })` on this flag and throws
     * `METHOD_NOT_ALLOWED` for adapters that haven't opted in.
     */
    public readonly supportsRange: boolean = false;

    /**
     * Adapter capability flag: when `true`, the adapter persists user-supplied
     * key/value metadata alongside the object and returns it on `get`/`head`.
     * Defaults to `true` — most backends carry metadata. Adapters that drop or
     * ignore custom metadata override this to `false`; the `Files` facade reads
     * it via {@link Files.capabilities} so callers can fail fast instead of
     * silently losing metadata.
     */
    public readonly supportsMetadata: boolean = true;

    /**
     * Adapter capability flag: when `true`, the adapter honours an object
     * `cacheControl` directive on write. Defaults to `false` — most backends
     * have no cache-control concept. Exposed through {@link Files.capabilities}.
     */
    public readonly supportsCacheControl: boolean = false;

    /**
     * Adapter capability flag: when `true`, the adapter implements
     * {@link BaseStorage.listDirectory} so the provider collapses keys into
     * common prefixes server-side. The `Files` facade prefers this native path
     * for `list({ delimiter })`; adapters that leave it `false` fall back to
     * synthesizing the directory view from a full listing in the facade.
     */
    public readonly supportsDelimiter: boolean = false;

    /**
     * Adapter capability flag: when `true`, the adapter reports its own
     * byte-level `onProgress` events during `write`. The `Files` facade skips
     * its coarse "start/done" emission for adapters that report progress
     * natively, so callers see one consistent stream of events.
     */
    public readonly reportsUploadProgress: boolean = false;

    /**
     * Adapter capability flag: when `true`, the adapter can assemble one object from several
     * writes (TUS PATCH chunks, resumed uploads, deferred lengths, concatenation). Defaults to
     * `true`. Adapters that can only store an object in a single request override this to
     * `false`; {@link BaseStorage.tusExtension} then stops advertising `creation-defer-length`
     * and `concatenation`, and the TUS handler rejects partial chunks before reading the body.
     */
    public readonly supportsResumableWrites: boolean = true;

    /**
     * Adapter capability flag: when `true`, the adapter only appends, so a write has to start
     * where the stored upload ends ({@link BaseStorage.assertContiguousWrite}). Its `bytesWritten`
     * is then always the length of the stored prefix, and a "completed" status it reports is
     * final. Adapters that write at any offset keep `false`: their `bytesWritten` is only the
     * furthest byte written, and a chunked upload's progress comes from its recorded chunks.
     */
    public readonly sequentialWrites: boolean = false;

    /**
     * Adapter capability flag: when `true`, the adapter has to know a chunk's length before it can
     * stream it to the provider (an S3 part, a GCS `Content-Range`, an Azure block). The TUS handler
     * then answers a PATCH without `Content-Length` with 411 Length Required instead of buffering an
     * unbounded body. Adapters that stream a body of unknown length keep `false`.
     */
    public readonly requiresContentLength: boolean = false;

    /**
     * Adapter capability flags: which ETag predicates ({@link ConditionalOptions}) the adapter
     * evaluates natively. All `false` by default; the `Files` facade rejects a predicate whose flag
     * is off with `METHOD_NOT_ALLOWED` and surfaces the flags as `Files.capabilities.conditional`.
     */
    public readonly conditionalSupport: ConditionalSupport = { copy: false, create: false, delete: false, read: false, replace: false };

    /**
     * Adapter capability flag: when `true`, {@link BaseStorage.getUploadPost} signs a browser-form
     * `POST` policy whose size range the provider enforces. Defaults to `false`.
     */
    public readonly supportsUploadPost: boolean = false;

    /**
     * Stable identifier of the adapter, written into resume tokens (`UploadControl.toJSON()`). Unlike
     * `constructor.name` it survives minifiers and is inherited by subclasses.
     */
    public readonly storageKind: string = this.constructor.name;

    /**
     * Longest `expiresIn` (seconds) the adapter can sign a URL or upload policy for, when the
     * provider has a hard ceiling (SigV4: 7 days). `undefined` when unknown or unlimited.
     */
    public readonly maxSignedUrlExpiresIn: number | undefined = undefined;

    public maxUploadSize: number;

    protected expiration?: { maxAge?: string | number; purgeInterval?: string | number; rolling?: boolean };

    protected locker: Locker;

    /** Tail of the in-flight metadata saves per chunked-upload id, see {@link BaseStorage.saveMeta}. */
    private readonly chunkedMetaSaves = new Map<string, Promise<unknown>>();

    /**
     * Upload records of in-flight conditional uploads, by id. A conditional `create` parks its record
     * here instead of saving it over the one the predicate is about; the `write` that commits the
     * bytes takes it back, so a failed predicate leaves the stored record untouched.
     */
    private readonly pendingConditional = new Map<string, TFile>();

    protected namingFunction: (file: TFile) => string;

    protected validation: Validator<TFile> = new Validator<TFile>();

    protected abstract meta: MetaStorage<TFile>;

    protected assetFolder: string | undefined = undefined;

    /**
     * Limits the number of concurrent upload requests
     */
    protected concurrency?: number;

    /**
     * Handle for the {@link startAutoPurge} interval, retained so it can be
     * cleared via {@link stopAutoPurge}/{@link close}.
     */
    protected autoPurgeTimer?: ReturnType<typeof setInterval>;

    protected constructor(config: BaseStorageOptions<TFile>) {
        // An option explicitly set to `undefined` (e.g. a subclass forwarding `filename: config.filename`)
        // must not replace its default.
        const definedConfig = Object.fromEntries(Object.entries(config).filter(([, value]) => value !== undefined)) as Partial<BaseStorageOptions<TFile>>;
        const options = { ...defaults, ...definedConfig } as Required<BaseStorageOptions<TFile>>;

        this.onCreate = options.onCreate;
        this.onUpdate = options.onUpdate;
        this.onComplete = options.onComplete;
        this.onDelete = options.onDelete;
        this.onError = options.onError;
        this.namingFunction = options.filename;
        this.maxUploadSize = typeof options.maxUploadSize === "string" ? parseBytes(options.maxUploadSize) : options.maxUploadSize;
        this.maxMetadataSize = typeof options.maxMetadataSize === "string" ? parseBytes(options.maxMetadataSize) : options.maxMetadataSize;
        this.expiration = options.expiration;

        // Initialize generic configuration
        this.genericConfig = options;

        if (options.assetFolder !== undefined) {
            this.assetFolder = normalize(options.assetFolder);
        }

        // A write can outlast the lock TTL, so a held lock is renewed and another request can't take it
        // over mid-write; a hung holder (a stalled body, a provider call without timeout) loses it
        // after LOCK_MAX_HOLD_MS.
        this.locker = new Locker({
            maxHoldMs: LOCK_MAX_HOLD_MS,
            ttl: LOCK_TTL_MS,
            ttlAutopurge: true,
        });

        this.cache = (options.cache ?? new NoOpCache()) as Cache<string, TFile>;

        this.logger = options.logger;
        this.metrics = options.metrics ?? new NoOpMetrics();
        this.logger?.debug(`${this.constructor.name} config: ${describeConfig({ ...config, logger: this.logger.constructor })}`);

        const purgeInterval = toMilliseconds(options.expiration?.purgeInterval);

        if (purgeInterval) {
            this.startAutoPurge(purgeInterval);
        }

        const size: Required<ValidatorConfig<TFile>> = {
            isValid(file) {
                // Allow undefined size for creation-defer-length extension
                if (file.size === undefined) {
                    return true;
                }

                const fileSizeValue = (file as { size?: unknown }).size;

                if (fileSizeValue === undefined || fileSizeValue === null) {
                    return false;
                }

                const fileSize = typeof fileSizeValue === "number" ? fileSizeValue : Number(fileSizeValue);

                // Reject negative sizes or NaN
                if (Number.isNaN(fileSize) || fileSize < 0) {
                    return false;
                }

                const maxSize = typeof this.value === "number" ? this.value : Number(this.value);

                return !Number.isNaN(maxSize) && fileSize <= maxSize;
            },
            response: ErrorMap.RequestEntityTooLarge,
            value: this.maxUploadSize,
        };

        const mime: Required<ValidatorConfig<TFile>> = {
            isValid(file) {
                // type-is 3 resolves only the json/multipart/urlencoded shorthands; keep 2.x's file extensions ("png").
                const lookup = (value: string): string | string[] | undefined => DEFAULT_LOOKUP(value) ?? mimeTypes.getType(value) ?? undefined;

                // type-is reads only the part before the first ";" and would accept `image/png; a=b, text/html`.
                return isSingleMediaType(file.contentType) && new TypeIs(this.value as string[], { lookup }).is(file.contentType) !== undefined;
            },
            // @TODO: add better error handling for mime types
            response: ErrorMap.UnsupportedMediaType,
            value: options.allowMIME,
        };

        // Use provided fileNameValidation or default to cloud storage validation
        const fileNameValidation = options.fileNameValidation ?? defaultCloudStorageFileNameValidation;

        const filename: ValidatorConfig<TFile> = {
            isValid(file) {
                return fileNameValidation(file.name);
            },
            response: ErrorMap.InvalidFileName,
        };

        this.validation.add({ filename, mime, size });
        this.validation.add({ ...options.validation });
    }

    /**
     * Escape hatch returning the underlying native client (S3Client, BlobServiceClient, etc.)
     * for provider-specific operations not covered by the unified API.
     * Returns `undefined` when no native client is available (e.g. DiskStorage).
     */
    // eslint-disable-next-line class-methods-use-this
    public get raw(): unknown {
        return undefined;
    }

    /**
     * Returns a presigned URL for downloading the object at `key`.
     * Throws `ERRORS.METHOD_NOT_ALLOWED` when the adapter has no native presign support.
     * @param _key Storage key.
     * @param _options Optional expiry and response overrides.
     */
    public async getReadUrl(
        _key: string,
        _options?: OperationOptions & { expiresIn?: number; responseContentDisposition?: string; responseContentType?: string },
    ): Promise<string> {
        return throwErrorCode(ERRORS.METHOD_NOT_ALLOWED, `${this.constructor.name} does not implement getReadUrl()`);
    }

    /**
     * Returns a presigned URL for uploading a single object to `key`.
     * Throws `ERRORS.METHOD_NOT_ALLOWED` when the adapter has no native presign support.
     * @param _key Storage key.
     * @param _options Optional content type, expiry, and content length hints, plus per-call signal/timeout/retries.
     */
    public async getUploadUrl(
        _key: string,
        _options?: OperationOptions & { contentLength?: number; contentType?: string; expiresIn?: number },
    ): Promise<string> {
        return throwErrorCode(ERRORS.METHOD_NOT_ALLOWED, `${this.constructor.name} does not implement getUploadUrl()`);
    }

    /**
     * Signs a browser-form `POST` upload of a single object to `key`, whose policy makes the provider
     * enforce `minSize`/`maxSize` (and `contentType`, when given). Adapters that set
     * {@link BaseStorage.supportsUploadPost} override this.
     * Throws `ERRORS.METHOD_NOT_ALLOWED` when the adapter has no POST policy support.
     * @param _key Storage key.
     * @param _options Size range, content type and expiry of the policy.
     */
    public async getUploadPost(_key: string, _options?: UploadPostOptions): Promise<UploadPostPolicy> {
        return throwErrorCode(ERRORS.METHOD_NOT_ALLOWED, `${this.constructor.name} does not support presigned POST uploads`);
    }

    public get tusExtension(): string[] {
        const extensions = ["creation", "creation-with-upload", "termination", "checksum"];

        if (this.supportsResumableWrites) {
            extensions.push("creation-defer-length", "concatenation");
        }

        if (this.expiration) {
            extensions.push("expiration");
        }

        return extensions;
    }

    /**
     * Validates a file against configured validation rules.
     * @param file File object to validate.
     * @returns Promise resolving to undefined if file is valid, throws ValidationError otherwise.
     * @throws {ValidationError} If validation fails
     * @throws {UploadError} INVALID_FILE_NAME when the file's name leaves its folder or is that of a metadata record
     */
    public async validate(file: TFile): Promise<void> {
        await this.validation.verify(file);

        // Not a configurable validator, so no option replaces it: no adapter can store such a name safely.
        this.assertStaysInFolder(file.name);

        this.assertNotMetaKey(file.name);
    }

    /**
     * Refuses a name with a `..` segment, or one that addresses a folder.
     * @param name Name to store an upload under.
     * @throws {UploadError} INVALID_FILE_NAME
     */
    // eslint-disable-next-line class-methods-use-this
    protected assertStaysInFolder(name: string): void {
        if (leavesFolder(name)) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `Invalid file name: "${name}"`);
        }
    }

    /**
     * Whether a stored name is that of a metadata record. An adapter whose meta storage can keep its
     * records next to the files overrides it; with the records elsewhere every name is an ordinary one.
     * @param _name Name an upload is stored under.
     * @returns Whether a record can have that name.
     */
    // eslint-disable-next-line class-methods-use-this
    protected isMetaKey(_name: string): boolean {
        return false;
    }

    /**
     * Refuses a name of a metadata record: an upload stored there would replace the record, and with
     * it decide which file another upload's reads and deletes reach.
     * @param name Name to store an upload under.
     * @throws {UploadError} INVALID_FILE_NAME
     */
    protected assertNotMetaKey(name: string): void {
        if (this.isMetaKey(name)) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `"${name}" is reserved for upload metadata`);
        }
    }

    /**
     * Validates an upload before it is created, named as `create` would name it, so a caller can
     * refuse it before touching an existing file (e.g. a REST `PUT` replacing one).
     * @param config Upload to validate.
     * @throws {ValidationError} When the upload is not allowed.
     */
    public async validateInit(config: FileInit): Promise<void> {
        const file = new File(config) as TFile;

        file.name = this.namingFunction(file);

        await this.validate(file);
    }

    /**
     * The name `create` stores an upload under.
     * @param config Upload, with its `id`.
     * @returns The stored name.
     */
    protected nameOf(config: FileInit): string {
        return this.namingFunction(new File(config) as TFile);
    }

    /**
     * Checks if a file exists by querying its metadata.
     * @param query File query containing the file ID to check.
     * @param query.id File ID to check.
     * @returns Promise resolving to true if file exists, false otherwise.
     * @remarks Only a missing upload answers false; any other failure throws, so a failed lookup
     * never reads as "absent" (a transfer with `overwrite: false` would replace the destination).
     */
    public async exists(query: FileQuery, options?: OperationOptions): Promise<boolean> {
        return this.instrumentOperation("exists", async () => {
            try {
                await this.getMeta(query.id, options);

                return true;
            } catch (error: unknown) {
                if (isMetaNotFound(error)) {
                    return false;
                }

                throw error;
            }
        });
    }

    /**
     * Normalizes errors with storage-specific context.
     * @param error The error to normalize.
     * @returns Normalized HTTP error with storage class context added to the message.
     * @remarks Errors are enhanced with the storage class name for better debugging.
     */
    public normalizeError(error: Error): HttpError {
        // Create base error structure
        const baseError: HttpError = {
            code: error.name,
            message: error.message,
            name: error.name,
            statusCode: 500,
        };

        // Add storage class context to errors
        return {
            ...baseError,
            message: `[${this.constructor.name}] ${baseError.message}`,
        };
    }

    /**
     * Gets the storage configuration.
     * @returns The current storage configuration options.
     */
    public get config(): BaseStorageOptions<TFile> {
        return this.genericConfig;
    }

    /**
     * Saves upload metadata to the metadata storage.
     * @param file File object containing metadata to save.
     * @returns Promise resolving to the saved file object.
     * @remarks Updates timestamps and caches the file metadata.
     * @throws {UploadError} If `file.id` contains path-traversal sequences, null bytes, or is an absolute path — patterns that could let a local MetaStorage implementation write outside its directory.
     */
    public async saveMeta(file: TFile): Promise<TFile> {
        BaseStorage.assertSafeId(file.id);

        // A chunked upload's progress (`_chunks`, `bytesWritten`) only grows, but a provider write
        // saves the record it read before storing its bytes, and several PATCHes write it at once.
        // A save that would drop progress another request stored in the meantime has to merge it
        // in (#902). A fresh record (e.g. a new POST for the same id) replaces the stored one.
        if (!Array.isArray(file.metadata?._chunks) || isFreshChunkedRecord(file)) {
            return this.persistMeta(file);
        }

        if (this.meta.supportsConditionalSave) {
            return this.saveChunkedMetaConditionally(file);
        }

        // Without conditional saves, merge with what is stored, one save per id at a time. This
        // only serializes saves within this process.
        const save = (this.chunkedMetaSaves.get(file.id) ?? Promise.resolve())
            .catch(() => undefined)
            .then(async () => {
                // A record that can't be read fails the save rather than overwriting its progress.
                this.mergeProgress(file, await this.meta.get(file.id));

                return this.persistMeta(file);
            });

        this.chunkedMetaSaves.set(file.id, save);

        try {
            return await save;
        } finally {
            if (this.chunkedMetaSaves.get(file.id) === save) {
                this.chunkedMetaSaves.delete(file.id);
            }
        }
    }

    /**
     * Saves the metadata of an upload that {@link BaseStorage.update} changed.
     * @param file File object containing metadata to save.
     * @returns Promise resolving to the saved file object.
     */
    protected async saveUpdate(file: TFile): Promise<TFile> {
        return this.saveMeta(file);
    }

    /**
     * Merges the stored progress of a chunked upload into the record that is about to be saved.
     * @param file The record about to be saved; updated in place
     * @param stored The record currently stored
     */
    protected mergeProgress(file: TFile, stored: TFile): void {
        mergeChunkedProgress(file, stored, this.sequentialWrites);
    }

    private async persistMeta(file: TFile): Promise<TFile> {
        this.updateTimestamps(file);

        this.cache.set(file.id, file);

        return this.meta.save(file.id, file);
    }

    /**
     * Saves a chunked record with an optimistic compare-and-swap, safe across processes. The
     * record normally carries the version its writer read, so there is no extra read; only
     * when another request saved in between is the stored record read and merged, then the
     * save retried.
     */
    private async saveChunkedMetaConditionally(file: TFile): Promise<TFile> {
        this.updateTimestamps(file);

        let version = getMetaVersion(file);

        for (let attempt = 1; attempt <= CONDITIONAL_SAVE_ATTEMPTS; attempt += 1) {
            if (version === undefined) {
                // A record that can't be read (deleted, or the store failing) fails the save
                // rather than overwriting its progress.
                const stored = await this.meta.get(file.id);
                const storedVersion = getMetaVersion(stored);

                this.mergeProgress(file, stored);

                // The store gave no version to compare against (e.g. a service without ETags).
                if (storedVersion === undefined) {
                    return this.persistMeta(file);
                }

                version = storedVersion;
            }

            const saved = await this.meta.saveIfVersion(file.id, file, version);

            if (saved !== undefined) {
                this.cache.set(file.id, file);

                return saved;
            }

            version = undefined;
        }

        return throwErrorCode(ERRORS.FILE_LOCKED, `Metadata of ${file.id} kept changing while saving it`);
    }

    /**
     * Resolves once the storage is ready. Runs the access probe registered by
     * {@link BaseStorage.startAccessCheck} if it has not succeeded yet; a failed probe is thrown
     * to the caller and forgotten, so the next call retries it (e.g. after a transient network
     * error at startup) instead of the storage staying unready forever.
     */
    public async ensureReady(): Promise<void> {
        if (this.isReady || this.accessProbe === undefined) {
            return;
        }

        this.readyPromise ??= this.accessProbe().then(
            () => {
                this.isReady = true;
            },
            (error: unknown) => {
                this.readyPromise = undefined;

                throw error;
            },
        );

        await this.readyPromise;
    }

    /**
     * Marks the storage unready and starts probing the backend with `probe`; {@link BaseStorage.isReady}
     * turns true once it succeeds. Call it at the end of the subclass constructor, after the
     * backend client exists. A failure is logged here and retried by {@link BaseStorage.ensureReady}.
     */
    protected startAccessCheck(probe: () => Promise<unknown>): void {
        this.accessProbe = probe;
        this.isReady = false;

        this.ensureReady().catch((error: unknown) => {
            this.logger?.error("Storage access check failed: %O", error);
        });
    }

    /**
     * Rejects ids containing `..` segments or ending in `.`, null bytes, or absolute paths — defense-in-depth
     * so any MetaStorage / facade / handler that uses `id` as part of a filesystem path or
     * cross-bucket lookup can't be escaped. Public so the `Files` facade and Fetch handlers
     * can validate user-supplied keys before any adapter call.
     */
    public static assertSafeId(id: string): void {
        // Reject Windows-style drive letters explicitly — node:path's isAbsolute is platform-aware
        // and won't catch "C:\\foo" when this process is running on Linux.
        if (
            !id ||
            typeof id !== "string" ||
            id.includes("\0") ||
            id.includes("../") ||
            id.includes("..\\") ||
            leavesFolder(id) ||
            isAbsolute(id) ||
            /^[A-Z]:[/\\]/i.test(id)
        ) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `Invalid file id: "${id}"`);
        }
    }

    /**
     * Deletes upload metadata from the metadata storage.
     * @param id File ID whose metadata should be deleted.
     * @returns Promise resolving when metadata is deleted.
     * @remarks Also removes the file from the cache.
     */
    public async deleteMeta(id: string): Promise<void> {
        this.cache.delete(id);

        return this.meta.delete(id);
    }

    /**
     * Describes the object stored under an ID that has no upload metadata: a finished upload whose
     * metadata the provider dropped, or an object written by other means. Used so the REST `PUT`
     * doesn't create a file over an existing object (#919). Never expose the result to a caller: it
     * answers for any object in the bucket (#918).
     * @param id Key of the object.
     * @param options Operation options.
     * @returns The stored object as a completed file, or `undefined` when none exists. Any other
     * failure throws, so a failed lookup never reads as "absent".
     */
    public async findStoredObject(id: string, options?: OperationOptions): Promise<TFile | undefined> {
        return this.instrumentOperation("findStoredObject", async () => {
            const object = await this.statObject(id, options);

            if (object === undefined) {
                return undefined;
            }

            const file = new File({ contentType: object.contentType, id, metadata: {}, size: object.size }) as TFile;

            return Object.assign(file, { bytesWritten: object.size ?? Number.NaN, ETag: object.etag, name: id, status: "completed" as const }, object.extra);
        });
    }

    /**
     * @deprecated Use {@link BaseStorage.findStoredObject}.
     */
    public async getCompletedFile(id: string, options?: OperationOptions): Promise<TFile | undefined> {
        return this.findStoredObject(id, options);
    }

    /**
     * Reports the object stored under `id`, for {@link BaseStorage.findStoredObject}. Providers that
     * can describe an object without reading it override this; the default reports none.
     * @param _id Key of the object.
     * @param _options Operation options.
     * @returns The object, or `undefined` only when none is stored; any other failure throws.
     */
    // eslint-disable-next-line class-methods-use-this
    protected async statObject(_id: string, _options?: OperationOptions): Promise<StoredObject | undefined> {
        return undefined;
    }

    /**
     * The upload's metadata, or `undefined` when it has none.
     * @param id File ID of the upload.
     * @returns The metadata, or `undefined` when there is none. Any other failure of the meta
     * storage throws, so it never reads as a missing upload.
     */
    protected async findMeta(id: string): Promise<TFile | undefined> {
        try {
            return await this.getMeta(id);
        } catch (error: unknown) {
            if (isMetaNotFound(error)) {
                return undefined;
            }

            throw error;
        }
    }

    /**
     * {@link BaseStorage.findMeta} for an ID that is the stored name itself when it has no metadata.
     * @param id File ID of the upload.
     * @returns The metadata, or `undefined` when there is none.
     * @throws {UploadError} INVALID_FILE_NAME when an ID without metadata leaves its folder
     */
    protected async findMetaOrSafeId(id: string): Promise<TFile | undefined> {
        const meta = await this.findMeta(id);

        if (meta === undefined) {
            this.assertStaysInFolder(id);
        }

        return meta;
    }

    /**
     * The upload when a `move` has nothing to do because `destination` is its own ID. Called before a
     * `move` changes anything: one that copies an object onto itself would then delete the only copy.
     * @param name Source file name/ID of the move.
     * @param destination Destination of the move.
     * @returns The upload, or `undefined` when there is something to move.
     * @throws {UploadError} INVALID_FILE_NAME when `destination` can be another spelling of the ID or the
     * stored name, FILE_NOT_FOUND when it is the ID of an upload without metadata
     */
    protected async findUnmoved(name: string, destination: string): Promise<TFile | undefined> {
        if (name === destination) {
            return this.getMeta(name);
        }

        const meta = await this.findMeta(name);

        if (canBeSameName(name, destination) || canBeSameName(meta?.name ?? name, destination)) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `"${destination}" can be the same file as "${name}"`);
        }

        return undefined;
    }

    /**
     * The unfinished upload a `create` under `id` resumes. A completed one is not resumed: the
     * create starts a fresh upload that replaces it, so re-uploading a key stores the new content.
     * @param id File ID of the upload.
     * @returns The unfinished upload's metadata, or `undefined` when there is none to resume.
     */
    protected async findResumable(id: string): Promise<TFile | undefined> {
        const meta = await this.findMeta(id);

        return meta?.status === "completed" ? undefined : meta;
    }

    /**
     * The name an upload is stored under: the one its metadata records (a custom `filename` differs
     * from the ID), or the ID itself for an object without metadata.
     * @param id File ID of the upload.
     * @returns The stored name.
     * @throws {UploadError} INVALID_FILE_NAME when an ID without metadata leaves its folder
     */
    protected async storedName(id: string): Promise<string> {
        const meta = await this.findMetaOrSafeId(id);

        return meta?.name ?? id;
    }

    /**
     * {@link BaseStorage.storedName} for a read: an expired upload answers GONE instead of being served.
     * @param id File ID of the upload.
     * @returns The stored name.
     * @throws {UploadError} If the upload has expired (ERRORS.GONE), or an ID without metadata leaves its folder (INVALID_FILE_NAME).
     */
    protected async readableName(id: string): Promise<string> {
        const meta = await this.findMetaOrSafeId(id);

        if (meta !== undefined) {
            await this.checkIfExpired(meta);
        }

        return meta?.name ?? id;
    }

    /**
     * Retrieves upload metadata by file ID.
     * @param id File ID to retrieve metadata for.
     * @returns Promise resolving to the file metadata object.
     * @throws {UploadError} If the file metadata cannot be found (ERRORS.FILE_NOT_FOUND). Any other
     * failure of the meta storage is rethrown as-is, so it never reads as a missing upload.
     * @remarks Caches the retrieved metadata for faster subsequent access. With `ifMatch` (an exact
     * read, only set by the `Files` facade on adapters declaring `conditionalSupport.read`) it
     * answers only for the expected generation, see {@link BaseStorage.currentETag}.
     */
    public async getMeta(id: string, options?: ConditionalOptions & OperationOptions): Promise<TFile> {
        let copy: TFile;

        try {
            const file = await this.meta.get(id);

            this.cache.set(file.id, file);

            copy = { ...file };

            // Keep the version the record was read at, so saving the copy can be conditional.
            setMetaVersion(copy, getMetaVersion(file));
        } catch (error: unknown) {
            // A missing upload is an answer, not a failure to report.
            if (isMetaNotFound(error)) {
                return throwErrorCode(ERRORS.FILE_NOT_FOUND);
            }

            await this.onError(this.normalizeError(error instanceof Error ? error : new Error(String(error))));

            throw error;
        }

        if (options?.ifMatch !== undefined) {
            assertCondition(await this.currentETag(copy, options), { ifMatch: options.ifMatch });
        }

        return copy;
    }

    /**
     * The ETag of the object an upload record describes, as the conditional checks see it. Defaults
     * to the ETag the record stores; adapters whose records may be stale (another client can write
     * the object) override this to ask the object itself.
     * @param file Upload record.
     * @param _options Per-call signal/timeout/retries.
     * @returns The current ETag, or `undefined` when nothing is stored.
     */
    // eslint-disable-next-line class-methods-use-this
    protected async currentETag(file: TFile, _options?: OperationOptions): Promise<string | undefined> {
        return file.ETag;
    }

    /**
     * The ETag of the object stored under `name`, as {@link BaseStorage.statObject} reports it.
     * @param name Key of the object.
     * @param options Per-call signal/timeout/retries.
     * @returns The ETag, or `undefined` when nothing is stored.
     */
    protected async storedETag(name: string, options?: OperationOptions): Promise<string | undefined> {
        const object = await this.statObject(name, options);

        return object?.etag;
    }

    /**
     * Park the record of a conditional upload until its commit (see {@link BaseStorage.takeConditional}).
     * @param file Record of the conditional upload.
     * @throws {UploadError} FILE_LOCKED when another conditional upload of the same id is in flight
     */
    protected parkConditional(file: TFile): void {
        if (this.pendingConditional.has(file.id)) {
            throwErrorCode(ERRORS.FILE_LOCKED, `A conditional upload of ${file.id} is already in progress`);
        }

        this.pendingConditional.set(file.id, file);
    }

    /**
     * Take back the parked record of a conditional upload.
     * @param id File ID of the upload.
     * @returns The record, or `undefined` when `id` has no conditional upload in flight.
     */
    protected takeConditional(id: string, options?: ConditionalOptions): TFile | undefined {
        // Only a write that carries the predicate may commit a parked conditional upload: an
        // unconditional writer racing for the same key must not commit it without the check.
        if (!hasCondition(options)) {
            return undefined;
        }

        const file = this.pendingConditional.get(id);

        this.pendingConditional.delete(id);

        return file;
    }

    /**
     * Checks if a file has expired and deletes it if so.
     * @param file File object to check for expiration.
     * @returns Promise resolving to the file object if not expired.
     * @throws {UploadError} If the file has expired (ERRORS.GONE).
     * @remarks If the file is expired, it is automatically deleted and the metadata is removed.
     */
    public async checkIfExpired(file: TFile): Promise<TFile> {
        if (isExpired(file)) {
            // Fire-and-forget deletion operations
            this.delete(file).catch(() => undefined);
            this.deleteMeta(file.id).catch(() => undefined);

            return throwErrorCode(ERRORS.GONE);
        }

        return file;
    }

    /**
     * Searches for and purges expired uploads.
     * @param maxAge Maximum age of files to keep (files older than this will be purged).
     * Can be a number (milliseconds) or string (e.g., "1h", "30m", "7d").
     * If not provided, uses the expiration.maxAge from configuration.
     * @returns Promise resolving to a list of purged files.
     * @remarks
     * Errors during individual file deletions are logged but do not stop the purge process.
     * Files with corrupted metadata are skipped with a warning.
     * Only uploads with metadata are deleted, aged by it: rolling expiration if configured (based on
     * modifiedAt) or fixed expiration (based on createdAt), either prolonged by a later `expiredAt`
     * (an `update` with a `ttl`), so purge never deletes an upload {@link BaseStorage.checkIfExpired} keeps.
     */
    public async purge(maxAge?: number | string): Promise<PurgeList> {
        return this.instrumentOperation("purge", async () => {
            const maxAgeMs = toMilliseconds(maxAge || this.expiration?.maxAge);
            const purged = { items: [], maxAgeMs } as PurgeList;

            if (maxAgeMs) {
                const before = Date.now() - maxAgeMs;
                const configuredMaxAgeMs = toMilliseconds(this.expiration?.maxAge);
                const time = (value: unknown): number => Number(new Date(value as number | string));
                // An upload lives until its expiredAt: rolling expiration moves it on every save (see
                // updateTimestamps), and a ttl moves it in either mode. Aged as if last active at
                // expiredAt minus maxAge.
                const lastActive = (item: TFile): number => {
                    const lastSave = item.expiredAt && configuredMaxAgeMs ? time(item.expiredAt) - configuredMaxAgeMs : 0;

                    return Math.max(time((this.expiration?.rolling && item.modifiedAt) || item.createdAt), lastSave);
                };

                for (const { id } of await this.listUploads()) {
                    try {
                        // Only uploads: `listUploads` may fall back to `list`, which yields any stored
                        // object, and `delete` removes some of those. The age comes from the metadata
                        // too, as a listing may carry no dates.
                        const file = await this.findMeta(id);

                        if (file === undefined || lastActive(file) >= before) {
                            continue;
                        }

                        const deleted = await this.delete({ id });

                        purged.items.push({ ...deleted, ...file });
                    } catch (error: unknown) {
                        // If delete fails (e.g., corrupted metadata, file already deleted),
                        // log the error but continue purging other files
                        this.logger?.warn(`Failed to delete file ${id} during purge: ${error instanceof Error ? error.message : String(error)}`);
                    }
                }

                if (purged.items.length > 0) {
                    this.logger?.info(`Purge: removed ${purged.items.length} uploads`);
                    // Record purge count as a gauge
                    this.metrics.gauge("storage.operations.purge.items_count", purged.items.length, {
                        storage: this.constructor.name.toLowerCase().replace("storage", ""),
                    });
                }
            }

            return purged;
        });
    }

    /**
     * Uploads {@link BaseStorage.purge} checks for expiry, by upload id: the records of the meta
     * storage, or {@link BaseStorage.list} when it can't enumerate them. `list` yields stored names,
     * which differ from the upload ids under a custom `filename`, and often no `createdAt`.
     */
    protected async listUploads(): Promise<TFile[]> {
        return (await this.meta.list()) ?? this.list();
    }

    /**
     * Gets an uploaded file by ID.
     * @param query File query containing the file ID to retrieve.
     * @param query.id File ID to retrieve.
     * @param options Optional per-call signal/timeout/retries.
     * @returns Promise resolving to the file data including content.
     * @throws {UploadError} If the file cannot be found (ERRORS.FILE_NOT_FOUND) or has expired (ERRORS.GONE).
     * @remarks This method loads the entire file content into memory. For large files, use getStream() instead.
     */
    public abstract get({ id }: FileQuery, options?: ConditionalOptions & OperationOptions): Promise<TFileReturn>;

    /**
     * Gets an uploaded file as a readable stream for efficient large file handling.
     * @param query File query containing the file ID to stream.
     * @param query.id File ID to stream.
     * @param options Optional per-call signal/timeout/retries (and, on range-capable adapters, a `range`).
     * @returns Promise resolving to an object containing the stream, headers, and size.
     * @throws {UploadError} If the file cannot be found (ERRORS.FILE_NOT_FOUND) or has expired (ERRORS.GONE).
     * @remarks
     * Default implementation falls back to get() and creates a stream from the buffer.
     * Storage implementations should override this for better streaming performance.
     * Headers include Content-Type, Content-Length, ETag, and Last-Modified.
     */
    public async getStream({ id }: FileQuery, options?: OperationOptions): Promise<{ headers?: Record<string, string>; size?: number; stream: Readable }> {
        return this.instrumentOperation("getStream", async () => {
            // Default implementation falls back to get() and creates a stream from the buffer
            // Storage implementations can override this for better streaming performance
            const file = await this.get({ id }, options);
            const stream = Readable.from(file.content);

            return {
                headers: {
                    "Content-Length": String(file.size),
                    "Content-Type": file.contentType,
                    ...(file.ETag && { ETag: file.ETag }),
                    ...(file.modifiedAt && { "Last-Modified": toHttpDate(file.modifiedAt) }),
                },
                size: typeof file.size === "number" ? file.size : undefined,
                stream,
            };
        });
    }

    /**
     * Retrieves a list of uploaded files.
     * @param _limit Maximum number of files to return (default: 1000).
     * @returns Promise resolving to an array of file metadata objects.
     * @throws {Error} If not implemented by the storage backend.
     * @remarks Storage implementations must override this method.
     */
    public async list(_limit = 1000, _options?: OperationOptions): Promise<TFile[]> {
        return this.instrumentOperation("list", async () => {
            throw new Error("Not implemented");
        });
    }

    /**
     * Directory-style listing: collapse keys that share a path segment into common prefixes,
     * server-side, instead of returning every object. Adapters that can push the `delimiter` down to
     * the provider (S3 family, GCS, Azure) override this and set
     * {@link BaseStorage.supportsDelimiter} to `true`; the default throws so the `Files` facade knows
     * to fall back to synthesizing the view from {@link BaseStorage.list}.
     * @param _options Listing options — `delimiter` (required), plus optional `prefix`/`limit` and the usual per-call signal/timeout/retries.
     * @returns Direct-child files and the common prefixes one delimiter level below `prefix`.
     * @throws {UploadError} `METHOD_NOT_ALLOWED` when the adapter has no native delimiter support.
     */
    public async listDirectory(
        _options?: OperationOptions & { delimiter: string; limit?: number; prefix?: string },
    ): Promise<{ files: TFile[]; prefixes: string[] }> {
        return throwErrorCode(ERRORS.METHOD_NOT_ALLOWED, `${this.constructor.name} does not implement listDirectory()`);
    }

    /**
     * Updates file metadata with user-provided key-value pairs.
     * @param query File query containing the file ID to update.
     * @param query.id File ID to update.
     * @param metadata Partial file object containing fields to update.
     * @returns Promise resolving to the updated file object.
     * @throws {UploadError} If the file cannot be found (ERRORS.FILE_NOT_FOUND).
     * @remarks
     * Supports TTL (time-to-live) option: if metadata contains a 'ttl' field,
     * it will be converted to an 'expiredAt' timestamp.
     * TTL can be a number (milliseconds) or string (e.g., "1h", "30m", "7d").
     */
    public async update({ id }: FileQuery, metadata: Partial<File>): Promise<TFile> {
        return this.instrumentOperation("update", async () => {
            const file = await this.getMeta(id);

            // Handle TTL option in metadata
            const processedMetadata = { ...metadata };

            if ("ttl" in processedMetadata && processedMetadata.ttl !== undefined) {
                const ttlValue = processedMetadata.ttl;
                const ttlMs = typeof ttlValue === "string" ? toMilliseconds(ttlValue) : ttlValue;

                if (ttlMs !== undefined) {
                    processedMetadata.expiredAt = Date.now() + (ttlMs as number);
                }

                delete (processedMetadata as Record<string, unknown>).ttl;
            }

            processedMetadata.metadata &&= withRecordedChunks(processedMetadata.metadata, file);

            updateMetadata(file as File, processedMetadata);

            await this.saveUpdate(file);

            const updatedFile = { ...file, status: "updated" } as TFile;

            await this.onUpdate(updatedFile);

            return updatedFile;
        });
    }

    /**
     * Creates a new upload and saves its metadata.
     * @param file File initialization configuration.
     * @param options Optional per-call signal/timeout/retries.
     * @returns Promise resolving to the created file object.
     */
    public abstract create(file: FileInit, options?: ConditionalOptions & OperationOptions): Promise<TFile>;

    /**
     * Writes part and/or returns status of an upload.
     * @param part File part, query, or full file object to write.
     * @param options Optional per-call signal/timeout/retries.
     * @returns Promise resolving to the updated file object.
     */
    public abstract write(part: FilePart | FileQuery | TFile, options?: ConditionalOptions & OperationOptions): Promise<TFile>;

    /**
     * Deletes an upload and its metadata.
     * @param query File query containing the file ID to delete.
     * @param query.id File ID to delete.
     * @param options Optional per-call signal/timeout/retries.
     * @returns Promise resolving to the deleted file object with status: "deleted".
     * @throws {UploadError} If the file metadata cannot be found.
     */
    public abstract delete(query: FileQuery, options?: ConditionalOptions & OperationOptions): Promise<TFile>;

    /**
     * Deletes an upload this storage created. Unlike {@link BaseStorage.delete}, which some
     * providers apply to any object stored under a key, an ID without upload metadata is refused:
     * it may name an object the upload routes never created.
     * @param id File ID of the upload.
     * @param options Optional per-call signal/timeout/retries.
     * @returns The deleted file.
     * @throws {UploadError} FILE_NOT_FOUND when the ID has no upload metadata.
     */
    public async deleteUpload(id: string, options?: OperationOptions): Promise<TFile> {
        if ((await this.findMeta(id)) === undefined) {
            return throwErrorCode(ERRORS.FILE_NOT_FOUND);
        }

        return this.delete({ id }, options);
    }

    /**
     * {@link BaseStorage.deleteBatch} for uploads this storage created: IDs without upload metadata
     * fail as not found instead of being deleted (see {@link BaseStorage.deleteUpload}).
     * @param ids File IDs of the uploads.
     * @param options Optional per-call signal/timeout/retries.
     * @returns The deleted files and the failures, untracked IDs first.
     */
    public async deleteUploads(ids: string[], options?: OperationOptions): Promise<BatchOperationResponse<TFile>> {
        const metas = await runConcurrent(ids, async (id) => this.findMeta(id), { concurrency: BATCH_CONCURRENCY, stopOnError: true });
        const failure = metas.find((result) => result?.status === "rejected");

        if (failure?.status === "rejected") {
            throw failure.reason;
        }

        const isKnown = (index: number): boolean => (metas[index] as PromiseFulfilledResult<TFile | undefined>).value !== undefined;
        const known = ids.filter((_, index) => isKnown(index));
        const untracked = ids
            .filter((_, index) => !isKnown(index))
            .map((id) => {
                return { error: "File not found", id };
            });
        const deleted = known.length > 0 ? await this.deleteBatch(known, options) : { failed: [], failedCount: 0, successful: [], successfulCount: 0 };

        return {
            failed: [...untracked, ...deleted.failed],
            failedCount: untracked.length + deleted.failedCount,
            successful: deleted.successful,
            successfulCount: deleted.successfulCount,
        };
    }

    /**
     * Replaces the upload `id` with the bytes `write` stores, keeping the old file until the new one
     * is complete. `write` stores the replacement under a staging upload (`create`d from `config`
     * under a fresh id); only once it completed is it committed over `id` by
     * {@link BaseStorage.commitReplacement}. A failing `write` (the client breaking off, the
     * provider failing) deletes the staging upload and leaves `id` untouched. A staging upload a
     * crashed process leaves behind is an ordinary unfinished upload, which `purge` removes once it expires.
     * @param id File ID of the upload to replace.
     * @param config The replacement, validated like a new upload under `id`.
     * @param write Stores the replacement's bytes under the staging upload's id.
     * @returns The replaced upload.
     */
    public async replaceUpload(id: string, config: FileInit, write: (stagingId: string) => Promise<TFile>): Promise<TFile> {
        return this.instrumentOperation("replaceUpload", async () => {
            await this.validateInit({ ...config, id });

            // Dots never appear in generated ids nor in ids a client may choose with PUT, so the
            // staging id collides with no upload and can't be addressed through the handlers.
            const stagingId = `${nanoid()}.replace`;

            // A `filename` that ignores the id would stage the replacement over the live file.
            if (this.nameOf({ ...config, id: stagingId }) === this.nameOf({ ...config, id })) {
                throwErrorCode(ERRORS.FILE_CONFLICT, "The `filename` option names the replacement like the file it replaces; it must depend on the id");
            }

            const staging = await this.create({ ...config, id: stagingId });
            let staged: TFile;

            try {
                staged = await write(staging.id);

                if (staged.status !== "completed") {
                    throwErrorCode(ERRORS.FILE_CONFLICT, "The replacement ended before all of its bytes were stored");
                }
            } catch (error: unknown) {
                await this.deleteUpload(staging.id).catch(() => undefined);

                throw error;
            }

            let replaced: TFile;

            try {
                replaced = await this.commitReplacement(id, config, staged);
            } catch (error: unknown) {
                // The swap may have removed the old file already: keep the staged replacement, the
                // only complete copy left. It is an ordinary upload, which purge removes once expired.
                this.logger?.error(`Replacing ${id} failed; the replacement is kept as upload ${staging.id}`);

                throw error;
            }

            // Gone already when an override moved it into place.
            await this.deleteUpload(staging.id).catch(() => undefined);

            return replaced;
        });
    }

    /**
     * Puts a completed staging upload in place of the upload `id`, for {@link BaseStorage.replaceUpload}.
     * The default copies it through the adapter: it deletes `id`, creates it anew from `config` and
     * writes the staged bytes. Only a provider failure during that copy can lose the old file; the
     * client's body is fully stored by then. Adapters that can swap an object in one step override it.
     * @param id File ID of the upload to replace.
     * @param config The replacement.
     * @param staged The completed staging upload; {@link BaseStorage.replaceUpload} deletes it once
     * this succeeded, and keeps it when this fails (it may be the only complete copy left).
     * @returns The replaced upload.
     */
    protected async commitReplacement(id: string, config: FileInit, staged: TFile): Promise<TFile> {
        const { size, stream } = await this.getStream({ id: staged.id });

        await this.delete({ id });

        const created = await this.create({ ...config, id });

        return this.write({ body: stream, contentLength: size ?? staged.size, id: created.id, start: 0 });
    }

    /**
     * Copies an upload file to a new location.
     * @param name Source file name/ID.
     * @param destination Destination file name/ID.
     * @param options Optional copy options including storage class plus per-call signal/timeout/retries.
     * @returns Promise resolving to the copied file object.
     * @throws {UploadError} If the source file cannot be found.
     */
    public abstract copy(name: string, destination: string, options?: CopyConditionalOptions & OperationOptions & { storageClass?: string }): Promise<TFile>;

    /**
     * Moves an upload file to a new location.
     * @param name Source file name/ID.
     * @param destination Destination file name/ID.
     * @param options Optional per-call signal/timeout/retries.
     * @returns Promise resolving to the moved file object.
     * @throws {UploadError} If the source file cannot be found.
     */
    public abstract move(name: string, destination: string, options?: OperationOptions): Promise<TFile>;

    /**
     * Deletes multiple files in a single batch operation.
     * @param ids Array of file IDs to delete.
     * @returns Promise resolving to batch operation response with successful and failed deletions.
     * @remarks
     * Processes up to 50 deletions at the same time.
     * Individual failures do not stop the batch operation.
     * Each deletion is wrapped in error handling to capture failures.
     * Metrics are recorded for the batch operation and individual failures.
     * Returns both successful and failed operations with detailed error information.
     */
    public async deleteBatch(ids: string[], options?: OperationOptions): Promise<BatchOperationResponse<TFile>> {
        const startTime = Date.now();
        const storageType = this.constructor.name.toLowerCase().replace("storage", "");

        this.metrics.increment("storage.operations.batch.delete.count", 1, {
            batch_size: ids.length,
            storage: storageType,
        });

        const successful: TFile[] = [];
        const failed: { error: string; id: string }[] = [];

        const deleteOne = async (id: string): Promise<{ error: string; id: string; success: false } | { file: TFile; id: string; success: true }> => {
            try {
                const file = await this.delete({ id }, options);

                return { file, id, success: true as const };
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : "Delete failed";

                this.metrics.increment("storage.operations.delete.error.count", 1, {
                    error: errorMessage,
                    storage: storageType,
                });

                return { error: errorMessage, id, success: false as const };
            }
        };

        // A repeated id is deleted once and reported each time.
        const uniqueIds = [...new Set(ids)];
        const settled = await runConcurrent(uniqueIds, deleteOne, { concurrency: BATCH_CONCURRENCY, stopOnError: false });
        const results = new Map(uniqueIds.map((id, index) => [id, settled[index] as (typeof settled)[number]]));

        for (const id of ids) {
            const result = results.get(id) as (typeof settled)[number];

            if (result.status === "fulfilled") {
                if (result.value.success) {
                    successful.push(result.value.file);
                } else {
                    failed.push({ error: result.value.error, id: result.value.id });
                }
            } else {
                // Promise rejected - shouldn't happen but handle it
                failed.push({ error: result.reason?.message || "Delete failed", id });
            }
        }

        const duration = Date.now() - startTime;

        this.metrics.timing("storage.operations.batch.delete.duration", duration, {
            batch_size: ids.length,
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.delete.success_count", successful.length, {
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.delete.failed_count", failed.length, {
            storage: storageType,
        });

        return {
            failed,
            failedCount: failed.length,
            successful,
            successfulCount: successful.length,
        };
    }

    /**
     * Copies multiple files in a single batch operation.
     * @param operations Array of copy operations, each containing:
     * source: Source file ID.
     * destination: Destination file ID or path.
     * options: Optional copy options including storage class.
     * @returns Promise resolving to batch operation response with successful and failed copies.
     * @remarks
     * Processes all copies in parallel using Promise.allSettled.
     * Individual failures do not stop the batch operation.
     * Each copy operation is wrapped in error handling to capture failures.
     * Metrics are recorded for the batch operation and individual failures.
     * Returns both successful and failed operations with detailed error information.
     */
    public async copyBatch(operations: { destination: string; options?: { storageClass?: string }; source: string }[]): Promise<BatchOperationResponse<TFile>> {
        const startTime = Date.now();
        const storageType = this.constructor.name.toLowerCase().replace("storage", "");

        this.metrics.increment("storage.operations.batch.copy.count", 1, {
            batch_size: operations.length,
            storage: storageType,
        });

        const successful: TFile[] = [];
        const failed: { error: string; id: string }[] = [];

        // Process all copies in parallel using Promise.allSettled
        const copyPromises = operations.map(async ({ destination, options, source }) => {
            try {
                const copiedFile = await this.copy(source, destination, options);

                return { file: copiedFile, id: destination, success: true as const };
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : "Copy failed";

                this.metrics.increment("storage.operations.copy.error.count", 1, {
                    error: errorMessage,
                    storage: storageType,
                });

                return { error: errorMessage, id: destination, success: false as const };
            }
        });

        const results = await Promise.allSettled(copyPromises);

        for (const result of results) {
            if (result.status === "fulfilled") {
                if (result.value.success && result.value.file) {
                    successful.push(result.value.file);
                } else {
                    failed.push({ error: result.value.error || "Copy failed", id: result.value.id });
                }
            } else {
                // Promise rejected - shouldn't happen but handle it
                failed.push({ error: result.reason?.message || "Copy failed", id: "" });
            }
        }

        const duration = Date.now() - startTime;

        this.metrics.timing("storage.operations.batch.copy.duration", duration, {
            batch_size: operations.length,
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.copy.success_count", successful.length, {
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.copy.failed_count", failed.length, {
            storage: storageType,
        });

        return {
            failed,
            failedCount: failed.length,
            successful,
            successfulCount: successful.length,
        };
    }

    /**
     * Moves multiple files in a single batch operation.
     * @param operations Array of move operations, each containing:
     * source: Source file ID.
     * destination: Destination file ID or path.
     * @returns Promise resolving to batch operation response with successful and failed moves.
     * @remarks
     * Processes all moves in parallel using Promise.allSettled.
     * Individual failures do not stop the batch operation.
     * Each move operation is wrapped in error handling to capture failures.
     * Metrics are recorded for the batch operation and individual failures.
     * Returns both successful and failed operations with detailed error information.
     */
    public async moveBatch(operations: { destination: string; source: string }[]): Promise<BatchOperationResponse<TFile>> {
        const startTime = Date.now();
        const storageType = this.constructor.name.toLowerCase().replace("storage", "");

        this.metrics.increment("storage.operations.batch.move.count", 1, {
            batch_size: operations.length,
            storage: storageType,
        });

        const successful: TFile[] = [];
        const failed: { error: string; id: string }[] = [];

        // Process all moves in parallel using Promise.allSettled
        const movePromises = operations.map(async ({ destination, source }) => {
            try {
                // Move the file - move() returns the moved file
                const movedFile = await this.move(source, destination);

                return { file: movedFile, id: destination, success: true as const };
            } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : "Move failed";

                this.metrics.increment("storage.operations.move.error.count", 1, {
                    error: errorMessage,
                    storage: storageType,
                });

                return { error: errorMessage, id: destination, success: false as const };
            }
        });

        const results = await Promise.allSettled(movePromises);

        for (const result of results) {
            if (result.status === "fulfilled") {
                if (result.value.success && result.value.file) {
                    successful.push(result.value.file);
                } else {
                    failed.push({ error: result.value.error || "Move failed", id: result.value.id });
                }
            } else {
                // Promise rejected - shouldn't happen but handle it
                failed.push({ error: result.reason?.message || "Move failed", id: result.reason?.id || "" });
            }
        }

        const duration = Date.now() - startTime;

        this.metrics.timing("storage.operations.batch.move.duration", duration, {
            batch_size: operations.length,
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.move.success_count", successful.length, {
            storage: storageType,
        });

        this.metrics.gauge("storage.operations.batch.move.failed_count", failed.length, {
            storage: storageType,
        });

        return {
            failed,
            failedCount: failed.length,
            successful,
            successfulCount: successful.length,
        };
    }

    /**
     * Prevent upload from being accessed by multiple requests.
     * Returns a unique token that must be passed back to `unlock()` so a caller whose lock TTL'd
     * out cannot accidentally release a newly-acquired lock held by another request.
     */

    protected async lock(key: string): Promise<string> {
        // Avoid materializing every lock key on the hot upload path: `has`/`size` answer both
        // questions in O(1) without the per-acquisition array allocation `[...keys()]` incurred.
        if (this.locker.has(key)) {
            return throwErrorCode(ERRORS.FILE_LOCKED);
        }

        if (this.config.concurrency && typeof this.config.concurrency === "number" && this.config.concurrency <= this.locker.size) {
            return throwErrorCode(ERRORS.STORAGE_BUSY);
        }

        return this.locker.lock(key);
    }

    protected async unlock(key: string, token?: string): Promise<void> {
        if (token === undefined) {
            // Legacy path: delete unconditionally. Newer callers should pass the token returned by lock().
            // The renewal timer of the deleted lock stops on its next tick.
            this.locker.delete(key);

            return;
        }

        this.locker.unlock(key, token);
    }

    /**
     * Run a function while holding the lock for `key`. The lock is released even if `fn` throws,
     * and only released when the caller still owns the lock (token-verified). Public so that
     * handlers can serialize cross-call read-modify-write sequences on the same upload (e.g.
     * appending to `_chunks` during chunked PATCH).
     */
    public async withLock<R>(key: string, function_: () => Promise<R>): Promise<R> {
        const token = await this.lock(key);

        try {
            return await function_();
        } finally {
            await this.unlock(key, token);
        }
    }

    /**
     * Claims upload `id` for one writer across processes sharing the meta store: a claim token
     * ({@link WRITE_CLAIM_KEY}) is saved with a compare-and-swap against the record just read. Call
     * it before reading the state a write depends on (e.g. a TUS offset); while the claim holds,
     * no other claimant gets in, so that state can only change through the claimant.
     *
     * The claim expires LOCK_TTL_MS after its last renewal, so a crashed holder blocks nobody for
     * long; a live holder renews it until it releases it, at most LOCK_MAX_HOLD_MS.
     *
     * Without conditional saves in the meta store (or a store that gives no version), nothing is
     * claimed, and writers are only serialized within one process.
     * @param id Upload ID
     * @returns Releases the claim; never throws
     * @throws {UploadError} FILE_LOCKED when another writer holds a live claim or wins the race to it;
     * FILE_NOT_FOUND when there is no such upload
     */
    public async claimWrite(id: string): Promise<() => Promise<void>> {
        const noop = async (): Promise<void> => undefined;

        if (!this.meta.supportsConditionalSave) {
            return noop;
        }

        const token = nanoid();
        const startedAt = Date.now();
        const isMine = (file: TFile): boolean => (file.metadata?.[WRITE_CLAIM_KEY] as { token?: string } | undefined)?.token === token;
        const save = async (file: TFile, claim: Record<string, unknown> | undefined): Promise<boolean> => {
            const version = getMetaVersion(file);
            const { [WRITE_CLAIM_KEY]: _previous, ...metadata } = file.metadata ?? {};

            if (claim !== undefined) {
                metadata[WRITE_CLAIM_KEY] = claim;
            }

            return version !== undefined && (await this.meta.saveIfVersion(id, { ...file, metadata }, version)) !== undefined;
        };

        let stored: TFile;

        try {
            stored = await this.meta.get(id);
        } catch (error: unknown) {
            if (isMetaNotFound(error)) {
                return throwErrorCode(ERRORS.FILE_NOT_FOUND);
            }

            throw error;
        }

        if (getMetaVersion(stored) === undefined) {
            return noop;
        }

        const held = stored.metadata?.[WRITE_CLAIM_KEY] as { expiresAt?: unknown } | undefined;

        if ((typeof held?.expiresAt === "number" && held.expiresAt > startedAt) || !(await save(stored, { expiresAt: startedAt + LOCK_TTL_MS, token }))) {
            return throwErrorCode(ERRORS.FILE_LOCKED, `Upload ${id} is being written by another request`);
        }

        // A lost renewal (the record changed meanwhile) is retried on the next tick.
        const renewal = setInterval(() => {
            if (Date.now() - startedAt > LOCK_MAX_HOLD_MS) {
                clearInterval(renewal);

                return;
            }

            this.meta
                .get(id)
                .then(async (file) => isMine(file) && save(file, { expiresAt: Date.now() + LOCK_TTL_MS, token }))
                .catch(() => undefined);
        }, LOCK_TTL_MS / 3);

        renewal.unref();

        return async () => {
            clearInterval(renewal);

            try {
                for (let attempt = 1; attempt <= CONDITIONAL_SAVE_ATTEMPTS; attempt += 1) {
                    const file = await this.meta.get(id);

                    if (!isMine(file) || (await save(file, undefined))) {
                        return;
                    }
                }
            } catch {
                // Gone, or the store failing: the claim expires on its own.
            }
        };
    }

    /**
     * Guards adapters that can only store an object in one request. Without it, a chunked or
     * resumable upload (e.g. TUS with a chunk size) stores its first chunk as the whole file
     * and reports the upload as completed, silently losing the rest of the data.
     *
     * Call it twice: before buffering the body (without `received`, so the declared
     * `part.contentLength` is checked and a doomed body is never read), and again after
     * buffering with the real byte count.
     * @param part The part being written
     * @param file The upload it belongs to
     * @param received Number of bytes this write carries; defaults to the declared `part.contentLength`
     * @throws {UploadError} METHOD_NOT_ALLOWED when the write isn't the whole file
     */
    protected assertWholeFileWrite(part: { contentLength?: number; start?: number }, file: TFile, received: number | undefined = part.contentLength): void {
        const expected = typeof file.size === "number" && !Number.isNaN(file.size) ? file.size : undefined;

        if ((part.start ?? 0) > 0 || (expected !== undefined && received !== undefined && received < expected)) {
            throwErrorCode(
                ERRORS.METHOD_NOT_ALLOWED,
                `${this.constructor.name} does not support chunked or resumable uploads; send the whole file in a single request.`,
            );
        }
    }

    /**
     * Guards adapters that append parts strictly in order (S3 parts, Azure blocks, GCS resumable
     * sessions): a part must start exactly where the stored upload ends, otherwise it would leave
     * a gap in, or overlap, the assembled object.
     * @param part The part being written
     * @param file The upload it belongs to
     * @throws {UploadError} FILE_CONFLICT when `part.start` differs from `file.bytesWritten`
     */
    // eslint-disable-next-line class-methods-use-this
    protected assertContiguousWrite(part: { start?: number }, file: TFile): void {
        if (part.start !== (Number(file.bytesWritten) || 0)) {
            throwErrorCode(ERRORS.FILE_CONFLICT);
        }
    }

    protected isUnsupportedChecksum(algorithm = ""): boolean {
        return !!algorithm && !this.checksumTypes.includes(algorithm);
    }

    protected startAutoPurge(purgeInterval: number): void {
        if (purgeInterval >= 2_147_483_647) {
            throw new Error("“purgeInterval” must be less than 2147483647 ms");
        }

        this.autoPurgeTimer = setInterval(() => {
            this.purge().catch((error) => this.logger?.error(error));
        }, purgeInterval);

        // Don't let the purge timer keep an otherwise-idle process (or a
        // short-lived/serverless invocation) alive.
        this.autoPurgeTimer.unref?.();
    }

    /**
     * Stops the auto-purge interval started by {@link startAutoPurge}, if any.
     * Safe to call multiple times. Call this to release a storage instance that
     * was constructed with `expiration.purgeInterval` so it can be garbage
     * collected and the event loop can drain.
     */
    public stopAutoPurge(): void {
        if (this.autoPurgeTimer) {
            clearInterval(this.autoPurgeTimer);
            this.autoPurgeTimer = undefined;
        }
    }

    /**
     * Releases resources held by this storage instance (currently the auto-purge
     * timer). Provided so callers and the `Files` facade can tear a storage down
     * deterministically.
     */
    public async close(): Promise<void> {
        this.stopAutoPurge();
    }

    protected updateTimestamps(file: TFile): TFile {
        file.createdAt ??= new Date().toISOString();

        const maxAgeMs = toMilliseconds(this.expiration?.maxAge);

        if (maxAgeMs && this.expiration?.rolling) {
            // Rolling: every save extends the expiry, never shortening a longer one set explicitly (ttl).
            file.expiredAt = Math.max(Date.now() + maxAgeMs, file.expiredAt ? +new Date(file.expiredAt) : 0);
        } else if (maxAgeMs && !file.expiredAt) {
            file.expiredAt = +new Date(file.createdAt) + maxAgeMs;
        }

        return file;
    }

    /**
     * Backend-resolved retry configuration that {@link runOperation} layers
     * per-call overrides on top of. Defaults to the `retryConfig` option;
     * subclasses that build their own `RetryConfig` (S3, Azure, Netlify, …)
     * override this. Unset options fall back to the retry engine's defaults.
     */
    protected getRetryConfig(): RetryConfig | undefined {
        return this.genericConfig.retryConfig;
    }

    /**
     * Runs a backend SDK call with per-operation cancellation, timeout and
     * retry handling.
     *
     * The provided `signal` is the merge of the caller's `options.signal` and
     * a fresh per-attempt `options.timeout` deadline (via `AbortSignal.any` /
     * `AbortSignal.timeout`). Pass it to the underlying SDK so the provider
     * request is actually cancelled rather than merely abandoned.
     *
     * Aborted or timed-out calls are never retried. Pass
     * `{ replayable: false }` for operations whose body is a one-shot stream —
     * a consumed `Readable`/`ReadableStream` cannot be safely re-sent, so the
     * retry count is forced to zero.
     * @param options Per-call overrides (`signal`, `timeout`, `retries`).
     * @param function_ Receives the merged abort signal for the attempt.
     * @param operationConfig `replayable: false` disables retries for non-replayable bodies.
     */
    protected runOperation<T>(
        options: OperationOptions | undefined,
        function_: (signal: AbortSignal | undefined) => Promise<T>,
        operationConfig?: { replayable?: boolean },
    ): Promise<T> {
        let perCall: RetryConfig | undefined;

        if (typeof options?.retries === "number") {
            perCall = { maxRetries: options.retries };
        } else if (options?.retries) {
            perCall = options.retries;
        }

        const base = this.getRetryConfig();
        const retryConfig: RetryConfig = { ...base, ...perCall };

        // A per-call onRetry (the Files facade's `hooks.onRetry` rides on one) adds to the adapter's
        // `retryConfig.onRetry` instead of replacing it.
        const baseOnRetry = base?.onRetry;
        const perCallOnRetry = perCall?.onRetry;

        if (baseOnRetry && perCallOnRetry && baseOnRetry !== perCallOnRetry) {
            retryConfig.onRetry = (attempt, error) => {
                baseOnRetry(attempt, error);
                perCallOnRetry(attempt, error);
            };
        }

        // A consumed stream body cannot be replayed; a retry would re-send an
        // already-drained source and silently upload truncated/empty data.
        if (operationConfig?.replayable === false) {
            retryConfig.maxRetries = 0;
        }

        // Instance-level defaults are combined with the per-call options:
        // the default signal is merged (either source aborts), while a
        // per-call timeout — including `0`/negative to explicitly disable —
        // takes precedence over the instance default.
        const callerSignals: AbortSignal[] = [];

        if (this.genericConfig.defaultSignal) {
            callerSignals.push(this.genericConfig.defaultSignal);
        }

        if (options?.signal) {
            callerSignals.push(options.signal);
        }

        let callerSignal: AbortSignal | undefined;

        if (callerSignals.length === 1) {
            [callerSignal] = callerSignals;
        } else if (callerSignals.length > 1) {
            callerSignal = AbortSignal.any(callerSignals);
        }

        const requestedTimeout = typeof options?.timeout === "number" ? options.timeout : this.genericConfig.defaultTimeout;
        const timeoutMs = typeof requestedTimeout === "number" && requestedTimeout > 0 ? requestedTimeout : undefined;

        // Never retry once the caller's signal is aborted, or once an attempt
        // has been normalized to an AbortError (caller cancel or per-attempt
        // timeout). Layered over (not replacing) any user shouldRetry.
        const userShouldRetry = retryConfig.shouldRetry;

        retryConfig.shouldRetry = (error: unknown): boolean | undefined => {
            if (callerSignal?.aborted) {
                return false;
            }

            if (error instanceof Error && error.name === "AbortError") {
                return false;
            }

            // Defer (undefined) when no user predicate is set so the retry engine's
            // built-in heuristics still apply; an aborted call already returned false
            // above, so it can never be resurrected by those heuristics.
            return userShouldRetry ? userShouldRetry(error) : undefined;
        };

        const toAbortError = (cause: unknown): Error => {
            if (cause instanceof Error && cause.name === "AbortError") {
                return cause;
            }

            const message = cause instanceof Error && cause.message ? cause.message : "The operation was aborted";
            const aborted = new Error(message, { cause });

            aborted.name = "AbortError";

            return aborted;
        };

        return retry(async () => {
            if (callerSignal?.aborted) {
                throw toAbortError(callerSignal.reason);
            }

            // Fresh per-attempt timeout: each retry gets the full `timeout`
            // budget rather than the leftover after earlier attempts and
            // their backoff sleeps. The caller's signal persists across
            // attempts; the per-attempt deadline does not. The backoff sleep
            // sits outside this closure, so the cleared timer never counts
            // against the next attempt's budget.
            let timer: ReturnType<typeof setTimeout> | undefined;
            let signal: AbortSignal | undefined;

            if (timeoutMs === undefined) {
                signal = callerSignal;
            } else {
                const timeoutController = new AbortController();

                timer = setTimeout(() => {
                    timeoutController.abort(new DOMException(`The operation timed out after ${timeoutMs}ms`, "TimeoutError"));
                }, timeoutMs);

                signal = callerSignal ? AbortSignal.any([callerSignal, timeoutController.signal]) : timeoutController.signal;
            }

            try {
                return await function_(signal);
            } catch (error) {
                // The provider may surface our deadline/cancellation as its own
                // timeout or transport error. Normalize to a non-retryable
                // AbortError so isRetryableError's network heuristics can't
                // resurrect a call the caller already cancelled (or that blew
                // its per-attempt deadline).
                if (signal?.aborted) {
                    throw toAbortError(error);
                }

                throw error;
            } finally {
                if (timer) {
                    clearTimeout(timer);
                }
            }
        }, retryConfig);
    }

    /**
     * Instruments a storage operation with metrics and error tracking.
     * @param operation Operation name (e.g., "create", "delete", "copy").
     * @param function_ The operation function to execute.
     * @param attributes Additional attributes to include in metrics.
     * @returns Promise resolving to the operation result.
     * @throws Re-throws any errors from the operation function.
     * @remarks
     * Records operation count, duration, and error metrics.
     * Tracks file sizes for operations returning file objects.
     * Error metrics include error messages for debugging.
     * All public methods should use this wrapper for consistent instrumentation.
     */
    protected async instrumentOperation<T>(operation: string, function_: () => Promise<T>, attributes?: Record<string, string | number>): Promise<T> {
        const startTime = Date.now();
        const storageType = this.constructor.name.toLowerCase().replace("storage", "");

        const baseAttributes = {
            storage: storageType,
            ...attributes,
        };

        try {
            this.metrics.increment(`storage.operations.${operation}.count`, 1, baseAttributes);

            const result = await function_();

            const duration = Date.now() - startTime;

            this.metrics.timing(`storage.operations.${operation}.duration`, duration, baseAttributes);

            // If result is a file, record file size
            if (result && typeof result === "object" && "size" in result && typeof result.size === "number") {
                this.metrics.gauge("storage.files.size", result.size, {
                    ...baseAttributes,
                    operation,
                });
            }

            return result;
        } catch (error: unknown) {
            const duration = Date.now() - startTime;
            const errorMessage = error instanceof Error ? error.message : "Unknown error";

            this.metrics.timing(`storage.operations.${operation}.duration`, duration, {
                ...baseAttributes,
                error: "true",
            });

            this.metrics.increment(`storage.operations.${operation}.error.count`, 1, {
                ...baseAttributes,
                error: errorMessage,
            });

            throw error;
        }
    }
}
