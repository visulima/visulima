import nodePath from "node:path";
import { fileURLToPath } from "node:url";

import type { Path } from "@visulima/path";
import portablePath from "@visulima/path";
import { toPath as portableToPath } from "@visulima/path/utils";

/**
 * The path functions for paths that are handed to the file system.
 *
 * `@visulima/path` reads a backslash as a separator on every platform. On POSIX it is an ordinary
 * character of a file name, so there a file named `..\..\etc` in a directory would turn into a path
 * outside of it. Only Windows paths go through `@visulima/path`.
 *
 * The check matches the one `node:path` makes. Cygwin and MSYS run a Windows build of Node.js.
 */
const isWindows = process.platform === "win32";

const path: Path = isWindows ? portablePath : nodePath;

// Annotated one by one, because the declaration build needs explicit types on exports.
/* eslint-disable prefer-destructuring */
export const basename: Path["basename"] = path.basename;
export const dirname: Path["dirname"] = path.dirname;
export const isAbsolute: Path["isAbsolute"] = path.isAbsolute;
export const join: Path["join"] = path.join;
export const normalize: Path["normalize"] = path.normalize;
export const parse: Path["parse"] = path.parse;
export const resolve: Path["resolve"] = path.resolve;
export const toNamespacedPath: Path["toNamespacedPath"] = path.toNamespacedPath;
/* eslint-enable prefer-destructuring */

/**
 * Converts a file URL or path to a path string, with forward slashes on Windows.
 */
export const toPath = (urlOrPath: URL | string): string => {
    if (isWindows) {
        return portableToPath(urlOrPath);
    }

    return urlOrPath instanceof URL ? fileURLToPath(urlOrPath) : urlOrPath;
};
