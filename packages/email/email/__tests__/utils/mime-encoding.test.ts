import { describe, expect, it } from "vitest";

import decodeMimeHeaderValue from "../../src/utils/decode-mime-header";
import { encodeFoldedHeader, encodeMimeHeaderValue } from "../../src/utils/encode-mime-header";
import { decodeQuotedPrintable, encodeQuotedPrintable } from "../../src/utils/quoted-printable";

describe(encodeMimeHeaderValue, () => {
    it("should leave ASCII unchanged", () => {
        expect.assertions(1);

        expect(encodeMimeHeaderValue("Hello World")).toBe("Hello World");
    });

    it("should encode non-ASCII as a B encoded-word", () => {
        expect.assertions(1);

        expect(encodeMimeHeaderValue("Grüße")).toBe("=?UTF-8?B?R3LDvMOfZQ==?=");
    });

    it("should split long non-ASCII values into multiple encoded-words", () => {
        expect.assertions(2);

        const encoded = encodeMimeHeaderValue("ä".repeat(100));
        const words = encoded.split(" ");

        expect(words.length).toBeGreaterThan(1);
        // Each encoded-word must stay <= 75 chars.
        expect(words.every((word) => word.length <= 75)).toBe(true);
    });
});

/**
 * Reads the value back out of a (possibly folded) header field.
 * @param field The header field produced by {@link encodeFoldedHeader}.
 * @returns The decoded value.
 */
const readHeader = (field: string): string => decodeMimeHeaderValue(field.slice(field.indexOf(":") + 1).trimStart());

describe(encodeFoldedHeader, () => {
    it("should fold a long ASCII value at whitespace so no line exceeds 78 characters", () => {
        expect.assertions(3);

        const subject = Array.from({ length: 40 }, (_, index) => `word${String(index)}`).join(" ");
        const field = encodeFoldedHeader("Subject", subject);
        const lines = field.split("\r\n");

        expect(lines.length).toBeGreaterThan(1);
        expect(lines.every((line) => line.length <= 78)).toBe(true);
        expect(readHeader(field)).toBe(subject);
    });

    it("should keep runs of whitespace when folding", () => {
        expect.assertions(2);

        const subject = `${"a".repeat(60)}   ${"b".repeat(70)}\t${"c".repeat(10)}`;
        const field = encodeFoldedHeader("Subject", subject);

        expect(field.split("\r\n").every((line) => line.length <= 78)).toBe(true);
        expect(readHeader(field)).toBe(subject);
    });

    it("should fall back to encoded-words for an ASCII value with no whitespace longer than 998 characters", () => {
        expect.assertions(3);

        const subject = "x".repeat(2000);
        const field = encodeFoldedHeader("Subject", subject);
        const lines = field.split("\r\n");

        expect(lines.length).toBeGreaterThan(1);
        expect(lines.every((line) => line.length <= 998)).toBe(true);
        expect(readHeader(field)).toBe(subject);
    });

    it("should fold a long non-ASCII value across lines of at most 78 characters", () => {
        expect.assertions(4);

        const subject = "Grüße aus München — café ☕ ".repeat(10).trim();
        const field = encodeFoldedHeader("Subject", subject);
        const lines = field.split("\r\n");

        expect(lines.length).toBeGreaterThan(1);
        expect(lines.every((line) => line.length <= 78)).toBe(true);
        expect(lines.slice(1).every((line) => line.startsWith(" =?UTF-8?B?"))).toBe(true);
        expect(readHeader(field)).toBe(subject);
    });

    it("should strip CR/LF before folding so a value cannot inject headers", () => {
        expect.assertions(3);

        const visible = "word ".repeat(30).trim();
        const field = encodeFoldedHeader("Subject", `${visible}\r\nBcc: victim@example.com`);

        expect(field.split("\r\n").length).toBeGreaterThan(1);
        expect(field).not.toContain("Bcc:");
        expect(readHeader(field)).toBe(visible);
    });
});

describe(decodeMimeHeaderValue, () => {
    it("should unfold CRLF followed by whitespace", () => {
        expect.assertions(2);

        expect(decodeMimeHeaderValue("Hello\r\n World")).toBe("Hello World");
        expect(decodeMimeHeaderValue("=?UTF-8?B?R3LDvA==?=\r\n =?UTF-8?B?w59l?=")).toBe("Grüße");
    });

    it("should decode a B encoded-word", () => {
        expect.assertions(1);

        expect(decodeMimeHeaderValue("=?UTF-8?B?R3LDvMOfZQ==?=")).toBe("Grüße");
    });

    it("should decode a Q encoded-word", () => {
        expect.assertions(1);

        expect(decodeMimeHeaderValue("=?UTF-8?Q?Gr=C3=BC=C3=9Fe?=")).toBe("Grüße");
    });

    it("should round-trip with the encoder", () => {
        expect.assertions(1);

        const original = "Grüße aus München — café ☕";

        expect(decodeMimeHeaderValue(encodeMimeHeaderValue(original))).toBe(original);
    });

    it("should leave plain values unchanged", () => {
        expect.assertions(1);

        expect(decodeMimeHeaderValue("Plain Subject")).toBe("Plain Subject");
    });
});

describe("quoted-printable", () => {
    it("should encode non-ASCII octets", () => {
        expect.assertions(1);

        expect(encodeQuotedPrintable("Grüße")).toBe("Gr=C3=BC=C3=9Fe");
    });

    it("should round-trip (line breaks normalised to CRLF)", () => {
        expect.assertions(1);

        // The encoder emits MIME-standard CRLF line endings; round-trip preserves CRLF.
        const original = "Grüße aus München\r\nLine two — café ☕";

        expect(decodeQuotedPrintable(encodeQuotedPrintable(original))).toBe(original);
    });

    it("should encode an equals sign", () => {
        expect.assertions(1);

        expect(encodeQuotedPrintable("a=b")).toBe("a=3Db");
    });

    it("should encode trailing whitespace", () => {
        expect.assertions(1);

        expect(encodeQuotedPrintable("hello ")).toBe("hello=20");
    });
});

describe("encodeFoldedHeader edge cases", () => {
    it("should keep U+FEFF at the start of the value and at a word boundary", () => {
        expect.assertions(2);

        // 45 octets fill one encoded-word, so the second U+FEFF starts the next word's chunk.
        const atBoundary = `${"a".repeat(42)}é\uFEFFb`;

        for (const original of ["\uFEFFSubject é", atBoundary]) {
            const field = encodeFoldedHeader("X", original);

            expect(decodeMimeHeaderValue(field.slice("X: ".length))).toBe(original);
        }
    });

    it("should fold a value of long whitespace runs in linear time", () => {
        expect.assertions(1);

        const value = `${"a\t".repeat(50_000)}b`;
        const started = performance.now();

        encodeFoldedHeader("Subject", value);

        expect(performance.now() - started).toBeLessThan(1000);
    });
});
