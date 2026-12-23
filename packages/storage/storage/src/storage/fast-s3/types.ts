import type { ObjectCannedACL, S3Client, S3ClientOptions } from "@platformatic/fast-s3";

import type { LocalMetaStorageOptions } from "../local/local-meta-storage";
import type { BaseStorageOptions, ConditionalSupport, MetaStorageOptions } from "../types";

/**
 * The options of the `@platformatic/fast-s3` client: region, credentials, `endpoint`,
 * `forcePathStyle`, `dispatcher`, checksum behaviour, …
 *
 * `maxAttempts` defaults to `1` here (the client's own default is `3`): the storage retries through
 * its `retryConfig`, and the client's retries would multiply with it.
 */
export type FastS3ClientConfig = S3ClientOptions;

export type FastS3MetaStorageOptions = FastS3ClientConfig &
    MetaStorageOptions & {
        bucket?: string;

        /**
         * A client to share instead of creating one from the options. The meta storage does not close a
         * client it was given.
         * @internal
         */
        client?: S3Client;

        /**
         * Runs each request of the meta storage, so that the storage's `retryConfig` covers the records
         * too (the client's own retries are off).
         * @internal
         */
        retry?: <T>(operation: () => Promise<T>) => Promise<T>;

        /**
         * Set it when the records live on another service than the storage's objects and that service has
         * a bucket of the same name: a key ending in the metadata suffix is then an ordinary object of the
         * storage's bucket. Left unset, such keys stay reserved, since two endpoints can reach one service
         * and a presigned URL for a record would expose it.
         */
        separateService?: boolean;
    };

export type FastS3StorageOptions = {
    /**
     * Canned ACL the uploaded objects get (`private`, `public-read`, …).
     */
    acl?: ObjectCannedACL;

    /**
     * S3 bucket name.
     */
    bucket?: string;

    /**
     * An existing client to use instead of creating one from the options above. The storage does
     * not close a client it was given.
     */
    client?: S3Client;

    /**
     * Force compatible client upload directly to S3 storage
     */
    clientDirectUpload?: boolean;

    /**
     * Send conditional (ETag) requests and advertise them in `Files.capabilities.conditional`.
     * Defaults to `true` for AWS S3 and `false` when a custom `endpoint` is set, because S3-compatible
     * services differ in which `If-Match` / `If-None-Match` headers they honour. Set it explicitly to
     * override the detection: `true` enables every kind, an object only the kinds set to `true`
     * (`create` / `replace` send the predicate on CompleteMultipartUpload, `read` on GetObject,
     * `delete` on DeleteObject, `copy` on CopyObject). Always `false` with `clientDirectUpload`.
     * @example `{ copy: true, read: true }` for Cloudflare R2, which documents conditional headers
     * on GetObject, PutObject and CopyObject only.
     */
    conditional?: boolean | Partial<ConditionalSupport>;

    /**
     * Configure metafiles storage. Records live in the upload bucket unless a `directory` selects
     * local files; the meta storage reuses the storage's client unless this sets its own
     * `client`, `credentials`, `dispatcher`, `endpoint`, `profile` or `region`.
     */
    metaStorageConfig?: FastS3MetaStorageOptions | LocalMetaStorageOptions;

    /**
     * The parts size that the client should use for presigned multipart unloading.
     * @default '16MB'
     */
    partSize?: number | string;

    /**
     * Sign browser-form POST policies, so `Files.signedUpload` can enforce a size range
     * (`Files.capabilities.signedUploadPost`). Defaults to `true` for AWS S3 and `false` when a
     * custom `endpoint` is set: not every S3-compatible service accepts POST uploads (Cloudflare R2
     * does not). Set it to `true` for one that does (MinIO, SeaweedFS, …).
     */
    uploadPost?: boolean;
} & BaseStorageOptions &
    FastS3ClientConfig;

/** An error of the `@platformatic/fast-s3` client; the shape matches the AWS SDK's. */
export interface FastS3Error extends Error {
    $fault?: "client" | "server";
    $metadata?: { attempts?: number; httpStatusCode?: number; requestId?: string };
    Code?: string;
}
