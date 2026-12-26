import type { IncomingMessage } from "node:http";

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const LOOPBACK_IPV4_REGEX = /^127(?:\.\d{1,3}){3}$/;

const parseUrl = (url: string): URL | undefined => {
    try {
        return new URL(url);
    } catch {
        return undefined;
    }
};

const isLoopback = (hostname: string): boolean =>
    hostname === "localhost" || hostname.endsWith(".localhost") || hostname === "[::1]" || LOOPBACK_IPV4_REGEX.test(hostname);

const isIpAddress = (hostname: string): boolean => hostname.startsWith("[") || IPV4_REGEX.test(hostname);

/**
 * Whether a request comes from a page this server served, or from no web page at all.
 *
 * Any site the developer visits can send requests to a local server, and the browser delivers them even
 * when the site may not read the answer. A host name other than localhost is refused unless allowed,
 * because a site can point its own name at 127.0.0.1 and is then same-origin for the browser.
 */
const isTrustedRequest = (request: IncomingMessage, allowedHosts: ReadonlyArray<string>): boolean => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- mocked and adapted requests can lack headers
    const headers = request.headers ?? {};
    const { origin } = headers;
    const fetchSite = headers["sec-fetch-site"];
    const authority = headers.host ?? headers[":authority"];
    const isAllowed = (hostname: string): boolean => allowedHosts.some((host) => host.toLowerCase() === hostname);

    // "same-site" is not enough: every port of localhost is the same site.
    if (fetchSite !== undefined && fetchSite !== "same-origin" && fetchSite !== "none") {
        return false;
    }

    // Browsers always name the host.
    if (authority === undefined) {
        return origin === undefined;
    }

    // A page cannot forge "same-origin", and a dev proxy that rewrites Host makes the two differ.
    if (origin !== undefined && fetchSite !== "same-origin") {
        const originUrl = parseUrl(origin);

        // Parsed with the origin's own scheme, so a default port compares equal behind a TLS proxy.
        const isSameHost = originUrl !== undefined && originUrl.host === parseUrl(`${originUrl.protocol}//${String(authority)}`)?.host;

        if (!isSameHost && !isAllowed(originUrl?.hostname ?? "")) {
            return false;
        }
    }

    const hostname = parseUrl(`http://${String(authority)}`)?.hostname ?? "";

    if (isLoopback(hostname)) {
        return true;
    }

    // Over plain HTTP browsers send fetch metadata to loopback hosts only. For any other host a request
    // without an Origin can be another site's image or link; the error page sends a POST, which has one.
    const saysWhereItComesFrom = fetchSite !== undefined || origin !== undefined;

    return saysWhereItComesFrom && (isIpAddress(hostname) || isAllowed(hostname));
};

export default isTrustedRequest;
