import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    buildUrl,
    deleteRequest,
    extractFileMetaFromHeaders,
    fetchFile,
    fetchHead,
    fetchJson,
    parseApiError,
    patchChunk,
    putFile,
} from "../../src/core/query-client";
import { MockXMLHttpRequest } from "../mock-xhr";

// Mock fetch globally
const mockFetch = vi.fn();

// Extended MockXMLHttpRequest with custom getResponseHeader for query-client tests
class CustomMockXMLHttpRequest extends MockXMLHttpRequest {
    public override getResponseHeader = vi.fn((name: string) => {
        if (name === "ETag") {
            return "\"test-etag\"";
        }

        if (name === "Location") {
            return "https://api.example.com/file/123";
        }

        return undefined;
    });
}

describe("query-client", () => {
    beforeEach(() => {
        globalThis.fetch = mockFetch;
        globalThis.XMLHttpRequest = CustomMockXMLHttpRequest as unknown as typeof XMLHttpRequest;
        vi.clearAllMocks();
    });

    describe(parseApiError, () => {
        it("should parse API error response", async () => {
            expect.assertions(1);

            const response = Response.json(
                {
                    error: {
                        code: "VALIDATION_ERROR",
                        message: "Invalid input",
                    },
                },
                { status: 400, statusText: "Bad Request" },
            );

            const error = await parseApiError(response);

            expect(error.message).toBe("Invalid input");
        });

        it("should handle non-JSON error response", async () => {
            expect.assertions(1);

            const response = new Response("Internal Server Error", { status: 500, statusText: "Internal Server Error" });

            const error = await parseApiError(response);

            expect(error.message).toBe("Request failed: 500 Internal Server Error");
        });
    });

    describe(extractFileMetaFromHeaders, () => {
        it("should extract file metadata from headers", () => {
            expect.assertions(4);

            const headers = new Headers({
                "Content-Length": "1024",
                "Content-Type": "image/jpeg",
                ETag: "\"test-etag\"",
                "Last-Modified": "Wed, 21 Oct 2015 07:28:00 GMT",
            });

            const fileMeta = extractFileMetaFromHeaders("file-123", headers);

            expect(fileMeta.id).toBe("file-123");
            expect(fileMeta.contentType).toBe("image/jpeg");
            expect(fileMeta.size).toBe(1024);
            expect(fileMeta.createdAt).toBeDefined();
        });

        it("should handle missing headers", () => {
            expect.assertions(3);

            const headers = new Headers();

            const fileMeta = extractFileMetaFromHeaders("file-123", headers);

            expect(fileMeta.id).toBe("file-123");
            expect(fileMeta.contentType).toBeUndefined();
            expect(fileMeta.size).toBeUndefined();
        });
    });

    describe(buildUrl, () => {
        it("should build URL with query parameters", () => {
            expect.assertions(3);

            const url = buildUrl("https://api.example.com", "/files", { active: true, limit: 10, page: 1 });

            expect(url).toContain("page=1");
            expect(url).toContain("limit=10");
            expect(url).toContain("active=true");
        });

        it("should handle base URL without trailing slash", () => {
            expect.assertions(1);

            const url = buildUrl("https://api.example.com", "/files");

            expect(url).toBe("https://api.example.com/files");
        });

        it("should handle base URL with trailing slash", () => {
            expect.assertions(1);

            const url = buildUrl("https://api.example.com/", "/files");

            expect(url).toBe("https://api.example.com/files");
        });

        it.each([
            "//evil.example/x",
            String.raw`/\evil.example/x`,
            "../users/42",
            "a/../../users/42",
            "%2e%2e/users/42",
            ".\t./users/42",
            ".\n./users/42",
            "/other",
        ])("should throw instead of leaving the endpoint for %j", (id) => {
            expect.assertions(1);

            expect(() => buildUrl("https://api.example.com/api/files", id)).toThrow("must stay below the endpoint");
        });

        it("should keep ids, nested keys, extensions and sub-resources below the endpoint", () => {
            expect.assertions(5);

            const base = "https://api.example.com/api/files";

            expect(buildUrl(base, "abc")).toBe(`${base}/abc`);
            expect(buildUrl(base, "abc/metadata")).toBe(`${base}/abc/metadata`);
            expect(buildUrl(base, "abc.png")).toBe(`${base}/abc.png`);
            expect(buildUrl(base, "folder/sub/abc")).toBe(`${base}/folder/sub/abc`);
            expect(buildUrl(`${base}/`, "")).toBe(`${base}/`);
        });

        it("should keep ? and # in an id as part of the path", () => {
            expect.assertions(1);

            expect(buildUrl("https://api.example.com/api/files", "a?b#c", { w: 1 })).toBe("https://api.example.com/api/files/a%3Fb%23c?w=1");
        });

        it("should accept a relative endpoint", () => {
            expect.assertions(11);

            expect(buildUrl("/api/files", "abc", { w: 1 })).toBe("/api/files/abc?w=1");
            expect(() => buildUrl("/api/files", "../x")).toThrow("must stay below the endpoint");
            expect(() => buildUrl("/", ".//evil.example/x")).toThrow("must stay below the endpoint");
            expect(() => buildUrl("https://api.example.com", "//evil.example/x")).toThrow("must stay below the endpoint");
            expect(() => buildUrl("https://api.example.com/files", "..%2fadmin")).toThrow("must stay below the endpoint");
            expect(buildUrl("https://api.example.com/files", "folder%2Fabc")).toBe("https://api.example.com/files/folder%2Fabc");
            expect(buildUrl("https://api.example.com/files?tenant=1", "abc", { w: 1 })).toBe("https://api.example.com/files/abc?tenant=1&w=1");
            expect(buildUrl("../api/files", "abc")).toBe("../api/files/abc");
            expect(buildUrl("//cdn.example/files", "abc")).toBe("//cdn.example/files/abc");
            expect(buildUrl("https://api.example.com/files", "tenant:42")).toBe("https://api.example.com/files/tenant:42");
            expect(buildUrl("https://api.example.com/files", "https://evil.example/x")).toBe("https://api.example.com/files/https://evil.example/x");
        });

        it("should skip undefined parameters", () => {
            expect.assertions(2);

            const url = buildUrl("https://api.example.com", "/files", { limit: undefined, page: 1 });

            expect(url).toContain("page=1");
            expect(url).not.toContain("limit");
        });
    });

    describe(fetchFile, () => {
        it("should fetch file successfully", async () => {
            expect.assertions(1);

            const mockBlob = new Blob(["test content"], { type: "image/jpeg" });

            mockFetch.mockResolvedValueOnce({
                blob: () => Promise.resolve(mockBlob),
                ok: true,
            });

            const result = await fetchFile("https://api.example.com/file/123");

            expect(result).toBe(mockBlob);
        });

        it("should throw error on failed request", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                json: async () => {
                    return {
                        error: {
                            code: "NOT_FOUND",
                            message: "File not found",
                        },
                    };
                },
                ok: false,
                status: 404,
                statusText: "Not Found",
            });

            await expect(fetchFile("https://api.example.com/file/123")).rejects.toThrow("File not found");
        });
    });

    describe(fetchJson, () => {
        it("should fetch JSON successfully", async () => {
            expect.assertions(1);

            const mockData = { id: "123", name: "test" };

            mockFetch.mockResolvedValueOnce({
                json: async () => mockData,
                ok: true,
            });

            const result = await fetchJson<{ id: string; name: string }>("https://api.example.com/data");

            expect(result).toStrictEqual(mockData);
        });

        it("should throw error on failed request", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                json: async () => {
                    return {
                        error: {
                            code: "ERROR",
                            message: "Request failed",
                        },
                    };
                },
                ok: false,
                status: 500,
                statusText: "Internal Server Error",
            });

            await expect(fetchJson("https://api.example.com/data")).rejects.toThrow("Request failed");
        });
    });

    describe(fetchHead, () => {
        it("should fetch headers successfully", async () => {
            expect.assertions(1);

            const mockHeaders = new Headers({
                "Content-Length": "1024",
                "Content-Type": "image/jpeg",
            });

            mockFetch.mockResolvedValueOnce({
                headers: mockHeaders,
                ok: true,
            });

            const result = await fetchHead("https://api.example.com/file/123");

            expect(result).toBe(mockHeaders);
        });

        it("should throw error on failed request", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                json: async () => {
                    return {
                        error: {
                            code: "ERROR",
                            message: "Request failed",
                        },
                    };
                },
                ok: false,
                status: 404,
                statusText: "Not Found",
            });

            await expect(fetchHead("https://api.example.com/file/123")).rejects.toThrow("Request failed");
        });
    });

    describe(deleteRequest, () => {
        it("should delete successfully", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                ok: true,
            });

            await expect(deleteRequest("https://api.example.com/file/123")).resolves.not.toThrow();
        });

        it("should throw error on failed request", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                json: async () => {
                    return {
                        error: {
                            code: "ERROR",
                            message: "Delete failed",
                        },
                    };
                },
                ok: false,
                status: 500,
                statusText: "Internal Server Error",
            });

            await expect(deleteRequest("https://api.example.com/file/123")).rejects.toThrow("Delete failed");
        });
    });

    describe(putFile, () => {
        it("should upload file successfully", async () => {
            expect.assertions(3);

            const file = new File(["test content"], "test.txt", { type: "text/plain" });
            const onProgress = vi.fn();

            const result = await putFile("https://api.example.com/file/123", file, onProgress);

            expect(result.etag).toBe("\"test-etag\"");
            expect(result.location).toBe("https://api.example.com/file/123");
            expect(onProgress).toHaveBeenCalledWith(expect.any(Number));
        });

        it("should handle upload without progress callback", async () => {
            expect.assertions(1);

            const file = new File(["test content"], "test.txt", { type: "text/plain" });

            const result = await putFile("https://api.example.com/file/123", file);

            expect(result.etag).toBe("\"test-etag\"");
        });
    });

    describe(patchChunk, () => {
        it("should upload chunk successfully", async () => {
            expect.assertions(3);

            const chunk = new Blob(["chunk data"], { type: "application/octet-stream" });

            mockFetch.mockResolvedValueOnce({
                headers: new Headers({
                    ETag: "\"chunk-etag\"",
                    "X-Upload-Complete": "false",
                    "X-Upload-Offset": "100",
                }),
                ok: true,
            });

            const result = await patchChunk("https://api.example.com/upload/123", chunk, 0);

            expect(result.uploadOffset).toBe(100);
            expect(result.uploadComplete).toBe(false);
            expect(result.etag).toBe("\"chunk-etag\"");
        });

        it("should include checksum in headers when provided", async () => {
            expect.assertions(1);

            const chunk = new Blob(["chunk data"], { type: "application/octet-stream" });

            mockFetch.mockResolvedValueOnce({
                headers: new Headers({
                    "X-Upload-Offset": "100",
                }),
                ok: true,
            });

            await patchChunk("https://api.example.com/upload/123", chunk, 0, "abc123");

            expect(mockFetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    headers: expect.objectContaining({
                        "X-Chunk-Checksum": "abc123",
                    }),
                }),
            );
        });

        it("should throw error on failed request", async () => {
            expect.assertions(1);

            mockFetch.mockResolvedValueOnce({
                json: async () => {
                    return {
                        error: {
                            code: "ERROR",
                            message: "Upload failed",
                        },
                    };
                },
                ok: false,
                status: 500,
                statusText: "Internal Server Error",
            });

            const chunk = new Blob(["chunk data"], { type: "application/octet-stream" });

            await expect(patchChunk("https://api.example.com/upload/123", chunk, 0)).rejects.toThrow("Upload failed");
        });
    });
});
