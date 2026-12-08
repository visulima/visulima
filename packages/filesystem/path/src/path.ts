/**
 * A modified version from `https://github.com/unjs/pathe/blob/main/src/path.ts`
 *
 * MIT License
 * Copyright (c) Pooya Parsa &lt;pooya@pi0.io> - Daniel Roe &lt;daniel@roe.dev>
 */

/* eslint-disable no-secrets/no-secrets */

/**
 * Based on Node.js implementation:
 * - Forked from: https://github.com/nodejs/node/blob/4b030d057375e58d2e99182f6ef7aa70f6ebcf99/lib/path.js
 * - Latest: https://github.com/nodejs/node/blob/main/lib/path.js
 * Check LICENSE file
 */

/* eslint-enable no-secrets/no-secrets */

import type path from "node:path";

// eslint-disable-next-line import/no-extraneous-dependencies
import zeptomatch from "zeptomatch";

import normalizeWindowsPath from "./normalize-windows-path";

const UNC_REGEX = /^[/\\]{2}/;
const IS_ABSOLUTE_RE = /^[/\\](?![/\\])|^[/\\]{2}(?!\.)|^[A-Z]:[/\\]/i;
const DRIVE_LETTER_RE = /^[A-Z]:$/i;
const ROOT_FOLDER_RE = /^\/([A-Z]:)?$/i;
const DRIVE_ROOT_RE = /^([A-Z]:)\/$/i;
const EXTNAME_RE = /[^/](\.[^./]+)$/;
const PATH_ROOT_RE = /^[/\\]|^[a-z]:[/\\]/i;
const TRAILING_SLASH_RE = /\/$/;
// "." and ".." are path segments, never a server or share name
const UNC_SHARE_ROOT_RE = /^\/\/(?!\.\.?(?:\/|$))[^/]+\/(?!\.\.?(?:\/|$))[^/]+$/;
// Exactly two leading slashes; "//./" and "//?/" are Windows device paths, not shares
const UNC_START_RE = /^\/\/(?!\/|[.?](?:\/|$))/;

/**
 * Splits a UNC path into its "//server/share" root and the rest. Empty and "."
 * segments before the share are skipped, so "//server//share" and
 * "//server/./share" name the same share. A ".." there leaves no root.
 */
const splitUncRoot = (path: string): { rest: string; root: string } | undefined => {
    if (!UNC_START_RE.test(path)) {
        return undefined;
    }

    const names: string[] = [];
    let index = 2;

    while (names.length < 2 && index <= path.length) {
        const end = path.indexOf("/", index);
        const segment = end === -1 ? path.slice(index) : path.slice(index, end);

        if (segment === "..") {
            return undefined;
        }

        if (segment !== "" && segment !== ".") {
            names.push(segment);
        }

        index = end === -1 ? path.length + 1 : end + 1;
    }

    if (names.length < 2) {
        return undefined;
    }

    return { rest: path.slice(index - 1), root: `//${names[0] as string}/${names[1] as string}` };
};

/**
 * The working directory used to anchor relative {@link resolve} calls.
 *
 * Runtimes without a filesystem (workerd/Cloudflare Workers, browsers) either
 * omit `process` entirely, expose a `process` shim with no `cwd`, or expose a
 * `cwd` that throws or hands back a non-string. In every one of those cases the
 * documented fallback is the POSIX root `"/"`, so `resolve()` still yields an
 * absolute path instead of throwing or leaking `undefined` into the result.
 *
 * A `cwd()` that returns an empty string is deliberately *not* treated as a
 * failure: it is an explicit "no anchor" answer and keeps `resolve(".", "./")`
 * collapsing to `"."` rather than being rooted at `"/"`.
 */
const cwd = (): string => {
    if (typeof process !== "undefined" && typeof process.cwd === "function") {
        try {
            const current = process.cwd();

            if (typeof current === "string") {
                return normalizeWindowsPath(current);
            }
        } catch {
            // Sandboxed runtimes can expose `cwd` and still deny the call.
        }
    }

    return "/";
};

/**
 * File system path separator constant, forced to POSIX style for consistency.
 */
// eslint-disable-next-line unicorn/prevent-abbreviations
export const sep = "/";

/**
 * Path delimiter constant, used to separate paths in environment variables.
 *
 * Forced to the POSIX `:` on every platform (including Windows) so that path
 * behaviour is consistent across operating systems, mirroring {@link sep},
 * which is always `/`. When you need to split a *native* Windows `PATH`
 * environment variable (which uses `;`), do not rely on this constant — use the
 * literal `";"` instead.
 */
export const delimiter = ":";

