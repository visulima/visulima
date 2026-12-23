import { afterAll, beforeAll, describe } from "vitest";

import FastS3Storage from "../../src/storage/fast-s3/fast-s3-storage";
import { createAwsLightFake } from "../__helpers__/fakes/aws-light";
import { decodingAwsChunked, serveFetch } from "../__helpers__/fakes/serve-fetch";
import { describeMatrix } from "../__helpers__/matrix";

// S3 takes multipart chunks of at least 5 MiB but the last.
const MIN_PART_SIZE = 5 * 1024 * 1024;

describe("fast-s3 storage matrix (HTTP fake)", () => {
    // The client opens its own sockets, so the fake is served over a real local HTTP server.
    let server: Awaited<ReturnType<typeof serveFetch>>;
    let s3 = createAwsLightFake();

    beforeAll(async () => {
        server = await serveFetch(decodingAwsChunked(async (request) => s3.fetch(request)));
    });

    afterAll(async () => {
        await server.close();
    });

    describeMatrix({
        customNamePurgeGap: "FastS3MetaStorage can't list its records; purge looks uploads up by object key",
        minChunkSize: MIN_PART_SIZE,
        resumable: true,
        setup: () => {
            s3 = createAwsLightFake();

            return {
                createStorage: (options) =>
                    new FastS3Storage({
                        bucket: "uploads",
                        credentials: { accessKeyId: "id", secretAccessKey: "secret" },
                        endpoint: server.url,
                        forcePathStyle: true,
                        region: "us-east-1",
                        retryConfig: { maxRetries: 0 },
                        ...options,
                    }),
                hasObject: (key) => s3.objects.has(key),
                putObject: (key, content) => {
                    s3.put(key, Buffer.from(content));
                },
            };
        },
    });
});
