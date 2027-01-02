import { describe, expect, it } from "vitest";

import parseSendGridInbound from "../../src/inbound/providers/sendgrid";
import { extractReply } from "../../src/inbound/reply-parser";
import { normalizeSubject, stitchThreads } from "../../src/inbound/thread";
import type { InboundEmail } from "../../src/inbound/types";
import parseEml from "../../src/utils/parse-eml";

const LENGTH = 400_000;
const HEADERS = "From: a@example.com\nTo: b@example.com\n";

const repeat = (text: string): string => text.repeat(Math.ceil(LENGTH / text.length));
const multipart = (text: string): string => `${HEADERS}Content-Type: multipart/mixed; boundary=B\n\n--B\nContent-Type: text/plain\n\n${text}\n--B--`;

/** A multipart in a multipart in a multipart, with a text in the innermost one. */
const nested = (depth: number, padding = ""): string => {
    const levels = Array.from({ length: depth }, (_, index) => `Content-Type: multipart/mixed; boundary=b${String(index)}z\n\n--b${String(index)}z\n`);

    return `${HEADERS}${levels.join("")}Content-Type: text/plain\n\ninner${padding}`;
};

/** The time in ms of the fastest of three runs, which a pause of the machine does not change. */
const fastest = (read: () => unknown): number =>
    Math.min(
        ...Array.from({ length: 3 }, () => {
            const start = performance.now();

            read();

            return performance.now() - start;
        }),
    );

describe("long inbound mails", () => {
    it.each<[string, () => unknown]>([
        ["a line that repeats a word of the German quote header", () => extractReply(`Am ${repeat("schrieb")}`)],
        ["a line that repeats the Turkish quote header", () => extractReply(`x ${repeat("tarihinde yazdı:")}x`)],
        ["a subject of reply prefixes", () => normalizeSubject(repeat("Re: "))],
        ["a run of line breaks in a part", () => parseEml(multipart(`${repeat("\n")}x`))],
        [
            "a part behind a very long boundary",
            () => {
                const boundary = `${"-".repeat(200)}${"a".repeat(LENGTH / 2)}`;

                return parseEml(`${HEADERS}Content-Type: multipart/mixed; boundary=${boundary}\n\n${"-".repeat(5000)}b${repeat("a")}`);
            },
        ],
        ["a folded header of many lines", () => parseSendGridInbound({ headers: `Subject: a${repeat("\n b").repeat(3)}` })],
        [
            "two messages with the same long list of references",
            () => {
                const references = Array.from({ length: LENGTH / 10 }, (_, index) => `<${String(index)}@example.com>`);
                const message = (messageId: string): InboundEmail => ({ messageId, references } as unknown as InboundEmail);

                return stitchThreads([message("<a@example.com>"), message("<b@example.com>")]);
            },
        ],
    ])("reads %s in linear time", (_, read) => {
        expect.assertions(1);

        const start = performance.now();

        read();

        expect(performance.now() - start).toBeLessThan(3000);
    });

    // Compared with a mail of the same length and 50 levels, not with a fixed time: coverage and a busy machine slow both
    // down. A parser that reads every level takes many times as long.
    it("reads deeply nested parts as fast as other mails of that length", () => {
        expect.assertions(1);

        const deep = nested(2000);
        const flat = nested(50, "x".repeat(deep.length - nested(50).length));

        expect(fastest(() => parseEml(deep))).toBeLessThan(5 * fastest(() => parseEml(flat)) + 20);
    });

    it("still finds the quote headers and prefixes", () => {
        expect.assertions(4);

        expect(extractReply("Hi\nAm 01.01.2024 schrieb Jo, er schrieb es:\nold")).toBe("Hi");
        expect(extractReply("Hi\n1 Ocak 2024 tarihinde Jo şunları yazdı:\nold")).toBe("Hi");
        expect(normalizeSubject("Re: FWD :aw:  Hello   World")).toBe("hello world");
        expect(stitchThreads([{ messageId: "<a>", references: ["<x>", "<y>"] }, { messageId: "<b>", references: ["<y>"] }] as unknown as InboundEmail[])).toHaveLength(1);
    });

    it("does not throw for a line of many megabytes", () => {
        expect.assertions(2);

        // One character outside Latin-1 makes the engine use more memory for each character.
        const line = `Am ${"x".repeat(9_000_000)}`;

        expect(extractReply(`€\n${line}`)).toHaveLength(line.length + 2);
        expect(extractReply(`€\nx${line}`)).toHaveLength(line.length + 3);
    });

    it.each(["B", "--", "-".repeat(70), "abab", "x".repeat(1000)])("finds the parts behind the boundary %s", (boundary) => {
        expect.assertions(1);

        const eml = `${HEADERS}Content-Type: multipart/mixed; boundary=${boundary}\n\nab-${boundary.slice(1)}\n--${boundary}\nContent-Type: text/plain\n\ntext\n--${boundary}--`;

        expect(parseEml(eml).text).toBe("text");
    });

    it("unfolds the headers of SendGrid", () => {
        expect.assertions(1);

        expect(parseSendGridInbound({ headers: "X-A: one\n  two\n \n\tthree\nX-B:\n four\nX-A: new" }).headers).toStrictEqual({ "x-a": "new", "x-b": "four" });
    });

    it("reads parts up to 50 levels deep", () => {
        expect.assertions(3);

        expect(parseEml(nested(50)).text).toBe("inner");
        expect(parseEml(nested(51)).text).toBeUndefined();
        expect(parseEml(multipart("text\n\n\n")).text).toBe("text");
    });
});
