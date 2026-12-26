import { describe, expect, it } from "vitest";

import { resolveContentType } from "../../src/handler/base/base-handler-core";
import RestFetch from "../../src/handler/rest/rest-fetch";
import MemoryStorage from "../../src/storage/memory/memory-storage";
import type { BaseStorageOptions } from "../../src/storage/types";

const page = "<!doctype html><script>alert(document.domain)</script>";

const upload = async (contentType: string, options: Partial<BaseStorageOptions> = {}, body = page, allowScripts?: boolean) => {
    const rest = new RestFetch({ allowScripts, storage: new MemoryStorage(options) });
    const response = await rest.fetch(
        new Request("https://app.test/files", { body, headers: { "content-length": String(body.length), "content-type": contentType }, method: "POST" }),
    );
    const id = new URL(response.headers.get("location") ?? "https://app.test/none").pathname.split("/").pop()?.split(".")[0] ?? "";
    const get = async (suffix = "", headers: HeadersInit = {}) => rest.fetch(new Request(`https://app.test/files/${id}${suffix}`, { headers }));

    return { get, status: response.status };
};

describe("content type of a stored file", () => {
    it.each([".html", ".htm", ".svg", ".xhtml", ".xml", ".js", ".pdf"])("should not turn an image into another kind of file for the extension %s", async (extension) => {
        expect.assertions(3);

        const { get, status } = await upload("image/png", { allowMIME: ["image/jpeg", "image/png", "image/webp"] });

        expect(status).toBe(201);

        const response = await get(extension);

        expect(response.status).toBe(200);
        expect(response.headers.get("content-type")).toBe("image/png");
    });

    it("should still refine an image type from an image extension", async () => {
        expect.assertions(1);

        const { get } = await upload("image/png");

        const { headers } = await get(".webp");

        expect(headers.get("content-type")).toBe("image/webp");
    });

    it.each(["image/png; a=b, text/html", "image/png, text/html", `image/png; a="b", text/html;charset=utf-8`, "image"])("should refuse an upload with the malformed type %s", async (contentType) => {
        expect.assertions(1);

        const { status } = await upload(contentType, { allowMIME: ["image/*"] });

        expect(status).toBe(415);
    });

    it("should not send the type of a provider that names two types", () => {
        expect.assertions(1);

        expect(resolveContentType("image/png; a=b, text/html", undefined)).toBe("application/octet-stream");
    });

    it.each(["video/webm;codecs=vp8,opus", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "text/plain;", `text/plain; x="a, text/html"`, "text/plain; charset=utf-8", String.raw`text/plain; charset="utf-8"; x="a, \"b"`, "application/vnd.api+json"])("should accept the type %s", async (contentType) => {
        expect.assertions(2);

        const { get, status } = await upload(contentType);

        const { headers } = await get();

        expect(status).toBe(201);
        expect(headers.get("content-type")).toBe(contentType);
    });

    it.each(["text/html", "text/html; charset=utf-8", "image/svg+xml", "application/xhtml+xml", "text/xml", "text/xsl", "multipart/x-mixed-replace; boundary=x", "Text/HTML"])("should not let a stored %s run scripts", async (contentType) => {
        expect.assertions(2);

        const { get } = await upload(contentType, { allowMIME: ["*/*", "multipart/x-mixed-replace"] });
        const { headers } = await get();

        expect(headers.get("content-security-policy")).toBe("sandbox");
        expect(headers.get("x-content-type-options")).toBe("nosniff");
    });

    it.each(["image/png", "application/pdf", "text/plain", "video/mp4"])("should send %s without a sandbox, which would break viewers", async (contentType) => {
        expect.assertions(2);

        const { get } = await upload(contentType);
        const { headers } = await get();

        expect(headers.get("content-security-policy")).toBeNull();
        expect(headers.get("x-content-type-options")).toBe("nosniff");
    });

    it.each(["text/html", "image/svg+xml"])("should let a stored %s run scripts with allowScripts, and still send nosniff", async (contentType) => {
        expect.assertions(3);

        const { get } = await upload(contentType, {}, page, true);
        const { headers } = await get();

        expect(headers.get("content-type")).toBe(contentType);
        expect(headers.get("content-security-policy")).toBeNull();
        expect(headers.get("x-content-type-options")).toBe("nosniff");
    });

    it("should not turn an image into a page with allowScripts", async () => {
        expect.assertions(1);

        const { get } = await upload("image/png", {}, page, true);
        const { headers } = await get(".html");

        expect(headers.get("content-type")).toBe("image/png");
    });

    it("should send the headers with a range and with a download", async () => {
        expect.assertions(4);

        const { get } = await upload("text/html", {}, page.padEnd(2048));
        const range = await get("", { range: "bytes=0-9" });
        const download = await get("/download");

        expect(range.status).toBe(206);
        expect(range.headers.get("content-security-policy")).toBe("sandbox");
        expect(download.headers.get("content-disposition")).toContain("attachment");
        expect(download.headers.get("content-security-policy")).toBe("sandbox");
    });
});
