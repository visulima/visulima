/** Drops what a URL, a file system or an SDK may ignore or rewrite in a name. */
const simplify = (name: string): string => {
    // A `%` that encodes nothing is one a URL encodes.
    let path = name.replaceAll(/[\t\n\r]/gu, "").replaceAll(/%(?![\da-f]{2})/giu, "%25");

    try {
        path = decodeURIComponent(path);
    } catch {
        // Not UTF-8, such as `%FF`: compared as it is.
    }

    return path
        .normalize("NFC")
        .split(/[/\\]/)
        .map((segment) => segment.trim())
        .filter((segment) => segment !== "" && segment !== ".")
        .join("/");
};

/**
 * Whether two names can be the same object with some provider, such as `a b`, `a%20b`, `/a b` and `./a b`.
 * Others keep them apart, so this is for a case in which a mistake would lose the only copy.
 */
const canBeSameName = (first: string, second: string): boolean => simplify(first) === simplify(second);

export default canBeSameName;
