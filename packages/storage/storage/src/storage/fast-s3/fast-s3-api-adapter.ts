import type { Readable } from "node:stream";

import type { S3Client } from "@platformatic/fast-s3";

import { ERRORS, throwErrorCode } from "../../utils/errors";
import type { MultipartUpload, Part, S3ApiOperations, S3CallOptions } from "../aws/s3-api";
import { resolvePostPolicyLimits } from "../aws/s3-post-policy";
import type { UploadPostOptions, UploadPostPolicy } from "../types";

/** The client's per-request options: it names the abort signal `signal`, the SDK `abortSignal`. */
const requestOptions = (options?: S3CallOptions): { signal: AbortSignal } | undefined => (options?.signal ? { signal: options.signal } : undefined);

/**
 * Adapter that wraps an `@platformatic/fast-s3` client to implement the S3ApiOperations interface.
 * The client takes the AWS SDK's inputs and returns its outputs (ETags stay quoted, errors carry
 * `$metadata.httpStatusCode`), so each operation maps one-to-one.
 */
class FastS3ApiAdapter implements S3ApiOperations {
    public constructor(public readonly client: S3Client) {}

    public async createMultipartUpload(
        params: {
            ACL?: string;
            Bucket: string;
            ContentType?: string;
            Key: string;
            Metadata?: Record<string, string>;
            StorageClass?: string;
        },
        options?: S3CallOptions,
    ): Promise<{ UploadId: string }> {
        const response = await this.client.createMultipartUpload(
            {
                ACL: params.ACL as "private" | undefined,
                Bucket: params.Bucket,
                ContentType: params.ContentType,
                Key: params.Key,
                Metadata: params.Metadata,
                ...(params.StorageClass !== undefined && { StorageClass: params.StorageClass as "STANDARD" }),
            },
            requestOptions(options),
        );

        if (!response.UploadId) {
            throw new Error("Failed to create multipart upload");
        }

        return { UploadId: response.UploadId };
    }

    public async uploadPart(
        params: {
            Body: Readable | ReadableStream | Uint8Array;
            Bucket: string;
            ContentLength?: number;
            ContentMD5?: string;
            Key: string;
            PartNumber: number;
            UploadId: string;
        },
        options?: S3CallOptions,
    ): Promise<{ ETag: string }> {
        const response = await this.client.uploadPart(
            {
                Body: params.Body as Uint8Array,
                Bucket: params.Bucket,
                ContentLength: params.ContentLength,
                ContentMD5: params.ContentMD5,
                Key: params.Key,
                PartNumber: params.PartNumber,
                UploadId: params.UploadId,
            },
            requestOptions(options),
        );

        if (!response.ETag) {
            throw new Error("Failed to upload part");
        }

        return { ETag: response.ETag };
    }

    public async uploadPartCopy(
        params: { Bucket: string; CopySource: string; CopySourceIfMatch?: string; CopySourceRange: string; Key: string; PartNumber: number; UploadId: string },
        options?: S3CallOptions,
    ): Promise<{ ETag: string }> {
        const response = await this.client.uploadPartCopy(params, requestOptions(options));
        const etag = response.CopyPartResult?.ETag;

        if (!etag) {
            throw new Error("Failed to copy part");
        }

        return { ETag: etag };
    }

    public async completeMultipartUpload(
        params: {
            Bucket: string;
            IfMatch?: string;
            IfNoneMatch?: string;
            Key: string;
            Parts: { ETag: string; PartNumber: number }[];
            UploadId: string;
        },
        options?: S3CallOptions,
    ): Promise<{ ETag?: string; Location: string }> {
        const response = await this.client.completeMultipartUpload(
            {
                Bucket: params.Bucket,
                ...(params.IfMatch !== undefined && { IfMatch: params.IfMatch }),
                ...(params.IfNoneMatch !== undefined && { IfNoneMatch: params.IfNoneMatch }),
                Key: params.Key,
                MultipartUpload: {
                    Parts: params.Parts.map(({ ETag, PartNumber }) => {
                        return { ETag, PartNumber };
                    }),
                },
                UploadId: params.UploadId,
            },
            requestOptions(options),
        );

        // Not every S3-compatible service reports the location; the record only keeps it as a reference.
        return { ETag: response.ETag, Location: response.Location ?? `${params.Bucket}/${params.Key}` };
    }

