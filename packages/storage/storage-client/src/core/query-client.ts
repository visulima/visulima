import type { FileHeadMetadata, FileMeta, HeadersResolver, OnBeforeRequest, ReceivedRange } from "./types";

// Only for parsing: lets a relative endpoint go through the same checks as an absolute one.
const PARSE_BASE = "https://relative.invalid";
const ENCODED_SEPARATOR_REGEX = /%2f|%5c/giu;
const DOT_SEGMENT_REGEX = /^(?:\.|%2e){1,2}$/iu;
const QUERY_OR_HASH_REGEX = /[?#]/u;

/**
 * Error response from the API
 */
export interface ApiError {
    error: {
        code: string;
        message: string;
        name?: string;
    };
}

/**
 * Typed error thrown by all fetch helpers. Carries the HTTP `status` and the
 * server-provided machine-readable `code` (from `error.code`) so consumers can
 * distinguish 404 vs 413 vs a network failure without string-matching the
 * message.
 * @example
 * ```ts
 * try {
 *     await fetchFile(url);
 * } catch (error) {
 *     if (error instanceof UploadError && error.status === 404) {
 *         // handle not-found
 *     }
 * }
 * ```
 */
export class UploadError extends Error {
    /** Server-provided machine-readable error code (`error.code`), if any. */
    public readonly code?: string;

    /** HTTP status code, or 0 for a network/transport failure. */
    public readonly status: number;

    public constructor(message: string, options: { code?: string; status?: number } = {}) {
        super(message);

        this.name = "UploadError";
        this.code = options.code;
        this.status = options.status ?? 0;
    }
}

/**
 * Options shared by the fetch helpers. Lets callers forward an `AbortSignal`
 * (e.g. TanStack Query's `signal`) and attach custom/auth headers.
 */
export interface RequestOptions {
    /** Static or dynamically-resolved headers to attach (e.g. `Authorization`). */
    headers?: HeadersResolver;

    /**
     * Per-request hook returning extra headers, given the outgoing request
     * context. Runs after `headers` and merges over it (e.g. to sign a request).
     */
    onBeforeRequest?: OnBeforeRequest;
    /** Abort signal to cancel the request on unmount/refetch. */
    signal?: AbortSignal;
}

/**
 * Resolves a `HeadersResolver` (static object or sync/async factory) to a plain
 * headers object. Returns an empty object when nothing is provided.
 */
export const resolveHeaders = async (headers?: HeadersResolver): Promise<Record<string, string>> => {
    if (!headers) {
        return {};
    }

    if (typeof headers === "function") {
        return headers();
    }

    return headers;
};

/**
 * Resolves the full header set for an outgoing request: the adapter-level
 * `headers` resolver, then the per-request `onBeforeRequest` hook merged on top.
 * The hook receives the already-resolved headers (and request `url` / `method`)
 * so it can sign or augment based on what is about to be sent. Callers that need
 * protocol-required headers to win should spread those last over the result.
 */
export const resolveRequestHeaders = async (
    url: string,
    method: string,
    headers?: HeadersResolver,
    onBeforeRequest?: OnBeforeRequest,
): Promise<Record<string, string>> => {
    const resolved = await resolveHeaders(headers);

    if (!onBeforeRequest) {
        return resolved;
    }

    const hookHeaders = await onBeforeRequest({ headers: resolved, method, url });

    return { ...resolved, ...hookHeaders };
};

/**
 * Parses error response from API into a typed {@link UploadError} that preserves
 * the HTTP status and the server-provided `error.code`.
 */
export const parseApiError = async (response: Response): Promise<UploadError> => {
    const { status } = response;

    try {
        const errorData = (await response.json()) as ApiError;

        return new UploadError(errorData.error.message || `Request failed: ${String(status)} ${response.statusText}`, {
            code: errorData.error.code,
            status,
        });
    } catch {
        return new UploadError(`Request failed: ${String(status)} ${response.statusText}`, { status });
    }
};

/**
 * Extracts file metadata from response headers.
 */
export const extractFileMetaFromHeaders = (id: string, headers: Headers): FileMeta => {
    const contentType = headers.get("Content-Type");
    const contentLength = headers.get("Content-Length");
    const lastModified = headers.get("Last-Modified");

    const fileMeta: FileMeta = {
        contentType: contentType ?? undefined,
        id,
        size: contentLength ? Number.parseInt(contentLength, 10) : undefined,
    };

    if (lastModified) {
        const date = new Date(lastModified);

        if (!Number.isNaN(date.getTime())) {
            fileMeta.createdAt = date.toISOString();
        }
    }

    return fileMeta;
};

/**
 * Parses `X-Received-Chunks`, or `undefined` when it is malformed.
 */
export const parseReceivedChunks = (header: string): ReceivedRange[] | undefined => {
    try {
        const parsed: unknown = JSON.parse(header);

        return Array.isArray(parsed) ? (parsed as ReceivedRange[]) : undefined;
    } catch {
        return undefined;
    }
};

/**
 * Extracts the metadata a `HEAD` response carries, for the `useHeadFile` / `createHeadFile` hooks.
 */
export const extractHeadMetadataFromHeaders = (headers: Headers): FileHeadMetadata => {
    const contentLength = headers.get("Content-Length");
    const contentType = headers.get("Content-Type");
    const etag = headers.get("ETag");
    const lastModified = headers.get("Last-Modified");
    const uploadExpires = headers.get("X-Upload-Expires");
    const uploadOffset = headers.get("X-Upload-Offset");
    const uploadComplete = headers.get("X-Upload-Complete");
    const chunkedUpload = headers.get("X-Chunked-Upload");
    const receivedChunks = headers.get("X-Received-Chunks");
    const fileMeta: FileHeadMetadata = {};

    if (contentLength) {
        fileMeta.contentLength = Number.parseInt(contentLength, 10);
    }

    if (contentType) {
        fileMeta.contentType = contentType;
    }

    if (etag) {
        fileMeta.etag = etag;
    }

    if (lastModified) {
        fileMeta.lastModified = lastModified;
    }

    if (uploadExpires) {
        fileMeta.uploadExpires = uploadExpires;
    }

    if (uploadOffset) {
        fileMeta.uploadOffset = Number.parseInt(uploadOffset, 10);
    }

    if (uploadComplete) {
        fileMeta.uploadComplete = uploadComplete === "true";
    }

    if (chunkedUpload) {
        fileMeta.chunkedUpload = chunkedUpload === "true";
    }

    const ranges = receivedChunks ? parseReceivedChunks(receivedChunks) : undefined;

    if (ranges) {
        fileMeta.receivedChunks = ranges;
    }

    return fileMeta;
};

/**
 * Whether `url` lies below `base`, whose path ends in a slash. Encoded separators count as separators,
 * because a proxy or router may decode them before it resolves `..`.
 */
export const isBelow = (url: URL, base: URL): boolean =>
    url.origin === base.origin &&
    url.pathname.startsWith(base.pathname) &&
    !url.pathname
        .replaceAll(ENCODED_SEPARATOR_REGEX, "/")
        .split("/")
        .some((segment) => DOT_SEGMENT_REGEX.test(segment));

/**
 * Resolves `path` below `endpoint`, or returns `undefined` when it leads to another origin or out of
 * the endpoint. The URL parser drops tabs and line breaks and resolves `%2e%2e`, so only the parsed
 * result is checked, and the returned URL is made of that result. A query of the endpoint is left out.
 */
export const resolveBelowEndpoint = (endpoint: string, path: string): string | undefined => {
    const [endpointPath = ""] = endpoint.split(QUERY_OR_HASH_REGEX, 1);
    const prefix = endpointPath.endsWith("/") ? endpointPath : `${endpointPath}/`;
    const base = new URL(prefix, PARSE_BASE);
    // On an endpoint without a path, "/files" and "files" are the same.
    const relativePath = base.pathname === "/" && path.startsWith("/") ? path.slice(1) : path;
    // "./" keeps an id such as `tenant:42` from being read as a URL with a scheme.
    // eslint-disable-next-line unicorn/relative-url-style
    const url = new URL(`./${relativePath.replaceAll("?", "%3F").replaceAll("#", "%23")}`, base);

    if (!isBelow(url, base)) {
        return undefined;
    }

    const rest = url.pathname.slice(base.pathname.length);

    // Behind an endpoint of "/" this would be `//host`, another origin.
    return rest.startsWith("/") ? undefined : `${prefix}${rest}`;
};

/**
 * Builds the URL for `path` below `endpoint`, with the query of the endpoint and optional parameters.
 * Throws an {@link UploadError} when it would leave the endpoint, so an id from user input or an upload
 * token cannot redirect an authenticated request. `?` and `#` in `path` stay part of the path.
 */
export const buildUrl = (baseUrl: string, path: string, params?: Record<string, string | number | boolean | undefined>): string => {
    const url = resolveBelowEndpoint(baseUrl, path);

    if (url === undefined) {
        throw new UploadError("Invalid file path: it must stay below the endpoint", { code: "InvalidPath" });
    }

    const search = new URLSearchParams(new URL(baseUrl, PARSE_BASE).search);

    for (const [key, value] of Object.entries(params ?? {})) {
        if (value !== undefined) {
            search.append(key, String(value));
        }
    }

    const query = search.toString();

    return query === "" ? url : `${url}?${query}`;
};

/**
 * Fetches file with error handling.
 */
export const fetchFile = async (url: string, options: RequestOptions = {}): Promise<Blob> => {
    const response = await fetch(url, {
        headers: await resolveRequestHeaders(url, "GET", options.headers, options.onBeforeRequest),
        method: "GET",
        signal: options.signal,
    });

    if (!response.ok) {
        throw await parseApiError(response);
    }

    return response.blob();
};

/**
 * Fetches JSON with error handling.
 */
export const fetchJson = async <T = unknown>(url: string, options: RequestOptions = {}): Promise<T> => {
    const response = await fetch(url, {
        headers: await resolveRequestHeaders(url, "GET", options.headers, options.onBeforeRequest),
        method: "GET",
        signal: options.signal,
    });

    if (!response.ok) {
        throw await parseApiError(response);
    }

    return response.json() as Promise<T>;
};

/**
 * Fetches with HEAD method for metadata.
 */
export const fetchHead = async (url: string, options: RequestOptions = {}): Promise<Headers> => {
    const response = await fetch(url, {
        headers: await resolveRequestHeaders(url, "HEAD", options.headers, options.onBeforeRequest),
        method: "HEAD",
        signal: options.signal,
    });

    if (!response.ok) {
        throw await parseApiError(response);
    }

    return response.headers;
};

/**
 * Deletes with error handling.
 */
export const deleteRequest = async (url: string, options: RequestOptions = {}): Promise<void> => {
    const response = await fetch(url, {
        headers: await resolveRequestHeaders(url, "DELETE", options.headers, options.onBeforeRequest),
        method: "DELETE",
        signal: options.signal,
    });

    if (!response.ok) {
        throw await parseApiError(response);
    }
};

/**
 * PUT request with file upload and progress tracking.
 */
export const putFile = async (
    url: string,
    file: File | Blob,
    onProgress?: (progress: number) => void,
    options: { headers?: HeadersResolver; onBeforeRequest?: OnBeforeRequest } = {},
): Promise<{ etag?: string; location?: string; uploadExpires?: string }> => {
    const customHeaders = await resolveRequestHeaders(url, "PUT", options.headers, options.onBeforeRequest);

    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener("progress", (event) => {
            if (event.lengthComputable && onProgress) {
                const percentComplete = Math.round((event.loaded / event.total) * 100);

                onProgress(percentComplete);
            }
        });

        xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve({
                    etag: xhr.getResponseHeader("ETag") ?? undefined,
                    location: xhr.getResponseHeader("Location") ?? undefined,
                    uploadExpires: xhr.getResponseHeader("X-Upload-Expires") ?? undefined,
                });
            } else {
                parseApiError(new Response(xhr.responseText, { status: xhr.status, statusText: xhr.statusText }))
                    .then(reject)
                    .catch(reject);
            }
        });

        xhr.addEventListener("error", () => {
            reject(new Error("Network error occurred"));
        });

        xhr.addEventListener("abort", () => {
            reject(new Error("Request aborted"));
        });

        xhr.open("PUT", url);
        xhr.setRequestHeader("Content-Type", "application/octet-stream");

        for (const [key, value] of Object.entries(customHeaders)) {
            xhr.setRequestHeader(key, value);
        }

        xhr.send(file);
    });
};