/**
 * Resolves a string path, resolving '.' and '.' segments and allowing paths above the root.
 * @param path The path to normalise.
 * @param allowAboveRoot Whether to allow the resulting path to be above the root directory.
 * @returns the normalised path string.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
export const normalizeString = (path: string, allowAboveRoot: boolean): string => {
    let result = "";
    let lastSegmentLength = 0;
    let lastSlash = -1;
    let dots = 0;
    let char: string | null | undefined;

    // eslint-disable-next-line no-plusplus
    for (let index = 0; index <= path.length; ++index) {
        if (index < path.length) {
            char = path[index];
        } else if (char === "/") {
            break;
        } else {
            char = "/";
        }

        if (char === "/") {
            if (lastSlash === index - 1 || dots === 1) {
                // NOOP
            } else if (dots === 2) {
                if (result.length < 2 || lastSegmentLength !== 2 || !result.endsWith(".") || result.at(-2) !== ".") {
                    if (result.length > 2) {
                        const lastSlashIndex = result.lastIndexOf("/");

                        if (lastSlashIndex === -1) {
                            result = "";
                            lastSegmentLength = 0;
                        } else {
                            result = result.slice(0, lastSlashIndex);
                            lastSegmentLength = result.length - 1 - result.lastIndexOf("/");
                        }

                        lastSlash = index;
                        dots = 0;

                        continue;
                    } else if (result.length > 0) {
                        result = "";
                        lastSegmentLength = 0;
                        lastSlash = index;
                        dots = 0;

                        continue;
                    }
                }

                if (allowAboveRoot) {
                    result += result.length > 0 ? "/.." : "..";
                    lastSegmentLength = 2;
                }
            } else {
                if (result.length > 0) {
                    result += `/${path.slice(lastSlash + 1, index)}`;
                } else {
                    result = path.slice(lastSlash + 1, index);
                }

                lastSegmentLength = index - lastSlash - 1;
            }

            lastSlash = index;
            dots = 0;
        } else if (char === "." && dots !== -1) {
            // eslint-disable-next-line no-plusplus
            ++dots;
        } else {
            dots = -1;
        }
    }

    return result;
};

/**
 * Determines if a path is an absolute path.
 * @param path The path to check.
 * @returns `true` if the path is absolute, otherwise `false`.
 */
export const isAbsolute: typeof path.isAbsolute = (path: string): boolean => IS_ABSOLUTE_RE.test(path);

/**
 * Normalises the given path, resolving '.' and '.' segments.
 * @param path The path to normalise.
 * @returns the normalised path.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
export const normalize: typeof path.normalize = function (path: string) {
    if (path.length === 0) {
        return ".";
    }

    // Normalize windows argument
    // eslint-disable-next-line no-param-reassign
    path = normalizeWindowsPath(path);

    const isUNCPath = UNC_REGEX.exec(path);
    const isPathAbsolute = isAbsolute(path);
    const trailingSeparator = path.at(-1) === "/";
    const unc = splitUncRoot(path);

    // As in resolve(), ".." cannot climb above a UNC path's "//server/share" root.
    if (unc !== undefined) {
        return [unc.root, normalizeString(unc.rest, false)].filter(Boolean).join("/") + (trailingSeparator ? "/" : "");
    }

    // Normalize the path
    // eslint-disable-next-line no-param-reassign
    path = normalizeString(path, !isPathAbsolute);

    if (path.length === 0) {
        if (isPathAbsolute) {
            return "/";
        }

        return trailingSeparator ? "./" : ".";
    }

    if (trailingSeparator) {
        // eslint-disable-next-line no-param-reassign
        path += "/";
    }

    if (DRIVE_LETTER_RE.test(path)) {
        // eslint-disable-next-line no-param-reassign
        path += "/";
    }

    if (isUNCPath) {
        if (!isPathAbsolute) {
            return `//./${path}`;
        }

        return `//${path}`;
    }

    return isPathAbsolute && !isAbsolute(path) ? `/${path}` : path;
};

/**
 * Joins all given path segments using the POSIX separator, then normalises the resulting path.
 * @param arguments_ The path segments to join.
 * @returns the joined and normalised path.
 */

export const join: typeof path.join = (...segments): string => {
    let path = "";

    for (const seg of segments) {
        if (!seg) {
            continue;
        }

        if (path.length > 0) {
            const pathTrailing = path.at(-1) === "/";

            const segLeading = seg[0] === "/";
            const both = pathTrailing && segLeading;

            if (both) {
                path += seg.slice(1);
            } else {
                path += pathTrailing || segLeading ? seg : `/${seg}`;
            }
        } else {
            path += seg;
        }
    }

    return normalize(path);
};

/**
 * Resolves a sequence of paths to an absolute path.
 * The resulting path is normalised and trailing slashes are removed unless the path is a root directory.
 * @param arguments_ The sequence of paths to resolve.
 * @returns the resolved absolute path.
 */
