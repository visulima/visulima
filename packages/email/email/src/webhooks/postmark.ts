import { Buffer } from "node:buffer";

import RequiredOptionError from "../errors/required-option-error";
import type { WebhookVerificationResult } from "./types";
import { timingSafeStringEqual } from "./utils";

/**
 * Options for {@link verifyPostmarkWebhook}.
 *
 * Postmark does not sign webhook payloads; instead it supports HTTP Basic Auth credentials embedded
 * in the webhook URL (and IP allow-listing). This verifier checks the Basic Auth credentials.
 */
export interface PostmarkWebhookOptions {
    /**
     * The value of the incoming `Authorization` header (e.g. `Basic dXNlcjpwYXNz`).
     */
    authorization: string | undefined;

    /**
     * The password configured on the Postmark webhook URL.
     */
    password: string;

    /**
     * The username configured on the Postmark webhook URL.
     */
    username: string;
}

/**
 * Verifies a [Postmark](https://postmarkapp.com/support/article/1213-securing-inbound-and-open-webhooks)
 * webhook by validating its HTTP Basic Auth credentials.
 * @param options Verification inputs. See {@link PostmarkWebhookOptions}.
 * @returns The verification result.
 * @throws RequiredOptionError when a credential is not set, or both are blank.
 */
export const verifyPostmarkWebhook = (options: PostmarkWebhookOptions): WebhookVerificationResult => {
    const { authorization, password, username } = options;

    // A user name with an empty password is a valid setup, and so is the reverse. Two blank values, or
    // one that is not set at all, are a missing configuration.
    if (typeof username !== "string" || typeof password !== "string" || `${username}${password}`.trim() === "") {
        throw new RequiredOptionError("webhooks", ["username", "password"]);
    }

    if (!authorization?.startsWith("Basic ")) {
        return { reason: "missing-credentials", valid: false };
    }

    const decoded = Buffer.from(authorization.slice("Basic ".length), "base64").toString("utf8");
    const expected = `${username}:${password}`;

    if (!timingSafeStringEqual(decoded, expected)) {
        return { reason: "credentials-mismatch", valid: false };
    }

    return { valid: true };
};