    public async abortMultipartUpload(params: { Bucket: string; Key: string; UploadId: string }, options?: S3CallOptions): Promise<void> {
        await this.client.abortMultipartUpload({ Bucket: params.Bucket, Key: params.Key, UploadId: params.UploadId }, requestOptions(options));
    }

    public async listMultipartUploads(
        params: { Bucket: string; KeyMarker?: string; UploadIdMarker?: string },
        options?: S3CallOptions,
    ): Promise<{ IsTruncated?: boolean; NextKeyMarker?: string; NextUploadIdMarker?: string; Uploads?: MultipartUpload[] }> {
        const response = await this.client.listMultipartUploads(
            { Bucket: params.Bucket, KeyMarker: params.KeyMarker, UploadIdMarker: params.UploadIdMarker },
            requestOptions(options),
        );

        return {
            IsTruncated: response.IsTruncated,
            NextKeyMarker: response.NextKeyMarker,
            NextUploadIdMarker: response.NextUploadIdMarker,
            Uploads: response.Uploads?.map(({ Initiated, Key, UploadId }) => {
                return { Initiated, Key, UploadId };
            }),
        };
    }

    public async listParts(
        params: { Bucket: string; Key: string; PartNumberMarker?: string; UploadId: string },
        options?: S3CallOptions,
    ): Promise<{ IsTruncated?: boolean; NextPartNumberMarker?: string; Parts?: Part[] }> {
        const response = await this.client.listParts(
            { Bucket: params.Bucket, Key: params.Key, PartNumberMarker: params.PartNumberMarker, UploadId: params.UploadId },
            requestOptions(options),
        );

        const parts: Part[] = [];

        for (const part of response.Parts ?? []) {
            if (part.ETag && part.PartNumber) {
                parts.push({ ETag: part.ETag, PartNumber: part.PartNumber, Size: part.Size });
            }
        }

        return { IsTruncated: response.IsTruncated, NextPartNumberMarker: response.NextPartNumberMarker, Parts: parts.length > 0 ? parts : undefined };
    }

    public async getObject(
        params: { Bucket: string; IfMatch?: string; Key: string; Range?: string },
        options?: S3CallOptions,
    ): Promise<{
        Body?: ReadableStream | Readable;
        ContentLength?: number;
        ContentType?: string;
        ETag?: string;
        Expires?: Date;
        LastModified?: Date;
        Metadata?: Record<string, string>;
    }> {
        const response = await this.client.getObject(
            {
                Bucket: params.Bucket,
                ...(params.IfMatch !== undefined && { IfMatch: params.IfMatch }),
                Key: params.Key,
                ...(params.Range !== undefined && { Range: params.Range }),
            },
            requestOptions(options),
        );

        return {
            // A Node.js Readable: it must be consumed or destroyed, or its connection can't be reused.
            Body: response.Body as Readable | undefined,
            ContentLength: response.ContentLength,
            ContentType: response.ContentType,
            ETag: response.ETag,
            Expires: response.Expires,
            LastModified: response.LastModified,
            Metadata: response.Metadata,
        };
    }

    public async headObject(
        params: { Bucket: string; Key: string },
        options?: S3CallOptions,
    ): Promise<{
        ContentLength?: number;
        ContentType?: string;
        ETag?: string;
        Expires?: Date;
        LastModified?: Date;
        Metadata?: Record<string, string>;
    }> {
        const response = await this.client.headObject({ Bucket: params.Bucket, Key: params.Key }, requestOptions(options));

        return {
            ContentLength: response.ContentLength,
            ContentType: response.ContentType,
            ETag: response.ETag,
            Expires: response.Expires,
            LastModified: response.LastModified,
            Metadata: response.Metadata,
        };
    }

    public async deleteObject(params: { Bucket: string; IfMatch?: string; Key: string }, options?: S3CallOptions): Promise<void> {
        await this.client.deleteObject(
            { Bucket: params.Bucket, ...(params.IfMatch !== undefined && { IfMatch: params.IfMatch }), Key: params.Key },
            requestOptions(options),
        );
    }

