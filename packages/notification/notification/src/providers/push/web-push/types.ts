import type { BaseConfig, PushUrgency } from "../../../types";

/**
 * A W3C Push API subscription. The `to` field of a push payload carries one of these
 * (as an object, or its JSON string form) when targeting the web-push provider.
 */
export interface PushSubscriptionLike {
    /** The push service endpoint URL the encrypted payload is delivered to. */
    endpoint: string;
    /** The subscription's client public key (`p256dh`) and auth secret (`auth`), base64url. */
    keys: {
        auth: string;
        p256dh: string;
    };
}

export interface WebPushConfig extends BaseConfig {
    /**
     * The push services to send to: exact hosts or `*.suffix` patterns, for example
     * `["fcm.googleapis.com", "*.push.apple.com"]`. An exact entry may be an internal name and may carry a
     * port, for a push service of your own (`"push.corp.internal:8443"`).
     *
     * The endpoint of a subscription comes from the browser of a user. Without this option every `https:`
     * endpoint on the default port of a public host name is accepted. A name that resolves to a private
     * address is not detected, because the provider also runs where no DNS lookup is possible. In a
     * Kubernetes cluster this includes `service.namespace`. Set this option when that matters.
     */
    allowedEndpointHosts?: string[];
    /** Default time-to-live in seconds the push service should retain the message (default 2419200). Overridden by `payload.ttl`. */
    ttl?: number;
    /** Default delivery urgency hint (`very-low` | `low` | `normal` | `high`). Overridden by `payload.urgency`. */
    urgency?: PushUrgency;
    /** Application server private VAPID key (base64url, raw P-256 scalar `d`). */
    vapidPrivateKey: string;
    /** Application server public VAPID key (base64url, uncompressed P-256 point). */
    vapidPublicKey: string;
    /** VAPID `sub` claim — a `mailto:` or `https:` contact for the app server. */
    vapidSubject: string;
}
