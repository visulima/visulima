import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { slackWebhook, snsWebhook, standardWebhook, twilioWebhook } from "../src/webhooks";

const encoder = new TextEncoder();

const sign = async (secret: string, message: string, hash: "SHA-1" | "SHA-256"): Promise<ArrayBuffer> => {
    const key = await globalThis.crypto.subtle.importKey("raw", encoder.encode(secret), { hash, name: "HMAC" }, false, ["sign"]);

    return globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(message));
};

const toHex = (buffer: ArrayBuffer): string => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

const toBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";

    for (const byte of new Uint8Array(buffer)) {
        binary += String.fromCodePoint(byte);
    }

    return btoa(binary);
};

describe("slackWebhook", () => {
    it("verifies a known-good v0 signature and rejects a tampered one", async () => {
        expect.assertions(3);

        const secret = "slack-signing-secret";
        const timestamp = String(Math.floor(Date.now() / 1000));
        const body = JSON.stringify({ event: { channel: "C123", ts: "1.2" }, event_id: "Ev1" });
        const digest = toHex(await sign(secret, `v0:${timestamp}:${body}`, "SHA-256"));

        const headers = { "X-Slack-Request-Timestamp": timestamp, "X-Slack-Signature": `v0=${digest}` };

        await expect(slackWebhook.verify(body, headers, secret)).resolves.toBe(true);
        await expect(slackWebhook.verify(body, { ...headers, "X-Slack-Signature": "v0=deadbeef" }, secret)).resolves.toBe(false);

        const event = slackWebhook.parse(body);

        expect(event?.messageId).toBe("Ev1");
    });

    it("rejects a signature outside the replay window", async () => {
        expect.assertions(1);

        const secret = "slack-signing-secret";
        const timestamp = String(Math.floor(Date.now() / 1000) - 60 * 10);
        const body = "{}";
        const digest = toHex(await sign(secret, `v0:${timestamp}:${body}`, "SHA-256"));

        await expect(slackWebhook.verify(body, { "X-Slack-Request-Timestamp": timestamp, "X-Slack-Signature": `v0=${digest}` }, secret)).resolves.toBe(false);
    });
});

