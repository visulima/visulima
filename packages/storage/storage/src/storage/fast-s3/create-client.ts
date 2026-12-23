import type { S3Client as S3ClientType } from "@platformatic/fast-s3";

import type { FastS3ClientConfig } from "./types";

// The client's HTTP stack (`undici` 8) installs its own Agent as the process's fetch dispatcher when it
// loads. On Node 22 and early Node 24, whose bundled undici it doesn't match, the global `fetch` then
// rejects any request with an explicit Content-Length ("invalid content-length header"). The client
// builds its own Agent and never uses the global one, so the dispatcher in place before it loaded is
// put back. A dynamic import keeps that order explicit: a bundler hoists static imports of a package
// to the top of its chunk, ahead of any statement here. With no dispatcher recorded, Node installs its
// default again on the next `fetch`.
const DISPATCHER = Symbol.for("undici.globalDispatcher.1");
const globals = globalThis as Record<symbol, unknown>;
const before = globals[DISPATCHER];

const { S3Client } = await import("@platformatic/fast-s3");

globals[DISPATCHER] = before;

/**
 * Options that select which service, account or region a client talks to. A meta storage that sets
 * one of them cannot share the storage's client.
 */
export const CLIENT_SELECTORS = ["credentials", "endpoint", "profile", "region"] as const;

/**
 * Creates the client for a storage. `maxAttempts` defaults to `1`: the storage retries through its own
 * `retryConfig`, and the client's retries underneath would multiply with it (a failure would be sent
 * `maxRetries * maxAttempts` times). A caller can still set it.
 */
const createClient = (config: FastS3ClientConfig): S3ClientType => new S3Client({ maxAttempts: 1, ...config });

export default createClient;
