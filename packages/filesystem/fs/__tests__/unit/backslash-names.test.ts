/* eslint-disable unicorn/prevent-abbreviations -- the names of the exported functions */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, join } from "node:path";

import { temporaryDirectory } from "tempy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    collect,
    copy,
    copySync,
    emptyDir,
    emptyDirSync,
    ensureFile,
    ensureFileSync,
    ensureLink,
    ensureLinkSync,
    ensureSymlink,
    ensureSymlinkSync,
    findUp,
    findUpSync,
    isAccessible,
    isAccessibleSync,
    move,
    moveSync,
    readFile,
    readFileSync as readFileSyncFs,
    sanitize,
    walk,
    walkSync,
    writeFile,
    writeFileSync as writeFileSyncFs,
} from "../../src";
import { toPath } from "../../src/utils";

// A backslash is an ordinary character in a POSIX file name; only Windows separates directories with it.
describe.skipIf(process.platform === "win32")("file names that contain backslashes", () => {
    const name = String.raw`..\..\victim`;

    let root: string;
    let directory: string;

    beforeEach(() => {
        root = temporaryDirectory();
        directory = join(root, "app", "tmp");

        mkdirSync(directory, { recursive: true });
    });

    afterEach(async () => {
        await rm(root, { recursive: true });
    });

    it.each([
        ["emptyDir", emptyDir],
        ["emptyDirSync", emptyDirSync],
    ])("%s should remove only what is in the directory", async (_, empty) => {
        expect.assertions(2);

        mkdirSync(join(root, "victim"));
        writeFileSync(join(root, "victim", "data.db"), "data");
        writeFileSync(join(directory, name), "");

        await empty(directory);

        expect(readdirSync(directory)).toStrictEqual([]);
        expect(existsSync(join(root, "victim", "data.db"))).toBe(true);
    });

    it("should be walked as entries of their directory", async () => {
        expect.assertions(2);

        writeFileSync(join(root, "victim"), "");
        writeFileSync(join(directory, name), "");

        const entries: string[] = [];

        for await (const entry of walk(directory, { includeDirs: false })) {
            entries.push(entry.path);
        }

        expect(entries).toStrictEqual([join(directory, name)]);
        expect(Array.from(walkSync(directory, { includeDirs: false }), (entry) => entry.path)).toStrictEqual(entries);
    });

    it("should be matched by the patterns for their own directory", async () => {
        expect.assertions(1);

        const literal = String.raw`public\x.js`;

        writeFileSync(join(directory, literal), "");

        const find = async (match: string) => collect(directory, { includeDirs: false, match: [match] });

        await expect(Promise.all([find(`${directory}/*`), find(`${directory}/public/*`)])).resolves.toStrictEqual([[join(directory, literal)], []]);
    });

    it("should be found by their own name only", async () => {
        expect.assertions(4);

        writeFileSync(join(root, "victim"), "");

        await expect(findUp(name, { cwd: directory, stopAt: directory })).resolves.toBeUndefined();
        expect(findUpSync(name, { cwd: directory, stopAt: directory })).toBeUndefined();

        writeFileSync(join(directory, name), "");

        await expect(findUp(name, { cwd: directory, stopAt: directory })).resolves.toBe(join(directory, name));
        expect(findUpSync(name, { cwd: directory, stopAt: directory })).toBe(join(directory, name));
    });

    it("should be left alone by the exported toPath", () => {
        expect.assertions(1);

        expect(toPath(join(directory, name))).toBe(join(directory, name));
    });

    it("should descend into directories", async () => {
        expect.assertions(1);

        mkdirSync(join(directory, name));
        writeFileSync(join(directory, name, "inner.js"), "");

        await expect(collect(directory, { includeDirs: false })).resolves.toStrictEqual([join(directory, name, "inner.js")]);
    });

    it("should be read, not resolved", async () => {
        expect.assertions(4);

        writeFileSync(join(root, "victim"), "secret");

        const path = join(directory, basename(name));

        await expect(readFile(path)).rejects.toThrow("ENOENT");
        expect(() => readFileSyncFs(path)).toThrow("ENOENT");
        await expect(isAccessible(path)).resolves.toBe(false);
        expect(isAccessibleSync(path)).toBe(false);
    });

    it.each([
        ["writeFile", async (path: string) => writeFile(path, "new")],
        ["writeFileSync", (path: string) => writeFileSyncFs(path, "new")],
        ["ensureFile", ensureFile],
        ["ensureFileSync", ensureFileSync],
        ["copy", async (path: string, source: string) => copy(source, path)],
        ["copySync", (path: string, source: string) => copySync(source, path)],
        ["ensureLink", async (path: string, source: string) => ensureLink(source, path)],
        ["ensureLinkSync", (path: string, source: string) => ensureLinkSync(source, path)],
        ["ensureSymlink", async (path: string, source: string) => ensureSymlink(source, path)],
        ["ensureSymlinkSync", (path: string, source: string) => ensureSymlinkSync(source, path)],
        ["move", async (path: string, source: string) => move(source, path)],
        ["moveSync", (path: string, source: string) => moveSync(source, path)],
    ])("should be created by %s in the given directory", async (_, create) => {
        expect.assertions(2);

        const source = join(root, "source");

        writeFileSync(source, "new");
        writeFileSync(join(root, "victim"), "old");

        await create(join(directory, name), source);

        expect(readdirSync(directory)).toStrictEqual([name]);
        expect(readFileSync(join(root, "victim"), "utf8")).toBe("old");
    });
});

describe("path helpers on Windows", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it("should still treat a backslash as a separator", async () => {
        expect.assertions(3);

        vi.resetModules();
        vi.stubGlobal("process", { ...process, cwd: () => "/", platform: "win32" });

        const { dirname, join: joinPath, toPath: toWindowsPath } = await import("../../src/utils/path");

        expect(toWindowsPath(String.raw`c:\app\tmp`)).toBe("C:/app/tmp");
        expect(joinPath("C:/app", String.raw`tmp\file`)).toBe("C:/app/tmp/file");
        expect(dirname(String.raw`C:\app\tmp`)).toBe("C:/app");
    });
});

describe("sanitize with backslashes", () => {
    it.each(["unix", "darwin", "win32", "fat32"] as const)("should leave no separator of any platform in a %s name", (filesystem) => {
        expect.assertions(2);

        const sanitized = sanitize(String.raw`a\..\..\..\b/c.txt`, { filesystem });

        expect(sanitized).not.toContain("\\");
        expect(sanitized).not.toContain("/");
    });
});
