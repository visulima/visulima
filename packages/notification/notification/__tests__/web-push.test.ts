import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createWebPushProvider } from "../src/providers/push/web-push";

const VAPID_HEADER = /^vapid t=.+,k=.+/;
const MISSING_PUBLIC_KEY = /vapidPublicKey/;

const toBase64Url = (bytes: Uint8Array): string => {
    let binary = "";

    for (const byte of bytes) {
        binary += String.fromCodePoint(byte);
    }

    let encoded = btoa(binary).replaceAll("+", "-").replaceAll("/", "_");

    while (encoded.endsWith("=")) {
        encoded = encoded.slice(0, -1);
    }

    return encoded;
};

/**
 * Generates a real ECDSA P-256 VAPID keypair (public as uncompressed point, private as
 * raw scalar) so the provider's JWT signing path runs against genuine key material.
 */
const generateVapidKeys = async (): Promise<{ privateKey: string; publicKey: string }> => {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const raw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
    const jwk = await crypto.subtle.exportKey("jwk", pair.privateKey);

    return { privateKey: jwk.d ?? "", publicKey: toBase64Url(raw) };
};

/**
 * Generates a real client push subscription (ECDH P-256 public key + random auth secret)
 * so the RFC 8291 encryption path completes end-to-end.
 */
const generateSubscription = async (endpoint: string): Promise<string> => {
    const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    const raw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
    const auth = new Uint8Array(16);

    crypto.getRandomValues(auth);

    return JSON.stringify({ endpoint, keys: { auth: toBase64Url(auth), p256dh: toBase64Url(raw) } });
};

