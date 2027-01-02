import { rmSync, writeFileSync } from "node:fs";
import { readFile, rm, utimes, writeFile } from "node:fs/promises";

import { temporaryDirectory } from "tempy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LocalMetaStorage from "../../../src/storage/local/local-meta-storage";
import { File } from "../../../src/storage/utils/file";

/** Run before the meta storage opens a lock, removes one or renames a metafile, to interleave another process. */
const hooks = vi.hoisted(() => {
    return {
        beforeOpen: undefined as ((path: string, flags: string) => void) | undefined,
        beforeRemove: undefined as ((path: string) => Promise<void>) | undefined,
    };
});

vi.mock(import("node:fs/promises"), async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        open: async (...arguments_: Parameters<typeof actual.open>) => {
            hooks.beforeOpen?.(String(arguments_[0]), String(arguments_[1]));

            return actual.open(...arguments_);
        },
        rename: async (...arguments_: Parameters<typeof actual.rename>) => {
            await hooks.beforeRemove?.(String(arguments_[0]));

            return actual.rename(...arguments_);
        },
        unlink: async (...arguments_: Parameters<typeof actual.unlink>) => {
            await hooks.beforeRemove?.(String(arguments_[0]));

            return actual.unlink(...arguments_);
        },
    };
});

describe("localMetaStorage file lock", () => {
    let directory: string;

    beforeEach(() => {
        directory = temporaryDirectory();
    });

    afterEach(async () => {
        hooks.beforeOpen = undefined;
        hooks.beforeRemove = undefined;
        await rm(directory, { force: true, maxRetries: 20, recursive: true, retryDelay: 50 });
    });

    const createFile = (): File => new File({ contentType: "text/plain", id: "upload", metadata: {}, originalName: "a.txt", size: 1 });

    it("should not release a lock another process took over while the save ran", async () => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory });
        const lockPath = `${meta.getMetaPath("upload")}.lock`;

        hooks.beforeRemove = async (path) => {
            // The metafile lands while the lock is held: another process takes the lock over now.
            if (path.endsWith(".tmp")) {
                hooks.beforeRemove = undefined;
                await writeFile(lockPath, "other-owner");
            }
        };

        await meta.save("upload", createFile());

        await expect(readFile(lockPath, "utf8")).resolves.toBe("other-owner");
    });

    it.each(["EPERM", "EBUSY"])("should wait while Windows still deletes the lock of another save (%s)", async (code) => {
        expect.assertions(2);

        const meta = new LocalMetaStorage({ directory });
        const refuse = (): never => {
            throw Object.assign(new Error(`${code}: operation not permitted`), { code });
        };
        const opened: string[] = [];

        await writeFile(`${meta.getMetaPath("upload")}.lock`, "other-owner");

        hooks.beforeOpen = (path, flags) => {
            opened.push(flags);

            // Refused at first, then found, refused while it is looked at, and gone in the end.
            if (opened.length <= 2 || opened.length === 4) {
                refuse();
            }

            if (opened.length === 5) {
                rmSync(path);
            }
        };

        await expect(meta.save("upload", createFile())).resolves.toBeDefined();
        expect(opened).toStrictEqual(["wx", "wx", "wx", "r", "wx"]);
    });

    it("should keep waiting when the lock is released and taken many times", async () => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory });
        const lockPath = `${meta.getMetaPath("upload")}.lock`;
        let round = 0;

        hooks.beforeOpen = (_path, flags) => {
            if (flags !== "wx") {
                return;
            }

            round += 1;

            // More refusals than one wait allows, but another save has the lock after each of them.
            if (round % 2 === 1 && round < 60) {
                writeFileSync(lockPath, "other-owner");

                throw Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM" });
            }

            if (round >= 60) {
                rmSync(lockPath, { force: true });
            }
        };

        await expect(meta.save("upload", createFile())).resolves.toBeDefined();
    });

    it("should report a directory it must not write to", async () => {
        expect.assertions(1);

        const meta = new LocalMetaStorage({ directory });

        hooks.beforeOpen = () => {
            throw Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM" });
        };

        await expect(meta.save("upload", createFile())).rejects.toHaveProperty("code", "EPERM");
    });

    it("should leave the live lock of a waiter that took a stale lock over first", async () => {
        expect.assertions(2);

        const meta = new LocalMetaStorage({ directory });
        const lockPath = `${meta.getMetaPath("upload")}.lock`;
        const past = new Date(Date.now() - 60_000);
        let replaced = false;
        let triedAgain = false;

        await meta.save("upload", createFile());
        await writeFile(lockPath, "stale");
        await utimes(lockPath, past, past);

        hooks.beforeRemove = async (path) => {
            // Between this waiter's staleness check and its removal, another waiter takes the stale lock over.
            if (path === lockPath && !replaced) {
                replaced = true;
                await writeFile(lockPath, "live");
            }
        };
        // This waiter is done with the stale lock when it tries to create its own again.
        hooks.beforeOpen = (path, flags) => {
            if (path === lockPath && flags === "wx" && replaced) {
                triedAgain = true;
            }
        };

        const saved = meta.save("upload", createFile());

        await vi.waitFor(
            () => {
                if (!triedAgain) {
                    throw new Error("not done with the stale lock yet");
                }
            },
            { timeout: 10_000 },
        );

        await expect(readFile(lockPath, "utf8")).resolves.toBe("live");

        // The other waiter finishes; this one acquires the lock then.
        hooks.beforeRemove = undefined;
        await rm(lockPath);

        await expect(saved).resolves.toBeDefined();
    });
});
