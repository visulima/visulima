import type { Writable } from "node:stream";

import type { Options as RfsOptions } from "rotating-file-stream";

import SafeStreamHandler from "../../../utils/stream/safe-stream-handler";

// rotating-file-stream 4 overloads `createStream` on whether `rotate` is set, which the plain
// `Options` of the 3.x and 4.x lines matches neither of; restate the one signature used here.
type CreateRotatingStream = (filename: string, options: RfsOptions) => Writable;

/**
 * Rotating File Stream.
 *
 * A wrapper for the `rotating-file-stream` module that provides optional immediate
 * writing to disk by creating and closing a new stream on each write operation.
 * This is useful for ensuring log messages are written immediately rather than buffered.
 * @example
 * ```typescript
 * // Buffered writing (default)
 * const bufferedStream = new RotatingFileStream("/var/log/app.log", false, {
 *   interval: "1d",
 *   size: "10M"
 * });
 *
 * // Immediate writing
 * const immediateStream = new RotatingFileStream("/var/log/app.log", true, {
 *   interval: "1d"
 * });
 * ```
 */
class RotatingFileStream {
    readonly #filePath: string;

    readonly #immediate: boolean;

    readonly #stream: Writable | undefined;

    readonly #options: RfsOptions;

    readonly #createRfsStream: CreateRotatingStream | undefined;

    readonly #handler: SafeStreamHandler | undefined;

    /**
     * Creates a new RotatingFileStream instance.
     * @param filePath Path to the log file
     * @param writeImmediately Whether to write immediately or buffer writes
     * @param options Options for the rotating file stream
     * @throws {Error} If the 'rotating-file-stream' package is not installed
     */
    public constructor(filePath: string, writeImmediately = false, options: RfsOptions = {}) {
        this.#filePath = filePath;
        this.#immediate = writeImmediately;
        this.#options = options;

        try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports,global-require
            this.#createRfsStream = (require("rotating-file-stream") as { createStream: CreateRotatingStream }).createStream;
        } catch {
            throw new Error("The 'rotating-file-stream' package is missing. Make sure to install the 'rotating-file-stream' package.");
        }

        if (!this.#immediate) {
            this.#stream = this.#createRfsStream(this.#filePath, options);
            this.#handler = new SafeStreamHandler(this.#stream, this.#filePath);
        }
    }

    /**
     * Writes a message to the rotating file stream.
     *
     * If writeImmediately was set to true in the constructor, a new stream
     * is created for each write operation. Otherwise, uses the buffered stream.
     * @param message The message to write to the file
     */
    public write(message: string): void {
        if (this.#immediate) {
            const fileStream = (this.#createRfsStream as CreateRotatingStream)(this.#filePath, this.#options);
            const stream = new SafeStreamHandler(fileStream, this.#filePath);

            stream.write(message);
            stream.end();

            return;
        }

        (this.#handler as SafeStreamHandler).write(message);
    }

    /**
     * Ends the rotating file stream.
     *
     * Closes the underlying stream. When `writeImmediately` is not `true`,
     * calling `write` after calling this method will throw an error.
     */
    public end(): void {
        if (this.#stream !== undefined) {
            this.#stream.end();
        }
    }
}

export default RotatingFileStream;
