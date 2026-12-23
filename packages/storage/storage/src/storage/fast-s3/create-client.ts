import { createRequire } from "node:module";

import type * as FastS3 from "@platformatic/fast-s3";

import type { FastS3ClientConfig } from "./types";

// The client's HTTP stack (`undici` 8) installs its own Agent as the process's fetch dispatcher when it
// loads. On Node 22 and early Node 24, whose bundled undici it doesn't match, the global `fetch` then
// rejects any request with an explicit Content-Length ("invalid content-length header"). The client
// builds its own Agent and never uses the global one, so the dispatcher in place before it loaded is
// put back.
//
// Three details keep that safe:
// - The client is loaded with `require` (Node 22.19 and later load an ES module that way), so saving,
//   loading and restoring are one synchronous step: nothing else, such as an application installing a
//   proxy dispatcher, can run in between and be overwritten. A static import is no alternative, as a
//   bundler hoists it to the top of its chunk, ahead of any statement here.
// - Touching `Response` first makes Node load its bundled undici, which installs its dispatcher. With
//   none recorded, restoring would leave an empty slot that the first `fetch` asserts against.
// - Should a release of the client use top-level `await`, `require` fails with ERR_REQUIRE_ASYNC_MODULE
//   at import time, which the tests catch.
const [nodeMajor = 0, nodeMinor = 0] = process.versions.node.split(".").map(Number);

// The package also runs on Node 22.14 to 22.18, where undici 8 fails to load with an error about zlib.
if (nodeMajor === 22 && nodeMinor < 19) {
    throw new Error(`@visulima/storage/provider/fast-s3 needs Node.js 22.19 or later, this is ${process.versions.node}`);
}

const DISPATCHER = Symbol.for("undici.globalDispatcher.1");
const globals = globalThis as Record<symbol, unknown>;

globalThis.Response;

const before = globals[DISPATCHER];

// The restore sits in a `finally`: a host that catches a failed load and carries on keeps its dispatcher.
const loadClient = (): typeof FastS3 => {
    try {
        return createRequire(import.meta.url)("@platformatic/fast-s3") as typeof FastS3;
    } finally {
        globals[DISPATCHER] = before;
    }
};

const { S3Client } = loadClient();

/**
 * Options that select which service, account or region a client talks to. A meta storage that sets
 * one of them cannot share the storage's client.
 */
export const CLIENT_SELECTORS = ["client", "credentials", "dispatcher", "endpoint", "profile", "region"] as const;

/**
 * Creates the client for a storage. `maxAttempts` defaults to `1`: the storage retries through its own
 * `retryConfig`, and the client's retries underneath would multiply with it (a failure would be sent
 * `(maxRetries + 1) * maxAttempts` times). A caller can still set it; `undefined` leaves the default.
 */
const createClient = (config: FastS3ClientConfig): FastS3.S3Client => new S3Client({ ...config, maxAttempts: config.maxAttempts ?? 1 });

export default createClient;
