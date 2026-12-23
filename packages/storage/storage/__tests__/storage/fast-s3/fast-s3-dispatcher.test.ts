import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { describe, expect, it } from "vitest";

// Nothing here imports the client itself: the provider has to be the one that loads it, and put the
// process's fetch dispatcher back.
import createClient from "../../../src/storage/fast-s3/create-client";

describe("fast-s3 and the global fetch", () => {
    it("should leave `fetch` usable for a request with an explicit Content-Length", async () => {
        expect.assertions(3);

        const server = createServer((request, response) => {
            request.resume();
            request.on("end", () => response.end("ok"));
        });

        await new Promise<void>((resolve) => {
            server.listen(0, "127.0.0.1", resolve);
        });

        try {
            const client = createClient({ credentials: { accessKeyId: "id", secretAccessKey: "secret" }, region: "us-east-1" });

            // Loading undici 8 replaces the dispatcher, which on Node 22 and early Node 24 makes this request fail.
            const response = await fetch(`http://127.0.0.1:${String((server.address() as AddressInfo).port)}/object`, {
                body: "world!",
                headers: { "content-length": "6" },
                method: "PUT",
            });

            expect(response.status).toBe(200);
            await expect(response.text()).resolves.toBe("ok");
            expect(client.config.region).toBe("us-east-1");

            await client.close();
        } finally {
            await new Promise((resolve) => {
                server.close(resolve);
            });
        }
    });
});
