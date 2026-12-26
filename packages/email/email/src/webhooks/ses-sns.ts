import { Buffer } from "node:buffer";
import { createVerify, X509Certificate } from "node:crypto";

import EmailError from "../errors/email-error";
import type { WebhookVerificationResult } from "./types";

/**
 * The subset of an Amazon SNS message envelope relevant to signature verification.
 *
 * AWS SES delivers events (deliveries, bounces, complaints) wrapped in SNS notifications.
 */
interface SnsMessage {
    [key: string]: unknown;
    Message?: string;
    MessageId?: string;
    Signature?: string;
    SignatureVersion?: string;
    SigningCertUrl?: string;
    SigningCertURL?: string;
    Subject?: string;
    SubscribeURL?: string;
    Timestamp?: string;
    Token?: string;
    TopicArn?: string;
    Type?: string;
}

/**
 * Resolves a signing-certificate URL to its PEM contents. Injectable for testing and caching.
 */
type CertificateResolver = (url: string) => Promise<string> | string;

/**
 * Options for {@link verifySnsMessage}.
 */
interface SnsVerifyOptions {
    /**
     * Override how the signing certificate is fetched. Defaults to a `fetch`-based resolver that
     * only accepts `https://*.amazonaws.com` URLs.
     */
    certificateResolver?: CertificateResolver;
}

interface SignedFields {
    /** The signed fields, in canonical order. */
    keys: ReadonlyArray<string>;
    /** Those of `keys` that AWS leaves out, or sends as `null` (Lambda events), when there is no value. */
    optional: ReadonlyArray<string>;
}

const SUBSCRIPTION_FIELDS: SignedFields = {
    keys: ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"],
    optional: [],
};

/** The fields AWS signs, for each message type it sends. */
const SIGNED_FIELDS_BY_TYPE = new Map<string, SignedFields>([
    ["Notification", { keys: ["Message", "MessageId", "Subject", "Timestamp", "TopicArn", "Type"], optional: ["Subject"] }],
    ["SubscriptionConfirmation", SUBSCRIPTION_FIELDS],
    ["UnsubscribeConfirmation", SUBSCRIPTION_FIELDS],
]);

// Only AWS's documented SNS signing hosts: `sns.<region>.amazonaws.com` (and `.cn` for China).
// A broader `*.amazonaws.com` allowlist would let an attacker host a forged cert on any AWS-owned
// domain they can write to (e.g. a public S3 bucket), bypassing signature verification, and enable
// SSRF via the default cert fetcher. `sns.s3-<region>.amazonaws.com` is an S3 bucket named `sns`.
const SIGNING_CERT_HOST_PATTERN = /^sns\.(?!s3)[a-z0-9-]+\.amazonaws\.com(?:\.cn)?$/;
// A certificate is a plain file at the root. Other paths and queries on the host are API calls.
const SIGNING_CERT_PATH_PATTERN = /^\/[\w-]+\.pem$/;
const TRAILING_DOT_PATTERN = /\.$/;

/**
 * Validates that a signing-certificate URL points at an AWS SNS signing host over HTTPS.
 * @param url The `SigningCertURL` from the SNS message.
 * @returns `true` when the URL is an acceptable AWS SNS certificate endpoint.
 */
const isValidSigningCertUrl = (url: string): boolean => {
    let parsed: URL;

    try {
        parsed = new URL(url);
    } catch {
        return false;
    }

    if (parsed.protocol !== "https:") {
        return false;
    }

    // Reject embedded credentials and explicit ports — both are vectors for slipping past host checks.
    if (parsed.username !== "" || parsed.password !== "" || parsed.port !== "") {
        return false;
    }

    if (!SIGNING_CERT_PATH_PATTERN.test(parsed.pathname) || parsed.search !== "" || parsed.hash !== "") {
        return false;
    }

    const hostname = parsed.hostname.toLowerCase().replace(TRAILING_DOT_PATTERN, "");

    return SIGNING_CERT_HOST_PATTERN.test(hostname);
};

/**
 * Default certificate resolver: fetches the PEM over HTTPS after validating the host.
 * @param url The signing-certificate URL.
 * @returns The certificate PEM text.
 * @throws {EmailError} When the URL is not an AWS HTTPS endpoint or the fetch fails.
 */
