import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

/**
 * Decodes an `aws-chunked` body (`&lt;hex size>[;chunk-signature=…]\r\n&lt;data>\r\n … 0\r\n&lt;trailers>\r\n\r\n`),
 * the framing clients use for a streamed body that carries a trailing checksum. Real S3 services strip it.
 */
const decodeAwsChunked = (encoded: Buffer): Buffer => {
    const chunks: Buffer[] = [];
    let offset = 0;

    while (offset < encoded.length) {
        const lineEnd = encoded.indexOf("\r\n", offset);
        const size = Number.parseInt(encoded.toString("latin1", offset, lineEnd).split(";")[0] as string, 16);

        if (size === 0) {
            break;
        }

        chunks.push(encoded.subarray(lineEnd + 2, lineEnd + 2 + size));
        offset = lineEnd + 2 + size + 2;
    }

    return Buffer.concat(chunks);
};

/**
 * Wraps a fetch-style S3 handler so the requests it sees carry the plain body, as with a real S3
 * service: an `aws-chunked` body is decoded and the encoding headers dropped.
 */
export const decodingAwsChunked =
    (handler: (request: Request) => Promise<Response> | Response) =>
    async (request: Request): Promise<Response> => {
        if (!request.headers.get("content-encoding")?.includes("aws-chunked")) {
            return handler(request);
        }

        const headers = new Headers(request.headers);
        const body = decodeAwsChunked(Buffer.from(await request.arrayBuffer()));

        headers.delete("content-encoding");
        headers.delete("x-amz-trailer");
        headers.set("content-length", String(body.byteLength));

        return handler(new Request(request.url, { body, headers, method: request.method }));
    };

/**
 * Serves a fetch-style handler (`Request` in, `Response` out) over a real HTTP server on a free
 * localhost port, for clients that open their own sockets (undici) and so can't be stubbed through
 * `globalThis.fetch`. The handler sees the request URL as `http://127.0.0.1:&lt;port>/path`.
 */
export const serveFetch = async (handler: (request: Request) => Promise<Response> | Response): Promise<{ close: () => Promise<void>; url: string }> => {
    const server = createServer((incoming, outgoing) => {
        const url = `http://${incoming.headers.host ?? "127.0.0.1"}${incoming.url ?? "/"}`;
        const hasBody = incoming.method !== "GET" && incoming.method !== "HEAD";
        const headers = new Headers();

        for (const [name, value] of Object.entries(incoming.headers)) {
            if (value !== undefined) {
                headers.set(name, Array.isArray(value) ? value.join(", ") : value);
            }
        }

        const request = new Request(url, {
            body: hasBody ? (Readable.toWeb(incoming) as unknown as ReadableStream<Uint8Array>) : undefined,
            duplex: "half",
            headers,
            method: incoming.method,
        } as RequestInit);

        Promise.resolve(handler(request))
            .then(async (response) => {
                outgoing.writeHead(response.status, Object.fromEntries(response.headers));

                if (response.body === null || incoming.method === "HEAD") {
                    outgoing.end();

                    return;
                }

                Readable.fromWeb(response.body as unknown as NodeReadableStream<Uint8Array>).pipe(outgoing);
            })
            .catch((error: unknown) => {
                outgoing.writeHead(500);
                outgoing.end(String(error));
            });
    });

    await new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", resolve);
    });

    const { port } = server.address() as AddressInfo;

    return {
        close: async () =>
            new Promise<void>((resolve) => {
                server.closeAllConnections();
                server.close(() => {
                    resolve();
                });
            }),
        url: `http://127.0.0.1:${String(port)}`,
    };
};
