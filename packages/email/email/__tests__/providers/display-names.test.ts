import { afterEach, describe, expect, it, vi } from "vitest";

import { mandrillProvider } from "../../src/providers/mandrill/index";
import { nodemailerProvider } from "../../src/providers/nodemailer/index";
import type { EmailAddress } from "../../src/types";

const names = [
    "attacker@evil.example, Bob",
    "<attacker@evil.example>",
    "Bob <attacker@evil.example>, x",
    "Team: attacker@evil.example;",
    `"Bob" <attacker@evil.example>, "x`,
    "Bob\r\nBcc: attacker@evil.example",
];
const FOLDED_LINE_REGEX = /\r\n[ \t]+/g;
// One address behind a name that is quoted or encoded.
const createHeaderRegex = (header: string, address: string): RegExp => new RegExp(String.raw`^${header}: (?:"(?:[^"\\\r\n]|\\.)*"|=\?[^\r\n<>]*\?=) <${address}>\r?$`, "m");
const QUOTED_REPLY_TO_REGEX = /^"(?:[^"\\\r\n]|\\.)*" <support@corp\.example>$/;
const message = { html: "<p>hi</p>", subject: "Hi" };

describe("display names that contain an address", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    // The real transport, which builds the envelope and the message without sending them.
    const send = async (options: { bcc?: EmailAddress; cc?: EmailAddress; from: EmailAddress; replyTo?: EmailAddress; to: EmailAddress | EmailAddress[] }) => {
        const sent: { envelope: { from: string; to: string[] }; message: Buffer }[] = [];
        const provider = nodemailerProvider({
            transport: {
                name: "capture",
                send: (mail: { message: { createReadStream: () => NodeJS.ReadableStream; getEnvelope: () => { from: string; to: string[] } } }, callback: (error: Error | null, info?: unknown) => void) => {
                    const chunks: Buffer[] = [];

                    mail.message
                        .createReadStream()
                        .on("data", (chunk: Buffer) => chunks.push(chunk))
                        .on("end", () => {
                            sent.push({ envelope: mail.message.getEnvelope(), message: Buffer.concat(chunks) });
                            callback(null, { messageId: "id" });
                        });
                },
                verify: () => Promise.resolve(true),
                version: "1",
            } as never,
        });

        const result = await provider.sendEmail({ ...message, ...options });

        return { result, ...sent[0] };
    };

    it.each(names)("nodemailer: should send only to the given address for the name %j", async (name) => {
        expect.assertions(5);

        const { envelope, message: raw, result } = await send({
            bcc: { email: "bcc@corp.example", name },
            cc: { email: "cc@corp.example", name },
            from: { email: "app@corp.example", name },
            replyTo: { email: "support@corp.example", name },
            to: [{ email: "to@corp.example", name }],
        });

        expect(result.error).toBeUndefined();
        expect(envelope).toStrictEqual({ from: "app@corp.example", to: ["to@corp.example", "cc@corp.example", "bcc@corp.example"] });

        const headers = raw?.toString().replaceAll(FOLDED_LINE_REGEX, " ") ?? "";

        expect(headers).toMatch(createHeaderRegex("From", "app@corp.example"));
        expect(headers).toMatch(createHeaderRegex("Reply-To", "support@corp.example"));
        expect(headers).not.toContain("=0A");
    });

    it.each(names)("mandrill: should quote the name %j in Reply-To", async (name) => {
        expect.assertions(1);

        const fetchMock = vi.fn((_url: string, _init: { body: string }) => Promise.resolve(Response.json([{ _id: "1", email: "to@corp.example", status: "sent" }])));

        vi.stubGlobal("fetch", fetchMock);

        await mandrillProvider({ apiKey: "key" }).sendEmail({
            ...message,
            from: { email: "app@corp.example" },
            replyTo: { email: "support@corp.example", name },
            to: { email: "to@corp.example" },
        });

        const body = fetchMock.mock.calls.map(([, init]) => init.body).find((value) => value.includes("Reply-To")) ?? "{}";
        const { headers } = (JSON.parse(body) as { message: { headers: Record<string, string> } }).message;

        expect(headers["Reply-To"]).toMatch(QUOTED_REPLY_TO_REGEX);
    });
});
