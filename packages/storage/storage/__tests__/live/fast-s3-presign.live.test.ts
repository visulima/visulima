import { describe, expect, it } from "vitest";

import { Files } from "../../src/files";
import FastS3Storage from "../../src/storage/fast-s3/fast-s3-storage";
import { LIVE, S3, s3Bucket, SEAWEEDFS } from "./backends";

/**
 * The fakes don't check signatures, so this is where the SigV4 the client produces for presigned
 * URLs and POST policies meets a real S3 server.
 */
describe.runIf(LIVE).each([
    ["MinIO", S3],
    ["SeaweedFS", SEAWEEDFS],
])("fast-s3 signatures against %s", (_service, config) => {
    const setup = async (options: { clientDirectUpload?: boolean } = {}) => {
        const { bucket, putObject } = await s3Bucket(config);
        const storage = new FastS3Storage({
            bucket,
            credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
            endpoint: config.endpoint,
            forcePathStyle: true,
            region: config.region,
            retryConfig: { maxRetries: 0 },
            uploadPost: true,
            ...options,
        });

        return { bucket, files: new Files({ adapter: storage }), putObject, storage };
    };

    it("should serve an object through a presigned GET URL", async () => {
        expect.assertions(2);

        const { files } = await setup();

        await files.upload("docs/a.txt", "hello", { contentType: "text/plain" });

        const response = await fetch(await files.url("docs/a.txt", { expiresIn: 600 }));

        expect(response.status).toBe(200);
        await expect(response.text()).resolves.toBe("hello");
    });

    it("should store an object sent to a presigned PUT URL with its content type and length", async () => {
        expect.assertions(4);

        const { files } = await setup();
        const signed = await files.signedUpload("docs/b.txt", { contentLength: 5, contentType: "text/plain", expiresIn: 600 });

        expect(signed.method).toBe("PUT");

        // The content type is part of the signature, so another one is refused.
        const refused = await fetch(signed.url, { body: "world", headers: { "Content-Type": "text/html" }, method: "PUT" });

        expect(refused.status).toBe(403);

        const response = await fetch(signed.url, { body: "world", headers: (signed as { headers: Record<string, string> }).headers, method: "PUT" });

        expect(response.status).toBe(200);
        await expect(files.download("docs/b.txt").then(({ body }) => body.toString())).resolves.toBe("world");
    });

    it("should enforce the size range of a signed POST policy", async () => {
        expect.assertions(4);

        const { files, storage } = await setup();
        const signed = await files.signedUpload("docs/c.txt", { contentType: "text/plain", maxSize: 8 });

        expect(signed.method).toBe("POST");

        const post = async (body: string): Promise<number> => {
            const form = new FormData();

            for (const [name, value] of Object.entries((signed as { fields: Record<string, string> }).fields)) {
                form.append(name, value);
            }

            form.append("file", new Blob([body], { type: "text/plain" }));

            const response = await fetch(signed.url, { body: form, method: "POST" });

            return response.status;
        };

        // S3 answers a failed policy condition with a 4xx and stores nothing.
        await expect(post("too large!")).resolves.toBeGreaterThanOrEqual(400);
        await expect(storage.exists({ id: "docs/c.txt" })).resolves.toBe(false);
        await expect(post("fits")).resolves.toBeLessThan(300);
    });

    it("should hand out part URLs for clientDirectUpload that the server accepts", async () => {
        expect.assertions(2);

        const { storage } = await setup({ clientDirectUpload: true });
        const file = (await storage.create({ contentType: "text/plain", metadata: {}, originalName: "a.txt", size: 5 })) as { partsUrls?: string[] };
        const response = await fetch(file.partsUrls?.[0] as string, { body: "hello", method: "PUT" });

        expect(response.status).toBe(200);
        expect(response.headers.has("etag")).toBe(true);
    });
});