const defaultCertificateResolver: CertificateResolver = async (url: string): Promise<string> => {
    if (!isValidSigningCertUrl(url)) {
        throw new EmailError("webhooks", `Refusing to fetch SNS signing certificate from untrusted URL: ${url}`);
    }

    // Bound the request so a slow/stalled endpoint cannot block verification indefinitely.
    // Not "error": Cloudflare Workers refuses that value. A redirect is not `ok`, so it is refused below.
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
        throw new EmailError("webhooks", `Failed to fetch SNS signing certificate (status ${String(response.status)})`);
    }

    return await response.text();
};

/**
 * Builds the canonical, newline-delimited string that SNS signs.
 *
 * The format does not escape line breaks, so the same signed bytes can be split into fields in several
 * ways. AWS puts line breaks only into `Message`. With every other field on one line and no field
 * missing, the split is unique. A field that is skipped here would also reach the caller unsigned.
 * @param message The SNS message.
 * @param fields The signed fields of the message type.
 * @returns The string to verify, or `undefined` when a field is not one AWS sends.
 */
const buildStringToSign = (message: SnsMessage, fields: SignedFields): string | undefined => {
    let result = "";

    for (const key of fields.keys) {
        const value = message[key] ?? undefined;

        if (value === undefined && fields.optional.includes(key)) {
            continue;
        }

        if (typeof value !== "string" || (key !== "Message" && value.includes("\n"))) {
            return undefined;
        }

        result += `${key}\n${value}\n`;
    }

    return result;
};

/**
 * Verifies the RSA signature on an Amazon SNS message (used to wrap AWS SES events).
 *
 * Signature version `1` uses SHA1, version `2` uses SHA256. The signing certificate is fetched from
 * `SigningCertURL` (validated to be an `sns.&lt;region>.amazonaws.com` HTTPS endpoint with no userinfo
 * or explicit port) unless a custom {@link CertificateResolver} is supplied.
 *
 * AWS signs the messages of every topic, so a valid signature does not say whose message it is. Compare
 * `TopicArn` with the topic you subscribed to before you act on the message.
 * @param message The parsed SNS message envelope.
 * @param options Optional overrides. See {@link SnsVerifyOptions}.
 * @returns The verification result.
 * @throws {EmailError} When the certificate cannot be resolved.
 */
const verifySnsMessage = async (message: SnsMessage, options: SnsVerifyOptions = {}): Promise<WebhookVerificationResult> => {
    const { certificateResolver = defaultCertificateResolver } = options;

    // Lambda events spell the field differently.
    const certificateUrl = message.SigningCertURL ?? message.SigningCertUrl;

    if (!message.Signature || !certificateUrl) {
        return { reason: "missing-signature", valid: false };
    }

    const fields = SIGNED_FIELDS_BY_TYPE.get(message.Type ?? "");

    if (fields === undefined) {
        return { reason: "unknown-message-type", valid: false };
    }

    const stringToSign = buildStringToSign(message, fields);

    if (stringToSign === undefined) {
        return { reason: "malformed-message", valid: false };
    }

    let algorithm: string;

    if (message.SignatureVersion === "1") {
        algorithm = "RSA-SHA1";
    } else if (message.SignatureVersion === "2") {
        algorithm = "RSA-SHA256";
    } else {
        // Reject unknown/absent versions rather than silently downgrading to the weaker SHA1.
        return { reason: "unknown-signature-version", valid: false };
    }

    const pem = await certificateResolver(certificateUrl);

    let publicKey;

    try {
        publicKey = new X509Certificate(pem).publicKey;
    } catch (error) {
        throw new EmailError("webhooks", "Failed to parse SNS signing certificate", { cause: error });
    }

    let valid: boolean;

    try {
        valid = createVerify(algorithm).update(stringToSign, "utf8").verify(publicKey, Buffer.from(message.Signature, "base64"));
    } catch {
        return { reason: "signature-malformed", valid: false };
    }

    if (!valid) {
        return { reason: "signature-mismatch", valid: false };
    }

    return { valid: true };
};

export type { CertificateResolver, SnsMessage, SnsVerifyOptions };
export { isValidSigningCertUrl, verifySnsMessage };
