/**
 * Options accepted by the lookup helpers.
 */
interface FreeEmailOptions {
    /**
     * Domains that should never be treated as free, even if they appear in the
     * built-in list. Checked before the free list, with the same
     * wildcard/subdomain semantics (so `gmail.com` also excludes
     * `mail.gmail.com`). Useful as a runtime escape hatch for domains you host
     * yourself that happen to leak into upstream free-provider sources.
     */
    allowDomains?: Set<string>;

    /**
     * Additional free-provider domains to check on top of the built-in list.
     * These are matched with the same wildcard/subdomain semantics as the
     * built-in list (so a custom `my-free-mail.com` also matches
     * `sub.my-free-mail.com`).
     */
    customDomains?: Set<string>;
}

/**
 * Matches a trailing dot in a domain (e.g. a fully-qualified `example.com.`).
 * Hoisted to module scope so it is compiled once rather than per call.
 */
const TRAILING_DOT_REGEX = /\.$/;

/**
 * The longest parent domain that is looked up. DNS allows 253 characters, which
 * can be more than 400 in Unicode. Without a limit, a long name with many dots
 * takes quadratic time.
 */
const MAX_PARENT_LENGTH = 1024;

/**
 * Cached Set of domain strings for O(1) lookup performance.
 *
 * Only the Set is retained long-term; the intermediate array produced while
 * loading is discarded so the list is not kept resident twice.
 */
let cachedDomainSet: Set<string> | undefined;

/**
 * Tracks whether the built-in list has been loaded successfully at least once.
 */
let listLoaded = false;

/**
 * Tracks whether the domains-load failure warning has already been emitted,
 * so the warning is surfaced once rather than on every call.
 */
let hasWarnedOnDomainsFailure = false;

/**
 * Reads and parses the generated `dist/domains.json` from disk (Node runtimes).
 * @returns Array of domain strings, or `undefined` if the file is missing/corrupt.
 */
const readDomainsFile = (): string[] | undefined => {
    try {
        // Resolved here, never at module scope: bundled Workers-style runtimes have no
        // `import.meta.url` and may have no `process` or `node:fs`, and importing must still work.
        // A missing `process`/`getBuiltinModule` throws and takes the warn-once fallback below.
        const fs = process.getBuiltinModule("node:fs");

        // Read into a local so the call below is not the `new URL("…", import.meta.url)` shape that
        // bundlers statically rewrite: Vite would emit the file as an asset and webpack warns about
        // a non-literal request. `dist/index.js` and `src/index.ts` both sit one level below the
        // package root, so the list is at `../dist/domains.json` from either.
        const moduleUrl = import.meta.url;

        if (typeof moduleUrl !== "string") {
            throw new TypeError("import.meta.url is unavailable in this runtime; call setDomains() to provide the list.");
        }

        const domainsContent = fs.readFileSync(new URL("../dist/domains.json", moduleUrl), "utf8");
        const parsed: unknown = JSON.parse(domainsContent);

        if (!Array.isArray(parsed)) {
            throw new TypeError("dist/domains.json did not parse to an array");
        }

        return parsed as string[];
    } catch (error) {
        // Surface the failure once so a broken install (missing/corrupted dist/domains.json)
        // is detectable, but stay resilient by returning undefined (caller decides the fallback).
        if (!hasWarnedOnDomainsFailure) {
            hasWarnedOnDomainsFailure = true;

            // eslint-disable-next-line no-console
            console.warn("[@visulima/free-email-domains] Failed to load dist/domains.json; free email detection is disabled.", error);
        }

        return undefined;
    }
};

/**
 * Gets a Set of all built-in free-provider domains for fast O(1) lookups.
 *
 * The Set is built lazily on first use and cached for the process lifetime.
 * On Node this reads `dist/domains.json`; in edge/browser/bundled runtimes call
 * `setDomains` (typically with the `@visulima/free-email-domains/domains`
 * array) before any lookup so no filesystem access is attempted.
 * @returns Set of domain strings (empty if the list could not be loaded).
 */
