import type { Readable } from "node:stream";
import { text } from "node:stream/consumers";

import { ERRORS, throwErrorCode } from "../../utils/errors";
import MetaStorage, { rethrowNotFound, setMetaVersion } from "../meta-storage";
import type { File } from "../utils/file";
import { isConditionalWriteConflict, parseMetaRecord } from "./s3-utils";

/** What a meta storage needs of an S3 API adapter: one object per record, read and written whole. */
export interface MetaRecordApi {
    checkBucketAccess: (params: { Bucket: string }) => Promise<void>;
    deleteObject: (params: { Bucket: string; Key: string }) => Promise<void>;
    getObject: (params: { Bucket: string; Key: string }) => Promise<{ Body?: ReadableStream | Readable; ETag?: string; Metadata?: Record<string, string> }>;
    putObject: (params: { Body: Uint8Array; Bucket: string; ContentType?: string; IfMatch?: string; Key: string }) => Promise<{ ETag?: string }>;
}

/**
 * Meta storage over an S3 API adapter: each record is the JSON body of an object next to the
 * upload, and the object's ETag is the record's version. A subclass builds the adapter and sets
 * `accessProbe` when it created the backend client itself.
 *
 * Uses `If-Match` conditional writes. An S3-compatible service that ignores the header degrades to
 * plain overwrites.
 */
abstract class S3AdapterMetaStorage<T extends File = File> extends MetaStorage<T> {
    public override readonly supportsConditionalSave: boolean = true;

    /** The bucket the records are stored in. */
    public abstract readonly bucket: string;

    protected abstract readonly adapter: MetaRecordApi;

    public override async get(id: string): Promise<T> {
        await this.ensureAccess();

        // The body is read inside the request, so a connection that drops mid-body is retried too.
        const { body, ETag, Metadata } = await this.request(async () => {
            const { Body, ...rest } = await this.adapter.getObject({ Bucket: this.bucket, Key: this.getMetaName(id) });

            return { ...rest, body: Body === undefined ? "" : await text(Body) };
        }).catch(rethrowNotFound);
        const file = parseMetaRecord<T>(body, Metadata?.metadata);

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

        await this.request(async () => this.adapter.deleteObject({ Bucket: this.bucket, Key: this.getMetaName(id) }));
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

    /** Runs one request to the backend. A subclass wraps it, for example in retries. */
    // eslint-disable-next-line class-methods-use-this
    protected async request<R>(operation: () => Promise<R>): Promise<R> {
        return operation();
    }

    private async put(id: string, file: T, ifMatch?: string): Promise<void> {
        await this.ensureAccess();

        // The record is the object's body, so its ETag (the body's MD5) changes with it and If-Match
        // detects a concurrent save; a header record left the empty body, and its ETag, unchanged.
        const result = await this.request(async () =>
            this.adapter.putObject({
                Body: new TextEncoder().encode(JSON.stringify(file)),
                Bucket: this.bucket,
                ContentType: "application/json",
                IfMatch: ifMatch,
                Key: this.getMetaName(id),
            }),
        );

        setMetaVersion(file, result?.ETag);
    }
}

export default S3AdapterMetaStorage;