describe("twilioWebhook", () => {
    it("verifies a known-good signature and rejects a tampered one", async () => {
        expect.assertions(3);

        const secret = "twilio-auth-token";
        const url = "https://example.com/webhooks/twilio";
        const body = "MessageSid=SM1&MessageStatus=delivered&To=%2B15555550100";
        // Sorted keys: MessageSid, MessageStatus, To -> url + key+value concatenation.
        const base = `${url}MessageSidSM1MessageStatusdeliveredTo+15555550100`;
        const signature = toBase64(await sign(secret, base, "SHA-1"));

        const headers = { "X-Twilio-Signature": signature, "x-twilio-signature-url": url };

        await expect(twilioWebhook.verify(body, headers, secret)).resolves.toBe(true);
        await expect(twilioWebhook.verify(body, { ...headers, "X-Twilio-Signature": "bm90LXZhbGlk" }, secret)).resolves.toBe(false);

        const event = twilioWebhook.parse(body);

        expect(event).toMatchObject({ messageId: "SM1", provider: "twilio", type: "delivered" });
    });

    it("sorts keys by Unicode code unit, not locale collation", async () => {
        expect.assertions(1);

        const secret = "twilio-auth-token";
        const url = "https://example.com/webhooks/twilio";
        const body = "Zebra=1&apple=2";
        // Code-unit order places uppercase "Zebra" before lowercase "apple"; locale
        // collation would reverse them and produce a different (rejected) signature.
        const base = `${url}Zebra1apple2`;
        const signature = toBase64(await sign(secret, base, "SHA-1"));

        const headers = { "X-Twilio-Signature": signature, "x-twilio-signature-url": url };

        await expect(twilioWebhook.verify(body, headers, secret)).resolves.toBe(true);
    });

    it("rejects a value that was added to a signed parameter", async () => {
        expect.assertions(4);

        const secret = "twilio-auth-token";
        const url = "https://example.com/webhooks/twilio";
        const body = "Body=hello&From=%2B15555550100";
        const signature = toBase64(await sign(secret, `${url}BodyhelloFrom+15555550100`, "SHA-1"));
        const headers = { "X-Twilio-Signature": signature, "x-twilio-signature-url": url };

        await expect(twilioWebhook.verify(body, headers, secret)).resolves.toBe(true);
        await expect(twilioWebhook.verify(`Body=forged&${body}`, headers, secret)).resolves.toBe(false);
        await expect(twilioWebhook.verify(`${body}&Body=forged`, headers, secret)).resolves.toBe(false);
        await expect(twilioWebhook.verify(`${body}&__proto__=forged`, headers, secret)).resolves.toBe(false);
    });

    it("accepts a repeated parameter that Twilio signed", async () => {
        expect.assertions(1);

        const secret = "twilio-auth-token";
        const url = "https://example.com/webhooks/twilio";
        // Twilio signs each different value once, in sorted order.
        const signature = toBase64(await sign(secret, `${url}Tag1Tag2`, "SHA-1"));

        await expect(twilioWebhook.verify("Tag=2&Tag=1&Tag=2", { "X-Twilio-Signature": signature, "x-twilio-signature-url": url }, secret)).resolves.toBe(true);
    });

    it("stays linear for a body of many parameters", async () => {
        expect.assertions(2);

        const body = Array.from({ length: 20_000 }, (_, index) => `p${String(index)}=`).join("&");
        const verify = async () => twilioWebhook.verify(body, { "X-Twilio-Signature": "x", "x-twilio-signature-url": "https://example.com" }, "secret");
        const fastest = async (run: () => unknown): Promise<number> => {
            const times: number[] = [];

            for (let round = 0; round < 3; round += 1) {
                const start = performance.now();

                // eslint-disable-next-line no-await-in-loop -- measured one after the other
                await run();
                times.push(performance.now() - start);
            }

            return Math.min(...times);
        };

        // Compared with reading the body once, not with a fixed time, which a busy machine exceeds. Reading it
        // again for each parameter (`getAll`) takes hundreds of times as long.
        const readOnce = await fastest(() => [...new URLSearchParams(body)]);

        await expect(verify()).resolves.toBe(false);
        await expect(fastest(verify)).resolves.toBeLessThan(30 * readOnce + 50);
    });
});

describe("standardWebhook", () => {
    it("verifies a known-good v1 signature and rejects a tampered one", async () => {
        expect.assertions(2);

        const secret = "standard-secret";
        const id = "msg_1";
        const timestamp = String(Math.floor(Date.now() / 1000));
        const body = JSON.stringify({ id, recipient: "user@example.com", type: "delivered" });
        const signature = toBase64(await sign(secret, `${id}.${timestamp}.${body}`, "SHA-256"));

        const headers = { "webhook-id": id, "webhook-signature": `v1,${signature}`, "webhook-timestamp": timestamp };

        await expect(standardWebhook.verify(body, headers, secret)).resolves.toBe(true);
        await expect(standardWebhook.verify(body, { ...headers, "webhook-signature": "v1,deadbeef" }, secret)).resolves.toBe(false);
    });

    it("decodes a whsec_ base64 key to raw bytes and verifies against it", async () => {
        expect.assertions(2);

        // Per the Standard Webhooks spec the part after `whsec_` is base64-encoded raw key
        // BYTES; the HMAC must be keyed with the decoded bytes, not the base64 string.
        const keyBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
        let binary = "";

        for (const byte of keyBytes) {
            binary += String.fromCodePoint(byte);
        }

        const base64Key = btoa(binary);
        const secret = `whsec_${base64Key}`;

        const id = "msg_2";
        const timestamp = String(Math.floor(Date.now() / 1000));
        const body = JSON.stringify({ id, type: "delivered" });

        const cryptoKey = await globalThis.crypto.subtle.importKey("raw", keyBytes, { hash: "SHA-256", name: "HMAC" }, false, ["sign"]);
        const mac = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(`${id}.${timestamp}.${body}`));
        const signature = toBase64(mac);

        const headers = { "webhook-id": id, "webhook-signature": `v1,${signature}`, "webhook-timestamp": timestamp };

        await expect(standardWebhook.verify(body, headers, secret)).resolves.toBe(true);
        await expect(standardWebhook.verify(`${body} `, headers, secret)).resolves.toBe(false);
    });

    it("rejects an empty secret (an empty HMAC key is forgeable)", async () => {
        expect.assertions(1);

        const id = "msg_3";
        const timestamp = String(Math.floor(Date.now() / 1000));
        const body = "{}";
        const headers = { "webhook-id": id, "webhook-signature": "v1,anything", "webhook-timestamp": timestamp };

        await expect(standardWebhook.verify(body, headers, "   ")).resolves.toBe(false);
    });
});

