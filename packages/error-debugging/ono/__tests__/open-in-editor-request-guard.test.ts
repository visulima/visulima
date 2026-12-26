import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { OpenInEditorOptions } from "../src/server/open-in-editor";
import { createOpenInEditorMiddleware } from "../src/server/open-in-editor";

const { launch } = vi.hoisted(() => {
    return { launch: vi.fn<(editor: string | undefined, url: string | undefined) => void>() };
});

vi.mock(import("launch-editor-middleware"), () => {
    return {
        default: ((editor: string | undefined) => (request: IncomingMessage, response: ServerResponse) => {
            launch(editor, request.url);
            response.end();
        }) as never,
    };
});

const projectRoot = realpathSync(mkdtempSync(join(tmpdir(), "ono-guard-")));

const send = async (
    request: { body?: Record<string, unknown>; headers?: IncomingHttpHeaders; method?: string; url?: string },
    options: OpenInEditorOptions = {},
): Promise<number> => {
    const response = { end: vi.fn<() => void>(), statusCode: 200 };
    const next = vi.fn<() => void>();

    await createOpenInEditorMiddleware({ projectRoot, ...options })(
        { headers: { host: "localhost:3000" }, method: "GET", url: "/__open-in-editor?file=index.ts", ...request } as unknown as IncomingMessage,
        response as unknown as ServerResponse,
        next,
    );

    return response.statusCode;
};

describe("open-in-editor request guard", () => {
    beforeAll(() => {
        writeFileSync(join(projectRoot, "index.ts"), "export {};");
    });

    beforeEach(() => {
        launch.mockClear();
    });

    afterAll(() => {
        rmSync(projectRoot, { recursive: true });
    });

    it.each([
        ["a cross-site image or link", { host: "localhost:3000", "sec-fetch-site": "cross-site" }],
        ["a page on another port of the same machine", { host: "localhost:3000", "sec-fetch-site": "same-site" }],
        ["another origin without fetch metadata", { host: "localhost:3000", origin: "https://evil.example" }],
        ["another port without fetch metadata", { host: "localhost:3000", origin: "http://localhost:4000" }],
        ["an opaque origin", { host: "localhost:3000", origin: "null" }],
        ["a rebound DNS name", { host: "rebind.evil.example" }],
        ["a rebound DNS name that is same-origin for the browser", { host: "rebind.evil.example:3000", origin: "http://rebind.evil.example:3000" }],
        ["a host that only starts like a loopback address", { host: "127.0.0.1.evil.example" }],

        ["a rebound DNS name that starts like an IP address", { host: "1.2.3.4.evil.example", origin: "http://1.2.3.4.evil.example" }],
        ["a host that only ends like localhost", { host: "evillocalhost" }],
        ["a malformed host", { host: "local host" }],
        ["a request to a network address that does not say where it comes from", { host: "192.168.1.20:3000" }],
        ["a request to an IPv6 network address that does not say where it comes from", { host: "[fd00::1]:3000" }],
    ])("should refuse %s", async (_, headers) => {
        expect.assertions(3);

        await expect(send({ headers })).resolves.toBe(403);
        await expect(send({ body: { file: "index.ts" }, headers, method: "POST" })).resolves.toBe(403);

        expect(launch).not.toHaveBeenCalled();
    });

    it.each([
        ["the page's own button", { host: "localhost:3000", origin: "http://localhost:3000", "sec-fetch-site": "same-origin" }],
        ["a URL the developer typed", { host: "localhost:3000", "sec-fetch-site": "none" }],
        ["a client that is not a browser", { host: "localhost:3000" }],
        ["a subdomain of localhost", { host: "app.localhost:3000" }],
        ["a loopback address", { host: "127.0.0.1:3000" }],
        // eslint-disable-next-line sonarjs/no-clear-text-protocols -- the Origin header of a page on the local network
        ["the page's own button on a network address", { host: "192.168.1.20:3000", origin: "http://192.168.1.20:3000" }],
        // eslint-disable-next-line sonarjs/no-clear-text-protocols -- the Origin header of a local page
        ["an IPv6 address", { host: "[::1]:3000", origin: "http://[::1]:3000" }],
        ["a server behind a TLS-terminating proxy", { host: "localhost", origin: "https://localhost" }],
        [
            "the page's own button behind a proxy that rewrites the host",
            { host: "localhost:3000", origin: "http://localhost:5173", "sec-fetch-site": "same-origin" },
        ],
        ["an HTTP/2 request", { ":authority": "localhost:3000", origin: "https://localhost:3000" }],
    ])("should accept %s", async (_, headers) => {
        expect.assertions(2);

        await expect(send({ headers })).resolves.toBe(200);

        expect(launch).toHaveBeenCalledTimes(1);
    });

    it("should accept a custom host name only when it is allowed", async () => {
        expect.assertions(5);

        const headers = { host: "shop.test:3000", origin: "http://shop.test:3000" };

        await expect(send({ headers })).resolves.toBe(403);
        await expect(send({ headers }, { allowedHosts: ["Shop.test"] })).resolves.toBe(200);
        await expect(send({ headers: { ...headers, "sec-fetch-site": "cross-site" } }, { allowedHosts: ["shop.test"] })).resolves.toBe(403);
        await expect(send({ headers: { host: "shop.test:3000" } }, { allowedHosts: ["shop.test"] })).resolves.toBe(403);

        expect(launch).toHaveBeenCalledTimes(1);
    });

    it("should accept an allowed origin when a proxy replaces the host", async () => {
        expect.assertions(3);

        const headers = { host: "localhost:3000", origin: "http://shop.test" };

        await expect(send({ headers })).resolves.toBe(403);
        await expect(send({ headers }, { allowedHosts: ["shop.test"] })).resolves.toBe(200);
        await expect(send({ headers: { ...headers, origin: "https://evil.example" } }, { allowedHosts: ["shop.test"] })).resolves.toBe(403);
    });

    it.each(["node", "rm", "sh", "python3", "-R", "constructor", "__proto__"])("should not start %s as an editor", async (editor) => {
        expect.assertions(2);

        await send({ url: `/__open-in-editor?file=index.ts&editor=${editor}` });
        await send({ body: { editor, file: "index.ts" }, method: "POST" });

        expect(launch.mock.calls.map(([name]) => name)).toStrictEqual([undefined, undefined]);
        expect(launch.mock.calls.every(([, url]) => !url?.includes("editor="))).toBe(true);
    });

    it.each(["code", "webstorm", "notepad++", "android-studio"])("should start %s, which the editor selector offers", async (editor) => {
        expect.assertions(1);

        await send({ body: { editor, file: "index.ts" }, method: "POST" });

        expect(launch.mock.calls[0]?.[0]).toBe(editor);
    });
});
