import { Buffer } from "node:buffer";
import { createHmac, createPrivateKey, createSign, generateKeyPairSync, sign as cryptoSign } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

import RequiredOptionError from "../../src/errors/required-option-error";
import {
    isValidSigningCertUrl,
    verifyMailgunWebhook,
    verifyPostmarkWebhook,
    verifySendGridWebhook,
    verifySnsMessage,
    verifyStandardWebhook,
} from "../../src/webhooks";

const MISSING_OPTION_WITHOUT_VALUE_REGEX = /^(?!.*!!!!).*Missing required option/s;
const NOW = 1_700_000_000_000;
const NOW_SECONDS = Math.floor(NOW / 1000);

describe("webhooks", () => {
    describe(verifyStandardWebhook, () => {
        const secret = "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw";
        const id = "msg_2KWPBgLlAfxdpx2AI54pPJ85f4W";
        const payload = JSON.stringify({ type: "email.delivered" });

        const sign = (timestamp: number): string => {
            const key = Buffer.from(secret.slice("whsec_".length), "base64");
            const signature = createHmac("sha256", key)
                .update(`${id}.${String(timestamp)}.${payload}`)
                .digest("base64");

            return `v1,${signature}`;
        };

        it("accepts a valid signature", () => {
            expect.assertions(1);

            const result = verifyStandardWebhook({
                headers: {
                    "webhook-id": id,
                    "webhook-signature": sign(NOW_SECONDS),
                    "webhook-timestamp": String(NOW_SECONDS),
                },
                now: NOW,
                payload,
                secret,
            });

            expect(result.valid).toBe(true);
        });

        it("accepts svix-* header aliases", () => {
            expect.assertions(1);

            const result = verifyStandardWebhook({
                headers: {
                    "svix-id": id,
                    "svix-signature": sign(NOW_SECONDS),
                    "svix-timestamp": String(NOW_SECONDS),
                },
                now: NOW,
                payload,
                secret,
            });

            expect(result.valid).toBe(true);
        });

        it("rejects a tampered payload", () => {
            expect.assertions(2);

            const result = verifyStandardWebhook({
                headers: {
                    "webhook-id": id,
                    "webhook-signature": sign(NOW_SECONDS),
                    "webhook-timestamp": String(NOW_SECONDS),
                },
                now: NOW,
                payload: `${payload}tampered`,
                secret,
            });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("signature-mismatch");
        });

        it("rejects a stale timestamp", () => {
            expect.assertions(2);

            const stale = NOW_SECONDS - 1000;
            const result = verifyStandardWebhook({
                headers: {
                    "webhook-id": id,
                    "webhook-signature": sign(stale),
                    "webhook-timestamp": String(stale),
                },
                now: NOW,
                payload,
                secret,
            });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("timestamp-out-of-tolerance");
        });

        it("rejects missing headers", () => {
            expect.assertions(2);

            const result = verifyStandardWebhook({ headers: {}, now: NOW, payload, secret });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("missing-headers");
        });

        it.each(["", "   ", "whsec_", "whsec_   ", "whsec_!!!!", undefined, null])("throws instead of verifying with the unusable secret %j", (unusable) => {
            expect.assertions(2);

            // An attacker can sign with the same empty key, so the forged request must never reach the comparison.
            const forged = createHmac("sha256", Buffer.alloc(0)).update(`${id}.${String(NOW_SECONDS)}.${payload}`).digest("base64");
            const run = () =>
                verifyStandardWebhook({
                    headers: { "webhook-id": id, "webhook-signature": `v1,${forged}`, "webhook-timestamp": String(NOW_SECONDS) },
                    now: NOW,
                    payload,
                    secret: unusable as unknown as string,
                });

            expect(run).toThrow(RequiredOptionError);
            expect(run).toThrow("Missing required option: 'secret'");
        });

        it("keeps the secret out of the error message", () => {
            expect.assertions(1);

            expect(() => verifyStandardWebhook({ headers: {}, now: NOW, payload, secret: "whsec_!!!!" })).toThrow(MISSING_OPTION_WITHOUT_VALUE_REGEX);
        });
    });

    describe(verifyMailgunWebhook, () => {
        const signingKey = "key-mailgun-signing-secret";
        const token = "a".repeat(50);

        it("accepts a valid signature", () => {
            expect.assertions(1);

            // signingKey is a throwaway test fixture, not a real credential.
            // eslint-disable-next-line sonarjs/hardcoded-secret-signatures
            const signature = createHmac("sha256", signingKey)
                .update(`${String(NOW_SECONDS)}${token}`)
                .digest("hex");

            const result = verifyMailgunWebhook({ now: NOW, signature, signingKey, timestamp: NOW_SECONDS, token });

            expect(result.valid).toBe(true);
        });

        it("rejects a forged signature", () => {
            expect.assertions(2);

            const result = verifyMailgunWebhook({ now: NOW, signature: "deadbeef", signingKey, timestamp: NOW_SECONDS, token });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("signature-mismatch");
        });

        it.each(["", "  ", undefined, null])("throws instead of verifying with the unusable signing key %j", (unusable) => {
            expect.assertions(1);

            // eslint-disable-next-line sonarjs/hardcoded-secret-signatures
            const signature = createHmac("sha256", "")
                .update(`${String(NOW_SECONDS)}${token}`)
                .digest("hex");

            expect(() => verifyMailgunWebhook({ now: NOW, signature, signingKey: unusable as unknown as string, timestamp: NOW_SECONDS, token })).toThrow(RequiredOptionError);
        });
    });

    describe(verifyPostmarkWebhook, () => {
        it("accepts valid basic-auth credentials", () => {
            expect.assertions(1);

            const authorization = `Basic ${Buffer.from("hook-user:hook-pass").toString("base64")}`;
            const result = verifyPostmarkWebhook({ authorization, password: "hook-pass", username: "hook-user" });

            expect(result.valid).toBe(true);
        });

        it("rejects wrong credentials", () => {
            expect.assertions(2);

            const authorization = `Basic ${Buffer.from("hook-user:wrong").toString("base64")}`;
            const result = verifyPostmarkWebhook({ authorization, password: "hook-pass", username: "hook-user" });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("credentials-mismatch");
        });

        it("rejects a missing header", () => {
            expect.assertions(1);

            const result = verifyPostmarkWebhook({ authorization: undefined, password: "p", username: "u" });

            expect(result.valid).toBe(false);
        });

        it.each([
            ["", ""],
            [" ", "\t"],
            [undefined, undefined],
            [null, null],
        ])("throws when neither credential is configured (%j, %j)", (username, password) => {
            expect.assertions(1);

            // `process.env.X ?? ""` and `process.env.X!` both land here when the variables are unset.
            const authorization = `Basic ${Buffer.from(`${username ?? ""}:${password ?? ""}`).toString("base64")}`;

            expect(() => verifyPostmarkWebhook({ authorization, password: password as unknown as string, username: username as unknown as string })).toThrow(RequiredOptionError);
        });

        it("rejects the stringified undefined:undefined credentials", () => {
            expect.assertions(1);

            const authorization = `Basic ${Buffer.from("undefined:undefined").toString("base64")}`;

            expect(() => verifyPostmarkWebhook({ authorization, password: undefined as unknown as string, username: undefined as unknown as string })).toThrow(RequiredOptionError);
        });

        it.each([
            [undefined, "pass"],
            ["user", undefined],
        ])("throws when only one credential is missing (%j, %j)", (username, password) => {
            expect.assertions(1);

            const authorization = `Basic ${Buffer.from(`${String(username)}:${String(password)}`).toString("base64")}`;

            expect(() => verifyPostmarkWebhook({ authorization, password: password as unknown as string, username: username as unknown as string })).toThrow(RequiredOptionError);
        });

        it("still accepts a configured user name with an empty password", () => {
            expect.assertions(1);

            const authorization = `Basic ${Buffer.from("hook-user:").toString("base64")}`;

            expect(verifyPostmarkWebhook({ authorization, password: "", username: "hook-user" }).valid).toBe(true);
        });
    });

    describe(verifySendGridWebhook, () => {
        const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
        const publicKeyBase64 = publicKey.export({ format: "der", type: "spki" }).toString("base64");
        const payload = JSON.stringify([{ event: "delivered" }]);
        const timestamp = String(NOW_SECONDS);

        it("accepts a valid, fresh ECDSA signature", () => {
            expect.assertions(1);

            const signature = cryptoSign("sha256", Buffer.from(timestamp + payload), { dsaEncoding: "der", key: privateKey }).toString("base64");

            const result = verifySendGridWebhook({ now: NOW, payload, publicKey: publicKeyBase64, signature, timestamp });

            expect(result.valid).toBe(true);
        });

        it("rejects a tampered payload", () => {
            expect.assertions(1);

            const signature = cryptoSign("sha256", Buffer.from(timestamp + payload), { dsaEncoding: "der", key: privateKey }).toString("base64");

            const result = verifySendGridWebhook({ now: NOW, payload: "[]", publicKey: publicKeyBase64, signature, timestamp });

            expect(result.valid).toBe(false);
        });

        it("rejects a validly-signed but stale request (replay protection)", () => {
            expect.assertions(2);

            const signature = cryptoSign("sha256", Buffer.from(timestamp + payload), { dsaEncoding: "der", key: privateKey }).toString("base64");

            // `now` is one hour past the signed timestamp, beyond the default 300s tolerance.
            const result = verifySendGridWebhook({ now: NOW + 3_600_000, payload, publicKey: publicKeyBase64, signature, timestamp });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("timestamp-out-of-tolerance");
        });
    });

    describe(verifySnsMessage, () => {
        afterEach(() => {
            vi.unstubAllGlobals();
        });

        // Throwaway self-signed cert (CN=sns.amazonaws.com) and its key — fixtures only, never real.
        const certificatePem = [
            "-----BEGIN CERTIFICATE-----",
            "MIIDGTCCAgGgAwIBAgIUXmc1IJXJvpuSYp43k9xBJaOpEVMwDQYJKoZIhvcNAQEL",
            "BQAwHDEaMBgGA1UEAwwRc25zLmFtYXpvbmF3cy5jb20wHhcNMjYwNjAyMjEwNjU2",
            "WhcNMzYwNTMwMjEwNjU2WjAcMRowGAYDVQQDDBFzbnMuYW1hem9uYXdzLmNvbTCC",
            "ASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAN7CvMDoXZjhCTijqJiWxbMa",
            "8nqJUco9ur8I7pnHFCcTznFeMF+tHnf0pDvOp+T4RioTUvWgdnFz6KsYKRZfyoRF",
            "OuuP3ffpqpEtV40kJT/q8fWiLoXdkhmPhgIOnwYCEMSWxK1fcbhTC79ev78knkp4",
            "Sxw3UINc9Y8C0WEBgv3W7Jh+EkVAhObYiYfJrE0Jb4SpEPUwl4HtHDDDhfnBGh30",
            "CGGDaZzbH+uq0PHfjeYos+EAoe+iGcxWg9hRgreYTrhBizZuaZy+lWhT6KWHh4oG",
            "5fbjWzuZ4POE8UDGBwxNhLLf8Hxjw8oV46ZIlIWffRyodpbfhePYSttsN/naTbsC",
            "AwEAAaNTMFEwHQYDVR0OBBYEFCh5NnrBY4TphTmDZRxazxgZppPIMB8GA1UdIwQY",
            "MBaAFCh5NnrBY4TphTmDZRxazxgZppPIMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZI",
            "hvcNAQELBQADggEBAEVqyWANQMANIiVcKaokwdWGFEk/u8YPWIC8F562722OYI1A",
            "4azn+OxymorAp8RLMB4NYNHiGKnhYODLDZJP6BgqfeRSsrn9z7fsDIt1Nq0/No/1",
            "clj6DFyXRbmRegSHxr550QIS4gMW3+D9vrp/Z0UcTodJf/YbNgz5HwMp7veezHKV",
            "CHfFM7qQVTT743SRsXrlW0VeSFbK4v6LwvrFvbK8QjvHScYE0c+/hLKrIBaWXW+F",
            "rmqXkAI3PKs0sy7bAZXOiRCgvUIZnK9yD+4xLPna2aTtzG/pV6RT/+PJqO0bHNrv",
            "hLdHHl8tDFIMkX8DjVSTeq6IBbjpXZhsW37D/Cw=",
            "-----END CERTIFICATE-----",
        ].join("\n");

        const privateKeyDerBase64
            = "MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDewrzA6F2Y4Qk4o6iYlsWzGvJ6iVHKPbq/CO6ZxxQnE85xXjBfrR539KQ7zqfk+EYqE1L1oHZxc+irGCkWX8qERTrrj9336aqRLVeNJCU/6vH1oi6F3ZIZj4YCDp8GAhDElsStX3G4Uwu/Xr+/JJ5KeEscN1CDXPWPAtFhAYL91uyYfhJFQITm2ImHyaxNCW+EqRD1MJeB7Rwww4X5wRod9Ahhg2mc2x/rqtDx343mKLPhAKHvohnMVoPYUYK3mE64QYs2bmmcvpVoU+ilh4eKBuX241s7meDzhPFAxgcMTYSy3/B8Y8PKFeOmSJSFn30cqHaW34Xj2ErbbDf52k27AgMBAAECggEAH7rPVg8DHf6X6KhvIGUBfhSNi2S58LvAOOvVyLOxrCtHEaDf9RDcsSt4pUg3ZAb1P5MHExOrK1feQVisqZI1b4fI77rLXD+9WvaBbQpEAAnAM0PJqqm34MovxWU9w4ZRyx7KnwNkWGQD3VtqpphZr7PYxwkd/8gi9h7pog6sEOnjKZr70Knw6NmaroQvDw9SWzRkew5YRN+olUpi/tRvaTQop5sYAXm8uXEbNiI3JNiqz41iMpWLLVCKZ932fMxCovcbU9Vizq6xd/Bu7mVJp+RFSWQHAGS7IHSOSba763mJ+QhPb12wcL4E3aMasD2IPQaXWPyabB4BresTSG/UsQKBgQD58tl4IBEPfro7KqnQnvfknoKUbADEr7jF3FYVnKwfMI9oM+QA6Wy2fWTd+MAK39qTQPtL2QBqf3umN52ttMXzGFtTuOcBTIqqqZcW91vkVyPCgD5mPwvUsjYF2hraYpcMU+KlprNlLpl8a4DNCC1TIrCjeJ4tknCPGes3ZjuMaQKBgQDkJ2FgC03bEm7Hrsu746TZ5Gbw08+42EtjVHuw/smdAtmlejlSQLKb6a8172dFnw9rPSc2HQA/hnPQszQOMilxjq8rXueQkcJS8AxL4osuH0gGfGUMjzJULqs8EviS+ZXZ5sGbB8ng/r8+2A5U2YBNLFKWOMZ5yFR1zNYstvdUgwKBgQCs+ENInyBPUcq88TxNNAWmv47r+YXalyROQLmOATsX5noHiYlqnB7wdvxbpC36GInhR6HgDk78ZDaEg45pzGUEYsGowZeTTY3UpsH5UbrU3PzROAB2r4CXc7BxAkt8/6c6D78UFbWl+saa1KZwvQzosGP+7JTCQsoELdKaJvRkqQKBgFxuk+WsTrt9SUI+z61sOaJJBWd1+Ibjog847++yGY4x1GlVDhoDuhiuYNySBB3RphaFLPigYTRbTVp075b8vYuTCeahSWFpm/er5t9rhYWHCNAP34RqEzLFwXvSF8C7uvkPosojKqerrWFReOTpRTB+z2qqz8YQ4h7jgLWW3rbvAoGAVb3bzeAvmf8Pia1Ewbf5MbRoafca78rDbWLb3fbW91MYsD3WcGM1YrMO77SQoPZmlcUcc54KttEYtYBa+d5MYqYIIDp1J959cCcrgxCX38G2BAFAaCetDmEvbGRCv6Bs4wtbbkWjRhGy3pSenQyVXf3LeGNPOKfOqdubbbKO68o=";

        const buildSignedMessage = (fields: Record<string, string> = {}): Record<string, string> => {
            const message: Record<string, string> = {
                Message: "delivery notification",
                MessageId: "1234",
                Timestamp: "2026-06-02T21:00:00.000Z",
                TopicArn: "arn:aws:sns:us-east-1:000:topic",
                Type: "Notification",
                ...fields,
            };

            const stringToSign = ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"]
                .filter((key) => message[key] !== undefined)
                .map((key) => `${key}\n${message[key] ?? ""}\n`)
                .join("");

            const privateKey = createPrivateKey({ format: "der", key: Buffer.from(privateKeyDerBase64, "base64"), type: "pkcs8" });
            const signature = createSign("RSA-SHA1").update(stringToSign, "utf8").sign(privateKey, "base64");

            return {
                ...message,
                Signature: signature,
                SignatureVersion: "1",
                SigningCertURL: "https://sns.us-east-1.amazonaws.com/cert.pem",
            };
        };

        const resolver = () => certificatePem;

        it("accepts a validly signed notification", async () => {
            expect.assertions(1);

            const result = await verifySnsMessage(buildSignedMessage(), { certificateResolver: resolver });

            expect(result.valid).toBe(true);
        });

        it("rejects a tampered message body", async () => {
            expect.assertions(1);

            const message = { ...buildSignedMessage(), Message: "i was tampered with" };
            const result = await verifySnsMessage(message, { certificateResolver: resolver });

            expect(result.valid).toBe(false);
        });

        it.each([
            ["a Lambda event without a subject", { Subject: null }, true],
            ["a subject that is not a string", { Subject: ["unsigned"] }, false],
            ["a message id moved into the text", { Message: "delivery notification\nMessageId\n1234", MessageId: undefined }, false],
            ["a timestamp moved into the topic", { TopicArn: "arn:aws:sns:us-east-1:000:topic\nType\nNotification" }, false],
        ])("handles %s", async (_, changes, expected) => {
            expect.assertions(2);

            const message = { ...buildSignedMessage(), ...changes };
            const result = await verifySnsMessage(message as Parameters<typeof verifySnsMessage>[0], { certificateResolver: resolver });

            expect(result.valid).toBe(expected);
            expect(result.reason).toBe(expected ? undefined : "malformed-message");
        });

        it("rejects a genuine message whose text was split into other fields", async () => {
            expect.assertions(2);

            const genuine = buildSignedMessage({
                Message: "forged\nMessageId\nforged-id\nTimestamp\n2030-01-01T00:00:00.000Z\nTopicArn\narn:victim\nType\nNotification",
            });
            const forged = {
                ...genuine,
                Message: "forged",
                MessageId: "forged-id",
                Timestamp: "2030-01-01T00:00:00.000Z",
                TopicArn: `arn:victim\nType\nNotification\nMessageId\n1234\nTimestamp\n${genuine.Timestamp as string}\nTopicArn\n${genuine.TopicArn as string}`,
            };

            await expect(verifySnsMessage(genuine, { certificateResolver: resolver })).resolves.toStrictEqual({ valid: true });
            await expect(verifySnsMessage(forged, { certificateResolver: resolver })).resolves.toStrictEqual({ reason: "malformed-message", valid: false });
        });

        it("accepts a subscription confirmation only with its token", async () => {
            expect.assertions(2);

            const confirmation = buildSignedMessage({ SubscribeURL: "https://sns.us-east-1.amazonaws.com/?confirm", Token: "token", Type: "SubscriptionConfirmation" });
            const withoutToken = buildSignedMessage({ SubscribeURL: "https://sns.us-east-1.amazonaws.com/?confirm", Type: "SubscriptionConfirmation" });

            await expect(verifySnsMessage(confirmation, { certificateResolver: resolver })).resolves.toStrictEqual({ valid: true });
            await expect(verifySnsMessage(withoutToken, { certificateResolver: resolver })).resolves.toStrictEqual({ reason: "malformed-message", valid: false });
        });

        it("accepts the event record of a Lambda function", async () => {
            expect.assertions(1);

            const { SigningCertURL, ...message } = buildSignedMessage();

            await expect(verifySnsMessage({ ...message, SigningCertUrl: SigningCertURL, Subject: null } as never, { certificateResolver: resolver })).resolves.toStrictEqual({ valid: true });
        });

        it("loads the certificate without following a redirect", async () => {
            expect.assertions(3);

            const fetchMock = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(certificatePem)).mockResolvedValueOnce(new Response(undefined, { headers: { location: "https://evil.example/c.pem" }, status: 302 }));

            vi.stubGlobal("fetch", fetchMock);

            await expect(verifySnsMessage(buildSignedMessage())).resolves.toStrictEqual({ valid: true });
            await expect(verifySnsMessage(buildSignedMessage())).rejects.toThrow("status 302");

            // Cloudflare Workers does not know "error".
            expect(fetchMock.mock.calls.map(([, init]) => init?.redirect)).toStrictEqual(["manual", "manual"]);
        });

        it("rejects a type that is an inherited property name", async () => {
            expect.assertions(1);

            await expect(verifySnsMessage({ ...buildSignedMessage(), Type: "constructor" }, { certificateResolver: resolver })).resolves.toStrictEqual({
                reason: "unknown-message-type",
                valid: false,
            });
        });

        it("rejects a message without a signature", async () => {
            expect.assertions(2);

            const result = await verifySnsMessage({ Type: "Notification" }, { certificateResolver: resolver });

            expect(result.valid).toBe(false);
            expect(result.reason).toBe("missing-signature");
        });
    });

    describe(isValidSigningCertUrl, () => {
        it("accepts documented SNS signing hosts over https", () => {
            expect.assertions(3);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com/x.pem")).toBe(true);
            expect(isValidSigningCertUrl("https://sns.eu-west-2.amazonaws.com/x.pem")).toBe(true);
            // China partition.
            expect(isValidSigningCertUrl("https://sns.cn-north-1.amazonaws.com.cn/x.pem")).toBe(true);
        });

        it("rejects non-SNS AWS hosts (signature-bypass / SSRF surface)", () => {
            expect.assertions(4);
            expect(isValidSigningCertUrl("https://sns.s3-us-west-2.amazonaws.com/x.pem")).toBe(false);
            expect(isValidSigningCertUrl("https://amazonaws.com/x.pem")).toBe(false);
            expect(isValidSigningCertUrl("https://attacker.s3.amazonaws.com/x.pem")).toBe(false);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com.evil.com/x.pem")).toBe(false);
        });

        it("rejects URLs of an SNS host that are not a certificate file", () => {
            expect.assertions(4);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com/")).toBe(false);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com/?Action=GetEndpointAttributes&x=.pem")).toBe(false);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com/cert.pem?Action=GetEndpointAttributes")).toBe(false);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com/cert.pem#x")).toBe(false);
        });

        it("rejects non-https, embedded credentials, and explicit ports", () => {
            expect.assertions(4);

            // Built via the URL API so no literal credential string ends up in source.
            const withCredentials = new URL("https://sns.us-east-1.amazonaws.com/x.pem");

            withCredentials.username = "spoofed";
            withCredentials.password = "secret";

            // Intentionally http:// to assert the verifier rejects non-TLS URLs.
            // eslint-disable-next-line sonarjs/no-clear-text-protocols
            expect(isValidSigningCertUrl("http://sns.us-east-1.amazonaws.com/x.pem")).toBe(false);
            expect(isValidSigningCertUrl("https://evil.com/x.pem")).toBe(false);
            expect(isValidSigningCertUrl(withCredentials.toString())).toBe(false);
            expect(isValidSigningCertUrl("https://sns.us-east-1.amazonaws.com:8443/x.pem")).toBe(false);
        });
    });
});