    public async copyObject(
        params: {
            ACL?: string;
            Bucket: string;
            CopySource: string;
            CopySourceIfMatch?: string;
            IfMatch?: string;
            IfNoneMatch?: string;
            Key: string;
            StorageClass?: string;
        },
        options?: S3CallOptions,
    ): Promise<void> {
        await this.client.copyObject(
            {
                ...(params.ACL !== undefined && { ACL: params.ACL as "private" }),
                Bucket: params.Bucket,
                CopySource: params.CopySource,
                ...(params.CopySourceIfMatch !== undefined && { CopySourceIfMatch: params.CopySourceIfMatch }),
                ...(params.IfMatch !== undefined && { IfMatch: params.IfMatch }),
                ...(params.IfNoneMatch !== undefined && { IfNoneMatch: params.IfNoneMatch }),
                Key: params.Key,
                ...(params.StorageClass && { StorageClass: params.StorageClass as "STANDARD" }),
            },
            requestOptions(options),
        );
    }

    public async listObjectsV2(
        params: { Bucket: string; ContinuationToken?: string; Delimiter?: string; MaxKeys?: number; Prefix?: string },
        options?: S3CallOptions,
    ): Promise<{
        CommonPrefixes?: { Prefix?: string }[];
        Contents?: { Key?: string; LastModified?: Date }[];
        IsTruncated?: boolean;
        NextContinuationToken?: string;
    }> {
        const response = await this.client.listObjectsV2(
            {
                Bucket: params.Bucket,
                ContinuationToken: params.ContinuationToken,
                Delimiter: params.Delimiter,
                MaxKeys: params.MaxKeys,
                Prefix: params.Prefix,
            },
            requestOptions(options),
        );

        return {
            CommonPrefixes: response.CommonPrefixes?.map((item) => {
                return { Prefix: item.Prefix };
            }),
            Contents: response.Contents?.map((item) => {
                return { Key: item.Key, LastModified: item.LastModified };
            }),
            IsTruncated: response.IsTruncated,
            NextContinuationToken: response.NextContinuationToken,
        };
    }

    /** A SigV4 query-signed `PUT` URL for one part, usable without credentials until it expires. */
    public async getPresignedUrl(params: { Bucket: string; expiresIn: number; Key: string; PartNumber: number; UploadId: string }): Promise<string> {
        return this.client.presign(
            "uploadPart",
            { Bucket: params.Bucket, Key: params.Key, PartNumber: params.PartNumber, UploadId: params.UploadId },
            { expiresIn: params.expiresIn },
        );
    }

    /** Stores a small object in one request; the meta storage keeps its records this way. */
    public async putObject(params: {
        Body: string | Uint8Array;
        Bucket: string;
        ContentType?: string;
        /** Conditional write: only replace the object while it still has this ETag. */
        IfMatch?: string;
        Key: string;
    }): Promise<{ ETag?: string }> {
        const response = await this.client.putObject({
            Body: params.Body,
            Bucket: params.Bucket,
            ContentType: params.ContentType,
            ...(params.IfMatch !== undefined && { IfMatch: params.IfMatch }),
            Key: params.Key,
        });

        return { ETag: response.ETag };
    }

    /** A single HEAD on the bucket, so a missing bucket or bad credentials fail the startup check at once. */
    public async checkBucketAccess(params: { Bucket: string }): Promise<void> {
        await this.client.headBucket({ Bucket: params.Bucket });
    }

    /** Signs a browser-form POST policy for `key`. */
    public async presignPost(bucket: string, key: string, options?: UploadPostOptions & { acl?: string }): Promise<UploadPostPolicy> {
        const { expiresIn, maxSize, minSize } = resolvePostPolicyLimits(options ?? {});

        // The client reads a trailing `${filename}` as "any name under this prefix", which would let the uploader pick the key.
        if (key.includes("${")) {
            throwErrorCode(ERRORS.INVALID_FILE_NAME, `Invalid file id: "${key}"`);
        }

        // Every field is a condition of the signed policy: the browser can not change the key, type or ACL.
        return this.client.createPresignedPost({
            Bucket: bucket,
            Conditions: [["content-length-range", minSize, maxSize]],
            Expires: expiresIn,
            Fields: {
                ...(options?.acl !== undefined && { acl: options.acl }),
                ...(options?.contentType !== undefined && { "Content-Type": options.contentType }),
            },
            Key: key,
        });
    }
}

export default FastS3ApiAdapter;
