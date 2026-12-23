import type { S3Client } from "@platformatic/fast-s3";

import { ERRORS, throwErrorCode } from "../../utils/errors";
import { parseMetaRecord } from "../aws/s3-utils";
import MetaStorage, { rethrowNotFound, setMetaVersion } from "../meta-storage";
import type { File } from "../utils/file";
import createClient from "./create-client";
import FastS3ApiAdapter from "./fast-s3-api-adapter";
import type { FastS3MetaStorageOptions } from "./types";

/**
 * Whether an S3 error is a failed conditional write: 412 when the ETag no longer matches (or the
 * object is gone), 409 when another conditional write to the key was in flight.
 */
const isConditionalWriteConflict = (error: unknown): boolean => {
    const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;

    return status === 412 || status === 409;
};

/**
 * Meta storage over an `@platformatic/fast-s3` client: each record is the JSON body of an object
 * next to the upload.
 */
class FastS3MetaStorage<T extends File = File> extends MetaStorage<T> {
    /**
     * Uses `If-Match` conditional writes. An S3-compatible service that ignores the header
     * degrades to plain overwrites, as before.
     */
    public override readonly supportsConditionalSave: boolean = true;

    /** The bucket the records are stored in. */
    public readonly bucket: string;

    private readonly adapter: FastS3ApiAdapter;

    /** Whether this meta storage created the client, and so has to close it. */
    private readonly ownsClient: boolean;

    private readonly retry: NonNullable<FastS3MetaStorageOptions["retry"]>;

    public constructor(public config: FastS3MetaStorageOptions) {
        super(config);

        const { bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET, client, retry, ...clientConfig } = config;

        if (!bucket) {
            throw new Error("S3 bucket is not defined");
        }

        this.bucket = bucket;
        this.ownsClient = client === undefined;
        this.retry = retry ?? (async (operation) => operation());
        this.adapter = new FastS3ApiAdapter(client ?? createClient(clientConfig));

        // A single HEAD fails fast, a missing bucket must fail the first operation. A supplied client is
        // trusted and never probed, like `S3MetaStorage` does.
        if (this.ownsClient) {
            this.accessProbe = async () => this.adapter.checkBucketAccess({ Bucket: this.bucket });
        }
    }

    public get client(): S3Client {
        return this.adapter.client;
    }

    public override async get(id: string): Promise<T> {
        await this.ensureAccess();

        const { Body, ETag, Metadata } = await this.retry(async () => this.adapter.client.getObject({ Bucket: this.bucket, Key: this.getMetaName(id) })).catch(
            rethrowNotFound,
        );
        const file = parseMetaRecord<T>((await Body?.text()) ?? "", Metadata?.metadata);

        if (file !== undefined) {
            setMetaVersion(file, ETag);

            return file;
        }

        return throwErrorCode(ERRORS.FILE_NOT_FOUND, `Metafile ${id} not found`);
    }

    public override async touch(id: string, file: T): Promise<T> {
        return this.save(id, file);
    }

    public override async delete(id: string): Promise<void> {
        await this.ensureAccess();

        await this.retry(async () => this.adapter.deleteObject({ Bucket: this.bucket, Key: this.getMetaName(id) }));
    }

    public override async save(id: string, file: T): Promise<T> {
        await this.put(id, file);

        return file;
    }

    public override async saveIfVersion(id: string, file: T, version: string): Promise<T | undefined> {
        try {
            await this.put(id, file, version);
        } catch (error) {
            if (isConditionalWriteConflict(error)) {
                return undefined;
            }

            throw error;
        }

        return file;
    }

    /** Closes the client, unless it was shared with the storage. */
    public async close(): Promise<void> {
        if (this.ownsClient) {
            await this.adapter.client.close();
        }
    }

    private async put(id: string, file: T, ifMatch?: string): Promise<void> {
        await this.ensureAccess();

        // The record is the object's body, so its ETag (the body's MD5) changes with it and If-Match
        // detects a concurrent save; a header record left the empty body, and its ETag, unchanged.
        const result = await this.retry(async () =>
            this.adapter.putObject({
                Body: JSON.stringify(file),
                Bucket: this.bucket,
                ContentType: "application/json",
                IfMatch: ifMatch,
                Key: this.getMetaName(id),
            }),
        );

        setMetaVersion(file, result?.ETag);
    }
}

export default FastS3MetaStorage;