describe("web-push provider", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
        fetchMock.mockReset();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("encrypts, signs VAPID and succeeds on a 201", async () => {
        expect.assertions(6);

        fetchMock.mockResolvedValue(new Response("", { status: 201 }));

        const keys = await generateVapidKeys();
        const subscription = await generateSubscription("https://push.example.com/sub/abc");

        const provider = createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com" });
        const result = await provider.send({ body: "hi there", title: "Hello", to: subscription });

        expect(result.success).toBe(true);
        expect(result.data?.recipients?.[0]?.status).toBe("sent");

        const [url, init] = fetchMock.mock.calls[0];

        expect(String(url)).toBe("https://push.example.com/sub/abc");
        expect(String(init.headers.Authorization)).toMatch(VAPID_HEADER);
        expect(init.headers["Content-Encoding"]).toBe("aes128gcm");
        expect(init.body).toBeInstanceOf(Uint8Array);
    });

    it("maps a 410 Gone to a failed result", async () => {
        expect.assertions(2);

        fetchMock.mockResolvedValue(new Response("", { status: 410 }));

        const keys = await generateVapidKeys();
        const subscription = await generateSubscription("https://push.example.com/sub/dead");

        const provider = createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com" });
        const result = await provider.send({ body: "hi", to: subscription });

        expect(result.success).toBe(false);
        expect((result.error as Error).message).toContain("Subscription gone");
    });

    it("fails a malformed subscription without calling fetch", async () => {
        expect.assertions(2);

        const keys = await generateVapidKeys();
        const provider = createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com" });
        const result = await provider.send({ body: "hi", to: "not-json" });

        expect(result.success).toBe(false);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("uses per-message ttl and urgency headers over the config defaults", async () => {
        expect.assertions(4);

        fetchMock.mockResolvedValue(new Response("", { status: 201 }));

        const keys = await generateVapidKeys();
        const subscription = await generateSubscription("https://push.example.com/sub/abc");
        const provider = createWebPushProvider({
            ttl: 3600,
            urgency: "low",
            vapidPrivateKey: keys.privateKey,
            vapidPublicKey: keys.publicKey,
            vapidSubject: "mailto:dev@example.com",
        });

        await provider.send({ body: "approve?", to: subscription, ttl: 60, urgency: "high" });
        await provider.send({ body: "fyi", to: subscription });

        const [, overridden] = fetchMock.mock.calls[0];
        const [, defaults] = fetchMock.mock.calls[1];

        expect(overridden.headers.TTL).toBe("60");
        expect(overridden.headers.Urgency).toBe("high");
        expect(defaults.headers.TTL).toBe("3600");
        expect(defaults.headers.Urgency).toBe("low");
    });

    it("keeps ttl and urgency out of the encrypted body", async () => {
        expect.assertions(1);

        fetchMock.mockResolvedValue(new Response("", { status: 201 }));

        const encryptSpy = vi.spyOn(crypto.subtle, "encrypt");
        const keys = await generateVapidKeys();
        const subscription = await generateSubscription("https://push.example.com/sub/abc");
        const provider = createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com" });

        await provider.send({ body: "hi", title: "T", to: subscription, ttl: 60, urgency: "high" });

        const padded = encryptSpy.mock.calls[0][2] as Uint8Array;

        encryptSpy.mockRestore();

        // Drop the trailing RFC 8188 padding delimiter before decoding the plaintext JSON.
        expect(JSON.parse(new TextDecoder().decode(padded.slice(0, -1)))).toStrictEqual({ body: "hi", title: "T" });
    });

    it.each([-1, 1.5, Number.NaN])("rejects an invalid ttl (%s) without calling fetch", async (ttl) => {
        expect.assertions(3);

        const keys = await generateVapidKeys();
        const subscription = await generateSubscription("https://push.example.com/sub/abc");
        const provider = createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com" });
        const result = await provider.send({ body: "hi", to: subscription, ttl });

        expect(result.success).toBe(false);
        expect((result.error as Error).message).toContain("Invalid ttl");
        expect(fetchMock).not.toHaveBeenCalled();
    });

    describe("endpoint hardening", () => {
        const makeProvider = async (extra: Record<string, unknown> = {}) => {
            const keys = await generateVapidKeys();

            return createWebPushProvider({ vapidPrivateKey: keys.privateKey, vapidPublicKey: keys.publicKey, vapidSubject: "mailto:dev@example.com", ...extra });
        };

        it.each([
            "http://push.example.com/x",
            "https://user:pw@push.example.com/x",
            "https://push.example.com:8443/x",
            "https://localhost/x",
            "https://app.localhost/x",
            "https://printer.local/x",
            "https://db.internal/x",
            "https://intranet/x",
            "https://kubernetes.default.svc/api",
            "https://router.lan/x",
            "https://nas.home.arpa/x",
            "https://localhost./x",
            "https://169.254.169.254/latest/meta-data/",
            "https://2130706433/",
            "https://0x7f.1/",
            "https://127.1/",
            "https://[::1]/",
            "https://[::ffff:127.0.0.1]/",
            "not a url",
        ])("refuses %s without calling fetch", async (endpoint) => {
            expect.assertions(3);

            const provider = await makeProvider();
            const result = await provider.send({ body: "hi", to: await generateSubscription(endpoint) });

            expect(result.success).toBe(false);
            expect((result.error as Error | undefined)?.message).toContain("Push endpoint refused");
            expect(fetchMock).not.toHaveBeenCalled();
        });

        it("accepts a public name with a trailing dot", async () => {
            expect.assertions(1);

            fetchMock.mockResolvedValue(new Response("", { status: 201 }));

            const provider = await makeProvider();
            const result = await provider.send({ body: "hi", to: await generateSubscription("https://push.example.com./x") });

            expect(result.success).toBe(true);
        });

        it("requests with manual redirect handling and reports a redirect as failed", async () => {
            expect.assertions(3);

            fetchMock.mockResolvedValue(new Response("", { headers: { location: "https://169.254.169.254/" }, status: 307 }));

            const provider = await makeProvider();
            const result = await provider.send({ body: "hi", to: await generateSubscription("https://push.example.com/x") });

            expect(fetchMock.mock.calls[0][1].redirect).toBe("manual");
            expect(result.success).toBe(false);
            expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        it("does not put the response body in the error", async () => {
            expect.assertions(2);

            fetchMock.mockResolvedValue(new Response("db_password=hunter2", { status: 403 }));

            const provider = await makeProvider();
            const result = await provider.send({ body: "hi", to: await generateSubscription("https://push.example.com/x") });
            const { message } = result.error as Error;

            expect(message).not.toContain("hunter2");
            expect(message).toContain("403");
        });

        it("keeps sending to later recipients after a bad endpoint or a bad key", async () => {
            expect.assertions(4);

            fetchMock.mockResolvedValue(new Response("", { status: 201 }));

            const provider = await makeProvider();
            const good = await generateSubscription("https://push.example.com/good");
            const badKey = JSON.stringify({ endpoint: "https://push.example.com/bad", keys: { auth: "AAAA", p256dh: "AAAA" } });
            const result = await provider.send({ body: "hi", to: [await generateSubscription("nope"), badKey, good] });

            expect(result.data?.recipients?.map((r) => r.status)).toStrictEqual(["failed", "failed", "sent"]);
            expect(fetchMock).toHaveBeenCalledTimes(1);
            expect(String(fetchMock.mock.calls[0][0])).toBe("https://push.example.com/good");
            expect(result.success).toBe(true);
        });

        it.each([
            ["https://evilpush.apple.com/x", false],
            ["https://push.apple.com/x", false],
            ["https://fcm.googleapis.com.example.com/x", false],
            ["https://fcm.googleapis.com:8443/x", false],
            ["https://127.0.0.1.push.apple.com.internal/x", false],
            ["https://push.corp.internal:8443/x", true],
            ["https://push.corp.internal/x", false],
        ])("matches %s against allowedEndpointHosts: %s", async (endpoint, expected) => {
            expect.assertions(1);

            fetchMock.mockResolvedValue(new Response("", { status: 201 }));

            const provider = await makeProvider({ allowedEndpointHosts: ["fcm.googleapis.com", "*.push.apple.com", "push.corp.internal:8443"] });
            const result = await provider.send({ body: "hi", to: await generateSubscription(endpoint) });

            expect(result.success).toBe(expected);
        });

        it("only sends to hosts in allowedEndpointHosts", async () => {
            expect.assertions(3);

            fetchMock.mockResolvedValueOnce(new Response("", { status: 201 })).mockResolvedValueOnce(new Response("", { status: 201 }));

            const provider = await makeProvider({ allowedEndpointHosts: ["fcm.googleapis.com", "*.push.apple.com"] });
            const denied = await provider.send({ body: "hi", to: await generateSubscription("https://push.example.com/x") });
            const exact = await provider.send({ body: "hi", to: await generateSubscription("https://fcm.googleapis.com/x") });
            const suffix = await provider.send({ body: "hi", to: await generateSubscription("https://web.push.apple.com/x") });

            expect(denied.success).toBe(false);
            expect(exact.success).toBe(true);
            expect(suffix.success).toBe(true);
        });
    });

    it("throws when VAPID config is missing", () => {
        expect.assertions(1);

        expect(() => createWebPushProvider({ vapidPrivateKey: "", vapidPublicKey: "", vapidSubject: "" })).toThrow(MISSING_PUBLIC_KEY);
    });
});
