import { EventEmitter } from "node:events";
import { rm, writeFile } from "node:fs/promises";
import { Readable } from "node:stream";

import { createRequest, createResponse } from "node-mocks-http";
import { temporaryDirectory } from "tempy";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import RestFetch from "../../src/handler/rest/rest-fetch";
import DiskStorage from "../../src/storage/local/disk-storage";
import MemoryStorage from "../../src/storage/memory/memory-storage";
import { HeaderUtilities } from "../../src/utils/headers";
import { storageOptions } from "../__helpers__/config";
import TestUploader from "../__helpers__/handler/test-uploader";

describe("range request functionality", () => {
    let uploader: TestUploader;
    let directory: string;
    let storage: DiskStorage;

    beforeAll(async () => {
        directory = temporaryDirectory();
        storage = new DiskStorage({ ...storageOptions, directory });

        // Wait for storage to be ready
        await new Promise((resolve) => {
            const checkReady = () => {
                if (storage.isReady) {
                    resolve(undefined);
                } else {
                    setTimeout(checkReady, 10);
                }
            };

            checkReady();
        });
    });

    afterAll(async () => {
        try {
            await rm(directory, { force: true, recursive: true });
        } catch {
            // ignore if directory doesn't exist
        }
    });

    beforeEach(() => {
        uploader = new TestUploader({ storage });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe("range header parsing", () => {
        it("should parse valid range headers correctly", () => {
            expect.assertions(4);

            expect(uploader.parseRangeHeader("bytes=0-99", 1000)).toStrictEqual({ end: 99, start: 0 });
            expect(uploader.parseRangeHeader("bytes=100-199", 1000)).toStrictEqual({ end: 199, start: 100 });
            expect(uploader.parseRangeHeader("bytes=950-", 1000)).toStrictEqual({ end: 999, start: 950 });
            expect(uploader.parseRangeHeader("bytes=-50", 1000)).toStrictEqual({ end: 999, start: 950 });
        });

        it("should return null for invalid range headers", () => {
            expect.assertions(6);

            expect(uploader.parseRangeHeader("bytes=200-100", 1000)).toBeUndefined(); // Start > End
            // Start >= fileSize is unsatisfiable (416); an end past the file is the remainder (RFC 9110 §14.1.2).
            expect(() => uploader.parseRangeHeader("bytes=1000-1100", 1000)).toThrow(expect.objectContaining({ status: 416 }));
            expect(uploader.parseRangeHeader("bytes=500-1500", 1000)).toStrictEqual({ end: 999, start: 500 });
            expect(uploader.parseRangeHeader("invalid", 1000)).toBeUndefined(); // Invalid format
            expect(uploader.parseRangeHeader("bytes=0-99,100-199", 1000)).toBeUndefined(); // Multiple ranges
            expect(uploader.parseRangeHeader("range=0-99", 1000)).toBeUndefined(); // Wrong prefix
        });

        it("should handle edge cases", () => {
            expect.assertions(3);

            expect(uploader.parseRangeHeader("bytes=0-0", 1000)).toStrictEqual({ end: 0, start: 0 }); // Single byte
            expect(uploader.parseRangeHeader("bytes=999-999", 1000)).toStrictEqual({ end: 999, start: 999 }); // Last byte
            expect(uploader.parseRangeHeader("bytes=-1", 1000)).toStrictEqual({ end: 999, start: 999 }); // Last byte
        });
    });

    describe("streaming with range requests", () => {
        it("should handle range requests for streaming downloads", async () => {
            expect.assertions(4);

            // Mock storage methods
            const getMetaSpy = vi.spyOn(storage, "getMeta").mockResolvedValue({
                bytesWritten: 1000,
                contentType: "application/octet-stream",
                createdAt: new Date(),
                id: "range-test-file",
                metadata: {},
                name: "range-test.dat",
                originalName: "range-test.dat",
                size: 1000,
                status: "completed" as const,
            });

            const getStreamSpy = vi.spyOn(storage, "getStream").mockResolvedValue({
                headers: {
                    "content-length": "1000",
                    "content-type": "application/octet-stream",
                },
                size: 1000,
                stream: Readable.from(Buffer.from("x".repeat(1000))),
            });

            const request = createRequest({
                headers: { range: "bytes=100-299" }, // Request bytes 100-299 (200 bytes)
                method: "GET",
                url: "/files/range-test-file",
            });
            const response = createResponse();

            await uploader.handle(request, response);

            expect(getMetaSpy).toHaveBeenCalledWith("range-test-file");
            expect(getStreamSpy).toHaveBeenCalledWith({ id: "range-test-file" });
            expect(response.statusCode).toBe(206); // Partial content for range requests
            expect(response.getHeader("accept-ranges")).toBe("bytes");

            getMetaSpy.mockRestore();
            getStreamSpy.mockRestore();
        });

        it("should handle suffix range requests", async () => {
            expect.assertions(2);

            const getMetaSpy = vi.spyOn(storage, "getMeta").mockResolvedValue({
                bytesWritten: 1000,
                contentType: "text/plain",
                createdAt: new Date(),
                id: "e8fed598250d10ea-7f59007b4b7cf67-suffix",
                metadata: {},
                name: "suffix-test.txt",
                originalName: "suffix-test.txt",
                size: 1000,
                status: "completed" as const,
            });

            const getStreamSpy = vi.spyOn(storage, "getStream").mockResolvedValue({
                headers: { "content-type": "text/plain" },
                size: 1000,
                stream: Readable.from(Buffer.from("x".repeat(1000))),
            });

            const request = createRequest({
                headers: { range: "bytes=-100" }, // Last 100 bytes
                method: "GET",
                url: "/files/e8fed598250d10ea-7f59007b4b7cf67-suffix",
            });
            const response = createResponse();

            await uploader.handle(request, response);

            expect(response.statusCode).toBe(206); // Partial content for range requests
            expect(response.getHeader("accept-ranges")).toBe("bytes");

            getMetaSpy.mockRestore();
            getStreamSpy.mockRestore();
        });

        it("should handle prefix range requests", async () => {
            expect.assertions(2);

            const getMetaSpy = vi.spyOn(storage, "getMeta").mockResolvedValue({
                bytesWritten: 1000,
                contentType: "text/plain",
                createdAt: new Date(),
                id: "e8fed598250d10ea-7f59007b4b7cf67-prefix",
                metadata: {},
                name: "prefix-test.txt",
                originalName: "prefix-test.txt",
                size: 1000,
                status: "completed" as const,
            });

            const getStreamSpy = vi.spyOn(storage, "getStream").mockResolvedValue({
                headers: { "content-type": "text/plain" },
                size: 1000,
                stream: Readable.from(Buffer.from("x".repeat(1000))),
            });

            const request = createRequest({
                headers: { range: "bytes=500-" }, // From byte 500 to end
                method: "GET",
                url: "/files/e8fed598250d10ea-7f59007b4b7cf67-prefix",
            });
            const response = createResponse();

            await uploader.handle(request, response);

            expect(response.statusCode).toBe(206); // Partial content for range requests
            expect(response.getHeader("accept-ranges")).toBe("bytes");

            getMetaSpy.mockRestore();
            getStreamSpy.mockRestore();
        });

        it("should return 200 for invalid range headers", async () => {
            expect.assertions(2);

            // Create the actual file on disk
            const filePath = `${directory}/invalid-range-test`;

            await writeFile(filePath, "x".repeat(1000)); // Create 1000 byte file

            // Create metadata file
            const metaPath = `${directory}/invalid-range-test.META`;

            await writeFile(
                metaPath,
                JSON.stringify({
                    bytesWritten: 1000,
                    contentType: "text/plain",
                    createdAt: new Date().toISOString(),
                    id: "invalid-range-test",
                    metadata: {},
                    name: "invalid-range-test.txt",
                    originalName: "invalid-range-test.txt",
                    size: 1000,
                    status: "completed",
                }),
            );

            const request = createRequest({
                headers: { range: "bytes=200-100" }, // Invalid: start > end
                method: "GET",
                url: "/files/invalid-range-test",
            });
            const response = createResponse();

            await uploader.handle(request, response);

            // Should fall back to regular 200 response for invalid range
            expect(response.statusCode).toBe(200);
            expect(response.getHeader("accept-ranges")).toBe("bytes"); // Still advertise range support
        });
    });

    describe("range request body content", () => {
        const makeSequentialBuffer = (length: number): Buffer => {
            const buffer = Buffer.alloc(length);

            for (let index = 0; index < length; index += 1) {
                buffer[index] = index % 256;
            }

            return buffer;
        };

        it.each([
            ["bytes=100-299", 100, 299],
            ["bytes=0-0", 0, 0],
            ["bytes=500-", 500, 999],
            ["bytes=-100", 900, 999],
        ])("streams exactly the requested byte slice for %s", async (rangeHeader, start, end) => {
            expect.assertions(3);

            const full = makeSequentialBuffer(1000);

            const getMetaSpy = vi.spyOn(storage, "getMeta").mockResolvedValue({
                bytesWritten: 1000,
                contentType: "application/octet-stream",
                createdAt: new Date(),
                id: "range-body-test",
                metadata: {},
                name: "range-body-test.dat",
                originalName: "range-body-test.dat",
                size: 1000,
                status: "completed" as const,
            });

            const getStreamSpy = vi.spyOn(storage, "getStream").mockResolvedValue({
                headers: { "content-type": "application/octet-stream" },
                size: 1000,
                stream: Readable.from(full),
            });

            const request = createRequest({
                headers: { range: rangeHeader },
                method: "GET",
                url: "/files/range-body-test",
            });
            // node-mocks-http's default event emitter is a no-op; supply a real one
            // so stream "end"/"drain" wiring in pipeWithBackpressure actually fires.
            const response = createResponse({ eventEmitter: EventEmitter });

            // node-mocks-http's write() returns undefined; make it behave like a
            // fast consumer that never applies backpressure so the pipe drains to
            // completion (a real socket would emit "drain").
            const originalWrite = response.write.bind(response);

            response.write = ((...arguments_: unknown[]) => {
                (originalWrite as (...writeArguments: unknown[]) => unknown)(...arguments_);

                return true;
            }) as typeof response.write;

            const finished = new Promise<void>((resolve) => {
                response.on("end", () => resolve());
            });

            await uploader.handle(request, response);
            await finished;

            expect(response.statusCode).toBe(206);
            expect(response.getHeader("content-length")).toBe(end - start + 1);
            expect(response._getBuffer()).toStrictEqual(full.subarray(start, end + 1));

            getMetaSpy.mockRestore();
            getStreamSpy.mockRestore();
        });
    });

    describe("/:id/download", () => {
        it("should serve a ranged download as an attachment with an RFC 8187 file name", async () => {
            expect.assertions(4);

            const memory = new MemoryStorage();
            const rest = new RestFetch({ storage: memory });
            const created = await rest.fetch(
                new Request("http://localhost/files", {
                    body: "x".repeat(1000),
                    headers: { "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent("bericht ü.txt")}`, "content-length": "1000", "content-type": "text/plain" },
                    method: "POST",
                }),
            );
            const { id } = (await created.json()) as { id: string };
            const response = await rest.fetch(new Request(`http://localhost/files/${id}/download`, { headers: { range: "bytes=0-99" } }));

            expect(response.status).toBe(206);
            expect(response.headers.get("content-range")).toBe("bytes 0-99/1000");
            expect(response.headers.get("content-disposition")).toBe(`attachment; filename="bericht _.txt"; filename*=UTF-8''bericht%20%C3%BC.txt`);
            await expect(response.text()).resolves.toHaveLength(100);
        });

        it("should serve a file whose stored name holds a lone surrogate", async () => {
            expect.assertions(3);

            const rest = new RestFetch({ storage: new MemoryStorage() });
            const created = await rest.fetch(
                new Request("http://localhost/files", {
                    body: "hello",
                    // The escape is plain ASCII on the wire; JSON.parse turns it into half a surrogate pair.
                    headers: { "content-length": "5", "content-type": "text/plain", "x-file-metadata": String.raw`{"name":"a\ud800.txt"}` },
                    method: "POST",
                }),
            );
            const { id } = (await created.json()) as { id: string };
            const response = await rest.fetch(new Request(`http://localhost/files/${id}/download`, { headers: { range: "bytes=0-0" } }));

            expect(response.status).toBe(206);
            expect(response.headers.get("content-disposition")).toBe(`attachment; filename="a_.txt"; filename*=UTF-8''a%EF%BF%BD.txt`);
            await expect(response.text()).resolves.toBe("h");
        });

        it("should not open the file when the Content-Disposition header can't be built", async () => {
            expect.assertions(2);

            const memory = new MemoryStorage();
            const rest = new RestFetch({ storage: memory });
            const created = await rest.fetch(
                new Request("http://localhost/files", { body: "hello", headers: { "content-length": "5", "content-type": "text/plain" }, method: "POST" }),
            );
            const { id } = (await created.json()) as { id: string };
            const getStreamSpy = vi.spyOn(memory, "getStream");

            vi.spyOn(HeaderUtilities, "createContentDisposition").mockImplementation(() => {
                throw new URIError("URI malformed");
            });

            const response = await rest.fetch(new Request(`http://localhost/files/${id}/download`, { headers: { range: "bytes=0-0" } }));

            expect(response.status).toBe(500);
            // An opened stream would have no response to consume or close it.
            expect(getStreamSpy).not.toHaveBeenCalled();
        });
    });
});