/**
 * PATCH request for chunk uploads.
 */
export const patchChunk = async (
    url: string,
    chunk: Blob,
    offset: number,
    checksum?: string,
    options: RequestOptions = {},
): Promise<{ etag?: string; location?: string; uploadComplete?: boolean; uploadExpires?: string; uploadOffset?: number }> => {
    const headers: Record<string, string> = {
        ...await resolveRequestHeaders(url, "PATCH", options.headers, options.onBeforeRequest),
        "Content-Type": "application/octet-stream",
        "X-Chunk-Offset": String(offset),
    };

    if (checksum) {
        headers["X-Chunk-Checksum"] = checksum;
    }

    const response = await fetch(url, {
        body: chunk,
        headers,
        method: "PATCH",
        signal: options.signal,
    });

    if (!response.ok) {
        throw await parseApiError(response);
    }

    return {
        etag: response.headers.get("ETag") ?? undefined,
        location: response.headers.get("Location") ?? undefined,
        uploadComplete: response.headers.get("X-Upload-Complete") === "true",
        uploadExpires: response.headers.get("X-Upload-Expires") ?? undefined,
        uploadOffset: (() => {
            const offsetHeader = response.headers.get("X-Upload-Offset");

            return offsetHeader ? Number.parseInt(offsetHeader, 10) : undefined;
        })(),
    };
};