export const resolve: typeof path.resolve = function (...arguments_) {
    // Normalize windows arguments
    // eslint-disable-next-line no-param-reassign
    arguments_ = arguments_.map((argument) => normalizeWindowsPath(argument));

    let resolvedPath = "";
    let resolvedAbsolute = false;
    let resolvedUNC: ReturnType<typeof splitUncRoot>;
    let absolutePathLength = 0;

    // eslint-disable-next-line no-plusplus
    for (let index = arguments_.length - 1; index >= -1 && !resolvedAbsolute; index--) {
        const path = index >= 0 ? arguments_[index] : cwd();

        // Skip empty entries
        if (!path || path.length === 0) {
            continue;
        }

        resolvedPath = `${path}/${resolvedPath}`;
        resolvedAbsolute = isAbsolute(path);
        resolvedUNC = resolvedAbsolute ? splitUncRoot(path) : undefined;
        absolutePathLength = path.length;
    }

    // At this point the path should be resolved to a full absolute path, but
    // handle relative paths to be safe (might happen when process.cwd() fails)

    // A UNC path keeps its "//server/share" root (like node:path win32), so
    // resolve("//server/share/dist") does not turn into a local "/server/...",
    // and ".." cannot climb above the share onto a different one.
    if (resolvedUNC !== undefined) {
        const tail = normalizeString(resolvedUNC.rest + resolvedPath.slice(absolutePathLength), false);

        return tail.length > 0 ? `${resolvedUNC.root}/${tail}` : resolvedUNC.root;
    }

    // Normalize the path
    resolvedPath = normalizeString(resolvedPath, !resolvedAbsolute);

    // A path that collapses to a bare Windows drive is the drive root, e.g.
    // resolve("C:/temp/..") === "C:/" (mirrors normalize()), not "/C:".
    if (DRIVE_LETTER_RE.test(resolvedPath)) {
        return `${resolvedPath}/`;
    }

    if (resolvedAbsolute && !isAbsolute(resolvedPath)) {
        return `/${resolvedPath}`;
    }

    return resolvedPath.length > 0 ? resolvedPath : ".";
};

/**
 * Converts a non-namespaced path into a namespaced path. On POSIX systems this is a noop.
 * @param p The path to convert.
 */
export const toNamespacedPath: typeof path.toNamespacedPath = function (p) {
    return normalizeWindowsPath(p);
};

/**
 * Returns the extension of the path, from the last occurrence of the '.' (period) character to the end of the string in the last part of the path.
 * If there is no '.' in the last part of the path, or if there are no '.' characters other than the first character of the basename of the path, an empty string is returned.
 * @param p The path to evaluate.
 * @returns the extension of the path.
 */
export const extname: typeof path.extname = function (p) {
    const match = EXTNAME_RE.exec(normalizeWindowsPath(p));

    return match?.[1] ?? "";
};

/**
 * Specifies the relative path from one path to another.
 * @param from The source path.
 * @param to The destination path.
 * @returns the relative path from the source to the target.
 */
export const relative: typeof path.relative = function (from: string, to: string): string {
    const resolvedFrom = resolve(from);
    let resolvedTo = resolve(to);
    const fromUncRoot = splitUncRoot(resolvedFrom)?.root;
    const toUncRoot = splitUncRoot(resolvedTo)?.root;

    // Like different drive letters, a path on another UNC share (or off UNC
    // entirely) has no relative route, so the absolute target is returned.
    // Server and share names are case-insensitive, as on Windows.
    if (fromUncRoot?.toLowerCase() !== toUncRoot?.toLowerCase()) {
        return resolvedTo;
    }

    if (fromUncRoot !== undefined && toUncRoot !== undefined) {
        resolvedTo = fromUncRoot + resolvedTo.slice(toUncRoot.length);
    }

    const splitFrom = resolvedFrom.replace(ROOT_FOLDER_RE, "$1").replace(DRIVE_ROOT_RE, "$1").split("/");
    const splitTo = resolvedTo.replace(ROOT_FOLDER_RE, "$1").replace(DRIVE_ROOT_RE, "$1").split("/");

    // Different windows drive letters
    if ((splitTo[0] as string)[1] === ":" && (splitFrom[0] as string)[1] === ":" && splitFrom[0] !== splitTo[0]) {
        return splitTo.join("/");
    }

    // Count the shared leading segments with a single index walk. Using an
    // index counter plus slice(common) keeps this linear (the previous
    // shift()-per-segment approach was O(n²) on the common-prefix length).
    const shorter = Math.min(splitFrom.length, splitTo.length);
    let common = 0;

    while (common < shorter && splitFrom[common] === splitTo[common]) {
        common += 1;
    }

    const upCount = splitFrom.length - common;
    const segments = Array.from<string>({ length: upCount }).fill("..");

    return [...segments, ...splitTo.slice(common)].join("/");
};