const getDomainSet = (): Set<string> => {
    if (cachedDomainSet === undefined) {
        const domains = readDomainsFile();

        if (domains === undefined) {
            // Do not cache the empty fallback so a later successful read (e.g. once
            // dist/domains.json is restored, or after setDomains) can populate it.
            return new Set<string>();
        }

        cachedDomainSet = new Set(domains);
        listLoaded = true;
    }

    return cachedDomainSet;
};

/**
 * Injects the free-domain list explicitly, bypassing the Node filesystem
 * loader entirely.
 *
 * Call this once at startup in edge/browser/bundled runtimes (Cloudflare Workers,
 * Next.js middleware/edge, etc.) where `node:fs` is unavailable or the dist
 * file path cannot be resolved. The recommended source is the statically
 * importable list:
 *
 * ```ts
 * import { setDomains } from "@visulima/free-email-domains";
 * import domains from "@visulima/free-email-domains/domains";
 *
 * setDomains(domains);
 * ```
 * @param domains Array of free-provider domain strings.
 */
const setDomains = (domains: ReadonlyArray<string>): void => {
    cachedDomainSet = new Set(domains);
    listLoaded = true;
    hasWarnedOnDomainsFailure = false;
};

/**
 * Eagerly loads the built-in free-provider list (Node runtimes).
 *
 * Calling this at process/module startup moves the synchronous read + parse of
 * the `dist/domains.json` file off the request hot path, so the first
 * `isFreeEmail` call no longer stalls the event loop mid-request. It is a thin
 * async wrapper around the same lazy loader, so calling it is optional and
 * idempotent.
 * @returns A promise that resolves once the list is loaded (or the load failed).
 */
const preload = async (): Promise<void> => {
    // The list lives in a single JSON file; building the Set is synchronous, but
    // exposing it as async lets callers await it during startup without blocking.
    await Promise.resolve();

    getDomainSet();
};

/**
 * Reports whether the built-in free-provider list is currently loaded.
 *
 * Returns `false` when the list has not been accessed yet, or when loading
 * failed (missing/corrupt `dist/domains.json`). Callers that gate behaviour on
 * free-provider detection can use this to detect the degraded state instead of
 * silently treating every address as non-free.
 * @returns True if the built-in list is loaded and non-degraded.
 */
const isListLoaded = (): boolean => listLoaded;

/**
 * Throws unless the built-in list is loaded, reading it from disk first on Node.
 *
 * Without a list every lookup returns `false`, so a missing `setDomains()` (or an unreadable
 * `dist/domains.json`) fails open silently apart from one warning. Call this once at startup
 * where free-provider detection matters, so that mistake fails loudly instead.
 * @throws {Error} When the built-in list could not be loaded and no list was injected.
 */
const assertListLoaded = (): void => {
    getDomainSet();

    if (!listLoaded) {
        throw new Error(
            "[@visulima/free-email-domains] The built-in list is not loaded; call setDomains() with the list, or import from \"@visulima/free-email-domains/edge\" on runtimes without a filesystem.",
        );
    }
};

/**
 * Extracts and validates the domain from an email address.
 * @param email The email address to extract domain from.
 * @returns The normalized (lowercased, trimmed) domain string, or undefined if invalid.
 */