describe("snsWebhook", () => {
    // Minimal DER encoder used to wrap an exported SPKI in a valid-enough X.509 certificate.
    const derLength = (length: number): number[] => {
        if (length < 0x80) {
            return [length];
        }

        const bytes: number[] = [];
        let remaining = length;

        while (remaining > 0) {
            bytes.unshift(remaining % 256);
            remaining = Math.floor(remaining / 256);
        }

        return [128 + bytes.length, ...bytes];
    };

    const der = (tag: number, content: number[]): number[] => [tag, ...derLength(content.length), ...content];

    // Certificate ::= SEQUENCE { tbsCertificate, signatureAlgorithm, signatureValue }, where
    // tbsCertificate ::= SEQUENCE { version[0], serialNumber, signature, issuer, validity,
    // subject, subjectPublicKeyInfo }. Only the SPKI is real; the rest are skippable stubs.
    const buildCertificate = (spki: Uint8Array): string => {
        const version = der(0xa0, der(0x02, [0x02]));
        const serial = der(0x02, [0x01]);
        const empty = der(0x30, []);
        const tbs = der(0x30, [...version, ...serial, ...empty, ...empty, ...empty, ...empty, ...spki]);
        const certificate = der(0x30, [...tbs, ...der(0x30, []), ...der(0x03, [0x00])]);

        return `-----BEGIN CERTIFICATE-----\n${toBase64(new Uint8Array(certificate).buffer)}\n-----END CERTIFICATE-----\n`;
    };

    // Signs like AWS: `key\nvalue\n` for each present field, in this order.
    const stringToSign = (message: Record<string, string>): string =>
        ["Message", "MessageId", "Subject", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"]
            .filter((key) => message[key] !== undefined)
            .map((key) => `${key}\n${message[key] as string}\n`)
            .join("");

    const createSnsSigner = async (): Promise<(message: Record<string, string>) => Promise<Record<string, string>>> => {
        const { privateKey, publicKey } = await globalThis.crypto.subtle.generateKey(
            { hash: "SHA-256", modulusLength: 2048, name: "RSASSA-PKCS1-v1_5", publicExponent: new Uint8Array([1, 0, 1]) },
            true,
            ["sign", "verify"],
        );
        const pem = buildCertificate(new Uint8Array(await globalThis.crypto.subtle.exportKey("spki", publicKey)));
        // The verifier caches keys by URL, so every key needs its own.
        const certificateUrl = `https://sns.us-east-1.amazonaws.com/${globalThis.crypto.randomUUID()}.pem`;

        vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(pem, { status: 200 }))));

        return async (message) => {
            const signature = await globalThis.crypto.subtle.sign({ name: "RSASSA-PKCS1-v1_5" }, privateKey, encoder.encode(stringToSign(message)));

            return { ...message, Signature: toBase64(signature), SignatureVersion: "2", SigningCertURL: certificateUrl };
        };
    };

    const verify = async (message: Record<string, unknown>): Promise<boolean> => snsWebhook.verify(JSON.stringify(message), {}, "");

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it("verifies a genuine SignatureVersion 2 (RSA-SHA256) message and rejects a tampered one", async () => {
        expect.assertions(4);

        const signSns = await createSnsSigner();
        const message: Record<string, string> = {
            Message: "inbound sms",
            MessageId: "id-1",
            Timestamp: new Date().toISOString(),
            TopicArn: "arn:aws:sns:us-east-1:1:topic",
            Type: "Notification",
        };
        const signed = await signSns(message);

        await expect(verify(signed)).resolves.toBe(true);
        await expect(verify({ ...signed, Message: "tampered" })).resolves.toBe(false);

        // A captured delivery stays signature-valid for the certificate's lifetime, so age is the
        // only thing standing between the endpoint and an indefinite replay.
        await expect(verify(await signSns({ ...message, Timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() }))).resolves.toBe(false);

        expect(snsWebhook.parse(JSON.stringify(message))).toMatchObject({ messageId: "id-1", provider: "sns" });
    });

    it.each(["SubscriptionConfirmation", "UnsubscribeConfirmation"])("verifies a genuine %s only with its token", async (type) => {
        expect.assertions(2);

        const signSns = await createSnsSigner();
        const message: Record<string, string> = {
            Message: "You have chosen to subscribe",
            MessageId: "id-1",
            SubscribeURL: "https://sns.us-east-1.amazonaws.com/?Action=ConfirmSubscription",
            Timestamp: new Date().toISOString(),
            TopicArn: "arn:aws:sns:us-east-1:1:topic",
            Type: type,
        };

        await expect(verify(await signSns({ ...message, Token: "token" }))).resolves.toBe(true);
        await expect(verify(await signSns(message))).resolves.toBe(false);
    });

    // AWS signs what anyone publishes to their own topic. The signed text does not escape line breaks, so a
    // message that contains `key\nvalue\n` lines can be handed over as other fields with the same signed bytes.
    describe("a genuine message that is split into fields differently", () => {
        const now = "2026-06-02T21:00:00.000Z";
        const old = "2026-06-01T21:00:00.000Z";
        const victimTopic = "arn:aws:sns:us-east-1:111111111111:victim";
        const attackerTopic = "arn:aws:sns:us-east-1:999999999999:attacker";
        const publish = async (fields: Record<string, string>): Promise<Record<string, string>> => {
            const signSns = await createSnsSigner();

            return signSns({ Message: "text", MessageId: "real-id", Timestamp: now, TopicArn: attackerTopic, Type: "Notification", ...fields });
        };

        beforeEach(() => {
            vi.useFakeTimers({ now: Date.parse(now), toFake: ["Date"] });
        });

        it("is accepted as AWS sent it, with line breaks in the text", async () => {
            expect.assertions(1);

            await expect(verify(await publish({ Message: `text\nMessageId\nforged-id\nTopicArn\n${victimTopic}` }))).resolves.toBe(true);
        });

        it.each([
            ["Type", { Type: `Notification\nMessageId\nreal-id\nTimestamp\n${old}\nTopicArn\n${attackerTopic}\nType\nNotification` }],
            ["TopicArn", { TopicArn: `${victimTopic}\nType\nNotification\nMessageId\nreal-id\nTimestamp\n${old}\nTopicArn\n${attackerTopic}` }],
        ])("is rejected when %s takes up the original fields", async (_, changes) => {
            expect.assertions(1);

            const genuine = await publish({
                Message: `text\nMessageId\nforged-id\nTimestamp\n${now}\nTopicArn\n${victimTopic}\nType\nNotification`,
                Timestamp: old,
            });

            await expect(verify({ ...genuine, Message: "text", MessageId: "forged-id", Timestamp: now, TopicArn: victimTopic, ...changes })).resolves.toBe(false);
        });

        it("is rejected when the text takes up a field that is then missing", async () => {
            expect.assertions(1);

            await expect(verify({ ...await publish({}), Message: "text\nMessageId\nreal-id", MessageId: undefined })).resolves.toBe(false);
        });

        it("is rejected when the text takes up a field that is then replaced by an unsigned value", async () => {
            expect.assertions(1);

            const genuine = await publish({ Timestamp: old });

            await expect(verify({ ...genuine, Message: `text\nMessageId\nreal-id\nTimestamp\n${old}`, MessageId: ["forged-id"], Timestamp: [now] })).resolves.toBe(false);
        });
    });

    it("does not follow a redirect of the certificate URL", async () => {
        expect.assertions(2);

        const signSns = await createSnsSigner();
        const message = await signSns({
            Message: "text",
            MessageId: "id-1",
            Timestamp: new Date().toISOString(),
            TopicArn: "arn:aws:sns:us-east-1:1:topic",
            Type: "Notification",
        });
        // The redirect carries the genuine certificate, so only its status can be the reason for the refusal.
        const genuine = await fetch(message.SigningCertURL as string);
        const pem = await genuine.text();
        const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(pem, { headers: { location: "https://evil.example/c.pem" }, status: 302 }));

        vi.stubGlobal("fetch", fetchMock);

        await expect(verify(message)).resolves.toBe(false);
        // Cloudflare Workers does not know "error".
        expect(fetchMock.mock.calls[0]?.[1]?.redirect).toBe("manual");
    });

    it("rejects a message type that AWS does not send", async () => {
        expect.assertions(1);

        const signSns = await createSnsSigner();

        await expect(
            verify(
                await signSns({
                    Message: "text",
                    MessageId: "id-1",
                    SubscribeURL: "https://sns.us-east-1.amazonaws.com/",
                    Timestamp: new Date().toISOString(),
                    Token: "token",
                    TopicArn: "arn:aws:sns:us-east-1:1:topic",
                    Type: "Other",
                }),
            ),
        ).resolves.toBe(false);
    });

    it.each([
        ["accepts a Lambda event without a subject", null, true],
        ["rejects an unsigned subject that is not a string", ["unsigned"], false],
    ])("%s", async (_, subject, expected) => {
        expect.assertions(1);

        const signSns = await createSnsSigner();
        const signed = await signSns({
            Message: "text",
            MessageId: "id-1",
            Timestamp: new Date().toISOString(),
            TopicArn: "arn:aws:sns:us-east-1:1:topic",
            Type: "Notification",
        });

        await expect(verify({ ...signed, Subject: subject })).resolves.toBe(expected);
    });

    it("exposes the topic, which the signature alone does not vouch for", () => {
        expect.assertions(1);

        const event = snsWebhook.parse(JSON.stringify({ Message: "m", MessageId: "id-3", TopicArn: "arn:aws:sns:us-east-1:1:topic", Type: "Notification" }));

        expect(event?.metadata).toStrictEqual({ message: "m", topicArn: "arn:aws:sns:us-east-1:1:topic", type: "Notification" });
    });

    it.each([
        "https://evil.example.com/cert.pem",
        "https://sns.s3-us-west-2.amazonaws.com/cert.pem",
        "https://sns.us-east-1.amazonaws.com/cert.pem?Action=GetEndpointAttributes",
        "https://sns.us-east-1.amazonaws.com/path/cert.pem",
        "https://sns.us-east-1.amazonaws.com:8443/cert.pem",
    ])("rejects the certificate URL %s without fetching", async (url) => {
        expect.assertions(2);

        const fetchSpy = vi.fn(() => Promise.resolve(new Response("", { status: 200 })));

        vi.stubGlobal("fetch", fetchSpy);

        const spoofed = JSON.stringify({ Message: "text", MessageId: "id-2", Signature: "abc", SignatureVersion: "2", SigningCertURL: url, Timestamp: new Date().toISOString(), TopicArn: "arn:aws:sns:us-east-1:1:topic", Type: "Notification" });

        await expect(snsWebhook.verify(spoofed, {}, "")).resolves.toBe(false);
        expect(fetchSpy).not.toHaveBeenCalled();
    });
});
