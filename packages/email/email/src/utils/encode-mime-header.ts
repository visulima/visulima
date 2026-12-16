import { sanitizeHeaderValue } from "./sanitize-header";
import toBase64 from "./to-base64";

// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, sonarjs/different-types-comparison
const hasBuffer = globalThis.Buffer !== undefined;

// Matches any character outside the 7-bit US-ASCII range.
// eslint-disable-next-line no-control-regex
const NON_ASCII_REGEX = /[^\u0000-\u007F]/;

/**
 * Splits a value into foldable units: an optional whitespace run followed by a run of
 * non-whitespace, plus any trailing whitespace on its own. A fold (CRLF) is only ever inserted
 * before a unit's whitespace run. A single linear scan, so no input can make it backtrack.
 * @param value The header value.
 * @returns The units, which concatenate back to `value`.
 */
const foldSegments = (value: string): string[] => {
    const segments: string[] = [];
    let start = 0;
    let index = 0;

    while (index < value.length) {
        while (index < value.length && (value[index] === " " || value[index] === "\t")) {
            index += 1;
        }

        while (index < value.length && value[index] !== " " && value[index] !== "\t") {
            index += 1;
        }

        segments.push(value.slice(start, index));
        start = index;
    }

    return segments;
};

/** RFC 5322 §2.1.1: the recommended maximum line length, excluding the CRLF. */
const RECOMMENDED_LINE_LENGTH = 78;

/** RFC 5322 §2.1.1: the hard maximum line length, excluding the CRLF. */
const MAX_LINE_LENGTH = 998;

/** `=?UTF-8?B?` (10) + `?=` (2). */
const ENCODED_WORD_OVERHEAD = 12;

/**
 * Source octets per encoded-word: 45 octets become 60 base64 characters, a 72-character
 * encoded-word, under RFC 2047's 75 and under 78 once the folding space is added.
 */
const MAX_BYTES_PER_WORD = 45;

/**
 * Determines whether a header value is pure US-ASCII (and therefore needs no
 * RFC 2047 encoding).
 * @param value The header value to inspect.
 * @returns True when every code unit is in the printable/whitespace ASCII range.
 */
const isAscii = (value: string): boolean => !NON_ASCII_REGEX.test(value);

/**
 * Splits a value into RFC 2047 "B" encoded-words (base64, UTF-8).
 *
 * Splits on UTF-8 byte boundaries (never inside a multi-byte sequence) so each word decodes to
 * valid text on its own.
 * @param value The value to encode.
 * @param firstWordMaxBytes The octet budget for the first word, which shares its line with the header name.
 * @returns The encoded-words, in order.
 */
const encodeWords = (value: string, firstWordMaxBytes = MAX_BYTES_PER_WORD): string[] => {
    // ignoreBOM: a chunk that starts with U+FEFF must keep it, not have it dropped as a byte-order mark.
    const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
    const bytes: Uint8Array = hasBuffer ? Buffer.from(value, "utf8") : new TextEncoder().encode(value);

    const words: string[] = [];
    let offset = 0;

    while (offset < bytes.length) {
        let end = Math.min(offset + (words.length === 0 ? firstWordMaxBytes : MAX_BYTES_PER_WORD), bytes.length);

        // Back off the boundary so we never split a multi-byte UTF-8 sequence:
        // continuation bytes match 0b10xxxxxx (0x80-0xBF).
        if (end < bytes.length) {
            // eslint-disable-next-line no-bitwise
            while (end > offset && ((bytes[end] as number) & 0xc0) === 0x80) {
                end -= 1;
            }
        }

        words.push(`=?UTF-8?B?${toBase64(decoder.decode(bytes.subarray(offset, end)))}?=`);
        offset = end;
    }

    return words;
};

/**
 * Encodes a header value as RFC 2047 "B" encoded-words (base64) using UTF-8.
 *
 * Encoded-words are limited to 75 characters total per RFC 2047 §2, so long values are split into
 * multiple space-separated encoded-words. The result is a single line: use {@link encodeFoldedHeader}
 * for a whole header field, which folds it.
 * @param value The raw, possibly non-ASCII header value to encode.
 * @returns The RFC 2047 encoded representation, or the original value when it is already ASCII-only (callers still strip CR/LF separately).
 */
const encodeMimeHeaderValue = (value: string): string => {
    if (isAscii(value)) {
        return value;
    }

    return encodeWords(value).join(" ");
};

/**
 * Folds an ASCII header line at existing whitespace (RFC 5322 §2.2.3) so lines stay within 78
 * characters where the value allows it. A run without whitespace is never broken.
 * @param prefix The `Name:` part of the header line.
 * @param value The ASCII header value.
 * @returns The physical lines of the header field.
 */
const foldAtWhitespace = (prefix: string, value: string): string[] => {
    const segments = foldSegments(value);
    const lines: string[] = [];
    let current = `${prefix} ${segments.shift() ?? ""}`;

    for (const segment of segments) {
        // Trailing whitespace alone must not start a line of its own (a whitespace-only line).
        if (current.length + segment.length <= RECOMMENDED_LINE_LENGTH || segment.trim() === "") {
            current += segment;
        } else {
            lines.push(current);
            current = segment;
        }
    }

    lines.push(current);

    return lines;
};

/**
 * Builds a complete, folded header field: `Name: value`, with continuation lines joined by
 * CRLF + space (RFC 5322 §2.2.3).
 *
 * The value is CR/LF-sanitized first, so a caller-supplied value cannot inject headers. An ASCII
 * value is folded at its own whitespace; a non-ASCII value, or an ASCII one with a whitespace-free
 * run too long for a 998-character line, is written as RFC 2047 encoded-words, one per line.
 * @param name The header name, e.g. `Subject`.
 * @param value The raw header value.
 * @returns The header field, possibly spanning several CRLF-separated lines, without a trailing CRLF.
 */
const encodeFoldedHeader = (name: string, value: string): string => {
    const prefix = `${name}:`;
    const sanitized = sanitizeHeaderValue(value);

    if (isAscii(sanitized)) {
        const lines = foldAtWhitespace(prefix, sanitized);

        if (lines.every((line) => line.length <= MAX_LINE_LENGTH)) {
            return lines.join("\r\n");
        }
    }

    // The first word shares its line with `Name: `; budget whole base64 quads, and keep room for
    // any UTF-8 sequence (up to 4 octets) so the boundary back-off can never empty a word.
    const firstLineRoom = RECOMMENDED_LINE_LENGTH - prefix.length - 1 - ENCODED_WORD_OVERHEAD;
    const firstWordMaxBytes = Math.max(Math.floor(firstLineRoom / 4) * 3, 6);

    return `${prefix} ${encodeWords(sanitized, Math.min(firstWordMaxBytes, MAX_BYTES_PER_WORD)).join("\r\n ")}`;
};

export { encodeFoldedHeader, encodeMimeHeaderValue };