const extractDomain = (email: string): string | undefined => {
    if (!email || typeof email !== "string") {
        return undefined;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const atIndex = normalizedEmail.lastIndexOf("@");

    if (atIndex === -1 || atIndex === 0 || atIndex === normalizedEmail.length - 1) {
        return undefined;
    }

    const domain = normalizedEmail.slice(atIndex + 1).replace(TRAILING_DOT_REGEX, "");

    return domain || undefined;
};

/**
 * Normalizes the options argument, accepting either the legacy set of
 * additional free domains or the richer options object.
 * @param options Either a Set of custom free domains or a `FreeEmailOptions` object.
 * @returns Normalized options.
 */
const normalizeOptions = (options?: Set<string> | FreeEmailOptions): FreeEmailOptions => {
    if (options instanceof Set) {
        return { customDomains: options };
    }

    return options ?? {};
};

/**
 * Checks if a domain (or any of its parent domains) is present in the given set.
 * Implements wildcard/subdomain matching, e.g. `sub.33mail.com` matches `33mail.com`.
 * @param normalizedDomain The already lowercased/trimmed domain.
 * @param set The set to match against.
 * @returns True if the domain or a parent domain is in the set.
 */
const matchesWithParents = (normalizedDomain: string, set: Set<string>): boolean => {
    if (set.has(normalizedDomain)) {
        return true;
    }

    // From the shortest parent to the longest, so the limit never hides a short one.
    let index = normalizedDomain.lastIndexOf(".");

    while (index !== -1 && normalizedDomain.length - index <= MAX_PARENT_LENGTH) {
        if (set.has(normalizedDomain.slice(index + 1))) {
            return true;
        }

        index = index === 0 ? -1 : normalizedDomain.lastIndexOf(".", index - 1);
    }

    return false;
};

/**
 * Checks if a bare domain belongs to a free email provider.
 *
 * Supports wildcard matching by checking parent domains (e.g.,
 * `mail.gmail.com` matches `gmail.com`) for the built-in list, custom domains,
 * and allowlisted domains alike.
 *
 * Useful when you already have a bare domain (from an MX lookup or a parsed
 * signup form) and do not want to fabricate an `x@domain` address.
 * @param domain The domain to check (case-insensitive).
 * @param options Either a Set of additional free domains or a `FreeEmailOptions` object.
 * @returns True if the domain is a free provider, false otherwise.
 */
const isFreeDomain = (domain: string, options?: Set<string> | FreeEmailOptions): boolean => {
    if (!domain || typeof domain !== "string") {
        return false;
    }

    const { allowDomains, customDomains } = normalizeOptions(options);

    const normalizedDomain = domain.toLowerCase().trim();

    // Allowlist wins: a domain (or any parent) on the allowlist is never treated as free.
    if (allowDomains && allowDomains.size > 0 && matchesWithParents(normalizedDomain, allowDomains)) {
        return false;
    }

    // Custom domains use the same wildcard/subdomain semantics as the built-in list.
    if (customDomains && customDomains.size > 0 && matchesWithParents(normalizedDomain, customDomains)) {
        return true;
    }

    return matchesWithParents(normalizedDomain, getDomainSet());
};

/**
 * Checks if an email address is from a free email service.
 * @param email The email address to check.
 * @param options Either a Set of additional free domains, or a `FreeEmailOptions` object with `allowDomains`/`customDomains`.
 * @returns True if the email is from a free-provider domain, false otherwise.
 */
const isFreeEmail = (email: string, options?: Set<string> | FreeEmailOptions): boolean => {
    const domain = extractDomain(email);

    if (!domain) {
        return false;
    }

    return isFreeDomain(domain, options);
};

/**
 * Checks multiple email addresses at once.
 * @param emails Array of email addresses to check.
 * @param options Either a Set of additional free domains, or a `FreeEmailOptions` object with `allowDomains`/`customDomains`.
 * @returns Map of email to boolean indicating if it's a free-provider address.
 */
const areFreeEmails = (emails: string[], options?: Set<string> | FreeEmailOptions): Map<string, boolean> => {
    const results = new Map<string, boolean>();

    for (const email of emails) {
        results.set(email, isFreeEmail(email, options));
    }

    return results;
};

export type { FreeEmailOptions };
export { areFreeEmails, assertListLoaded, extractDomain, isFreeDomain, isFreeEmail, isListLoaded, preload, setDomains };
