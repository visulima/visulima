import type { ChannelType, NotificationEvent, NotificationEventType } from "../types";
import { hmacBase64, timingSafeEqual } from "./crypto";
import type { WebhookHeaders, WebhookVerifier } from "./types";
import { getHeader } from "./types";

/**
 * Header carrying the Twilio request signature.
 */
const SIGNATURE_HEADER = "X-Twilio-Signature";

/**
 * Maps Twilio `MessageStatus` / `CallStatus` values to normalised event types.
 */
const STATUS_MAP: Record<string, NotificationEventType> = {
    delivered: "delivered",
    failed: "failed",
    queued: "queued",
    sending: "queued",
    sent: "sent",
    undelivered: "failed",
};

/**
 * Builds the Twilio signature base string: the request URL with each form parameter
 * appended in Unicode code-unit key order as `key + value` (no separators), matching
 * Twilio's reference implementations (a plain `sort()`, not locale collation). Every value of a
 * repeated parameter counts, each different one once, also in sorted order. Otherwise someone could
 * put a value of their own next to a signed one, and code that reads the other one would trust it.
 * @param url The full request URL Twilio signed (scheme, host, path and query).
 * @param parameters The decoded form body parameters.
 * @returns The string Twilio computes the HMAC over.
 */
const buildSignatureBase = (url: string, parameters: URLSearchParams): string => {
    // Collected in one pass: the body is not verified yet, and `getAll` for each key would take quadratic time.
    const values = new Map<string, Set<string>>();

    for (const [key, value] of parameters) {
        const known = values.get(key);

        if (known) {
            known.add(value);
        } else {
            values.set(key, new Set([value]));
        }
    }

    // eslint-disable-next-line sonarjs/no-alphabetical-sort -- Twilio signs parameters in Unicode code-unit order; localeCompare would break signature verification
    const keys = [...values.keys()].toSorted();
    let base = url;

    for (const key of keys) {
        // eslint-disable-next-line sonarjs/no-alphabetical-sort -- see above
        for (const value of [...values.get(key) ?? []].toSorted()) {
            base += `${key}${value}`;
        }
    }

    return base;
};

/**
 * Parses a URL-encoded form body into a flat string map.
 * @param body The `application/x-www-form-urlencoded` request body.
 * @returns The decoded parameters.
 */
const parseForm = (body: string): Record<string, string> => {
    const parameters: Record<string, string> = {};
    const search = new URLSearchParams(body);

    search.forEach((value, key) => {
        parameters[key] = value;
    });

    return parameters;
};

/**
 * Verifier + parser for Twilio status-callback webhooks.
 *
 * Verification follows Twilio's scheme: `X-Twilio-Signature` is the base64 HMAC-SHA1
 * (keyed by the auth token) of the request URL concatenated with the form parameters
 * sorted by key. The full request URL must be provided via the
 * `x-twilio-signature-url` header (the verifier cannot reconstruct it from the body).
 * Edge-safe — uses Web Crypto only.
 */
// eslint-disable-next-line import/prefer-default-export -- named export is re-exported by the ./webhooks barrel
export const twilioWebhook: WebhookVerifier = {
    parse: (body: string): NotificationEvent | undefined => {
        const parameters = parseForm(body);
        const status = parameters.MessageStatus ?? parameters.SmsStatus ?? parameters.CallStatus;

        if (status === undefined) {
            return undefined;
        }

        const type = STATUS_MAP[status.toLowerCase()];

        if (type === undefined) {
            return undefined;
        }

        const channel: ChannelType = "sms";

        return {
            channel,
            messageId: parameters.MessageSid ?? parameters.SmsSid ?? parameters.CallSid ?? "",
            provider: "twilio",
            recipient: parameters.To,
            timestamp: new Date(),
            type,
        };
    },
    verify: async (payload: string, headers: WebhookHeaders, secret: string): Promise<boolean> => {
        if (secret.trim() === "") {
            return false;
        }

        const provided = getHeader(headers, SIGNATURE_HEADER);
        const url = getHeader(headers, "x-twilio-signature-url");

        if (provided === undefined || url === undefined) {
            return false;
        }

        const base = buildSignatureBase(url, new URLSearchParams(payload));
        const expected = await hmacBase64(secret, base, "SHA-1");

        return timingSafeEqual(expected, provided);
    },
};
