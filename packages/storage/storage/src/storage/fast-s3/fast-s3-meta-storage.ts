import type { S3Client } from "@platformatic/fast-s3";

import S3AdapterMetaStorage from "../aws/s3-adapter-meta-storage";
import type { File } from "../utils/file";
import createClient from "./create-client";
import FastS3ApiAdapter from "./fast-s3-api-adapter";
import type { FastS3MetaStorageOptions } from "./types";

/**
 * Meta storage over an `@platformatic/fast-s3` client: each record is the JSON body of an object
 * next to the upload.
 */
class FastS3MetaStorage<T extends File = File> extends S3AdapterMetaStorage<T> {
    public readonly bucket: string;

    protected readonly adapter: FastS3ApiAdapter;

    /** Whether the records live on another service than the storage's objects, see the option. */
    public readonly separateService: boolean;

    /** Whether this meta storage created the client, and so has to close it. */
    private readonly ownsClient: boolean;

    private readonly retry: NonNullable<FastS3MetaStorageOptions["retry"]>;

    public constructor(public config: FastS3MetaStorageOptions) {
        super(config);

        const { bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET, client, retry, separateService = false, ...clientConfig } = config;

        if (!bucket) {
            throw new Error("S3 bucket is not defined");
        }

        this.bucket = bucket;
        this.separateService = separateService;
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

    /** Closes the client, unless it was shared with the storage. */
    public async close(): Promise<void> {
        if (this.ownsClient) {
            await this.adapter.client.close();
        }
    }

    /** The client's own retries are off, so the storage's `retryConfig` covers the records. */
    protected override async request<R>(operation: () => Promise<R>): Promise<R> {
        return this.retry(operation);
    }
}

export default FastS3MetaStorage;
