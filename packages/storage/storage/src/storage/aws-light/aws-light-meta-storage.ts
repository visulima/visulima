import S3AdapterMetaStorage from "../aws/s3-adapter-meta-storage";
import type { File } from "../utils/file";
import AwsLightApiAdapter from "./aws-light-api-adapter";
import type { AwsLightMetaStorageOptions } from "./types";

/**
 * AWS Light meta storage implementation using aws4fetch.
 * Stores each record as the JSON body of an object next to the upload.
 * Optimized for worker environments (Cloudflare Workers, Web Workers, etc.).
 * Uses `If-Match` conditional writes (S3, R2, MinIO).
 */
class AwsLightMetaStorage<T extends File = File> extends S3AdapterMetaStorage<T> {
    public readonly bucket: string;

    protected readonly adapter: AwsLightApiAdapter;

    public constructor(public config: AwsLightMetaStorageOptions) {
        super(config);

        const bucket = config.bucket || process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;

        if (!bucket) {
            throw new Error("S3 bucket is not defined");
        }

        this.bucket = bucket;

        this.adapter = new AwsLightApiAdapter({
            accessKeyId: config.accessKeyId,
            bucket,
            endpoint: config.endpoint,
            region: config.region,
            secretAccessKey: config.secretAccessKey,
            service: config.service,
            sessionToken: config.sessionToken,
        });

        this.accessProbe = async () => this.adapter.checkBucketAccess({ Bucket: this.bucket });
    }
}

export default AwsLightMetaStorage;