/**
 * Returns the directory name of a path, similar to the Unix dirname command.
 * Trailing directory separators are ignored.
 * @param path The path to evaluate.
 * @returns the directory portion of the path.
 */
export const dirname: typeof path.dirname = (path: string) => {
    const stripped = normalizeWindowsPath(path).replace(TRAILING_SLASH_RE, "");
    const unc = splitUncRoot(stripped);
    // The canonical UNC spelling, so the walk up reaches parse().root
    const normalized = unc === undefined ? stripped : unc.root + unc.rest;

    // "//server/share/" is the root of a UNC path, so it is its own parent.
    // Like "C:/", it keeps its trailing slash so it equals parse().root.
    if (UNC_SHARE_ROOT_RE.test(normalized)) {
        return `${normalized}/`;
    }

    const lastSlash = normalized.lastIndexOf("/");

    // No separator: the whole input is a single segment, so there is no
    // directory part.
    if (lastSlash === -1) {
        return isAbsolute(path) ? "/" : ".";
    }

    const parent = normalized.slice(0, lastSlash);

    // A bare drive letter parent (e.g. "C:" from "C:/temp") keeps its trailing
    // slash to mirror the previous split/join behaviour.
    if (DRIVE_LETTER_RE.test(parent) || UNC_SHARE_ROOT_RE.test(parent)) {
        return `${parent}/`;
    }

    return parent || (isAbsolute(path) ? "/" : ".");
};

/**
 * Returns a path string from an object.
 */
export const format: typeof path.format = function (pathObject: path.FormatInputPathObject) {
    const directory = pathObject.dir || pathObject.root; // eslint-disable-line @typescript-eslint/prefer-nullish-coalescing -- empty string must fall back, matching node:path format
    const base = pathObject.base || `${pathObject.name ?? ""}${pathObject.ext ?? ""}`; // eslint-disable-line @typescript-eslint/prefer-nullish-coalescing -- empty string must fall back, matching node:path format

    if (!directory) {
        return normalizeWindowsPath(base);
    }

    return normalizeWindowsPath(directory === pathObject.root ? directory + base : `${directory}/${base}`);
};

/**
 * Returns the last part of a path, similar to the Unix basename command.
 * Trailing directory separators are considered part of the path.
 * @param path The path to evaluate.
 * @param extension An optional file extension to remove from the result.
 * @returns the last part of the path.
 */
export const basename: typeof path.basename = (path: string, extension?: string): string => {
    const normalized = normalizeWindowsPath(path);
    // Index scan instead of split("/").pop() avoids allocating a segment array
    // per call; slice from the last separator yields the trailing segment.
    const lastSegment = normalized.slice(normalized.lastIndexOf("/") + 1);

    if (extension && lastSegment.endsWith(extension)) {
        // Node returns "" only when the extension matches the *entire* original
        // path argument (e.g. basename("test.html", "test.html") === "").
        if (extension === normalized) {
            return "";
        }

        const stripped = lastSegment.slice(0, -extension.length);

        // When the extension would consume the whole basename (e.g.
        // basename("a/test.html", "test.html")), Node leaves the basename
        // untouched rather than returning "".
        if (stripped.length > 0) {
            return stripped;
        }
    }

    return lastSegment;
};

/**
 * Returns an object from a path string - the opposite of format().
 * @param p The path string to parse.
 * @returns an object representing the path.
 */
export const parse: typeof path.parse = function (p: string): path.ParsedPath {
    // The root of the path such as '/' or 'c:\'
    const unc = splitUncRoot(normalizeWindowsPath(p));
    // A UNC path is read in its canonical spelling, so "//server//share/a" keeps the share in dir
    const path = unc === undefined ? p : unc.root + unc.rest;
    const root = unc === undefined ? PATH_ROOT_RE.exec(p)?.[0]?.replaceAll("\\", "/") ?? "" : `${unc.root}/`;
    // A bare share root has no file part, as in node's win32 parse().
    const base = unc?.rest.replace(TRAILING_SLASH_RE, "") === "" ? "" : basename(path);
    const extension = extname(base);

    return {
        base,
        dir: dirname(path),
        ext: extension,
        name: base.slice(0, base.length - extension.length),
        root,
    };
};

/**
 * The `path.matchesGlob()` method determines if `path` matches the `pattern`.
 * @param path The path to glob-match against.
 * @param pattern The glob to check the path against.
 * @returns `true` if the path matches the pattern, otherwise `false`.
 */
export const matchesGlob: typeof path.matchesGlob = (path: string, pattern: string[] | string): boolean =>
    // https://github.com/nodejs/node/blob/main/lib/internal/fs/glob.js#L660
    zeptomatch(pattern, normalize(path));
