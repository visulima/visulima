/* eslint-disable no-bitwise */
import { chmodSync, chownSync, lstatSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync as nodeWriteFileSync } from "node:fs";
import { rm } from "node:fs/promises";

import { join } from "@visulima/path";
import { temporaryDirectory } from "tempy";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import writeFile from "../../../src/write/write-file";
import writeFileSync from "../../../src/write/write-file-sync";

// Records the mode of every file at the moment it is renamed over its target.
const renamed = vi.hoisted(() => [] as { content: string; mode: number }[]);
// Every `fchmod` and `fchown` on a temporary file, with the mode the file had just before.
const calls = vi.hoisted(() => [] as { args: number[]; before: number; op: "chmod" | "chown" }[]);
// A file that looks as if it belonged to another user and group.
const foreign = vi.hoisted(() => {
    return { path: "" };
});
// Which calls of `chown` fail: those that change the owner, or all.
const chownFails = vi.hoisted(() => {
    return { value: "never" };
});
// A link to put in the place of the temporary file right after it was created.
const swap = vi.hoisted(() => {
    return { fired: false, target: "" };
});
const isRefused = (uid: number, gid: number, currentUid: number): boolean =>
    gid === 54_321 || chownFails.value === "always" || (chownFails.value === "owner" && uid !== currentUid);

vi.mock(import("node:fs/promises"), async (importOriginal) => {
    const actual = await importOriginal();
    const fs = await import("node:fs");

    return {
        ...actual,
        open: async (path: string, flags: string, mode?: number) => {
            const handle = await actual.open(path, flags, mode);

            if (!path.endsWith(".tmp")) {
                return handle;
            }

            if (swap.target) {
                fs.rmSync(path);
                fs.symlinkSync(swap.target, path);
                swap.fired = true;
            }

            return new Proxy(handle, {
                get: (target, property) => {
                    if (property === "chmod") {
                        return async (mode_: number) => {
                            const { mode: before } = await target.stat();

                            calls.push({ args: [mode_], before: before & 0o777, op: "chmod" });

                            return target.chmod(mode_);
                        };
                    }

                    if (property === "chown") {
                        return async (uid: number, gid: number) => {
                            const { mode: before, uid: currentUid } = await target.stat();

                            calls.push({ args: [uid, gid], before: before & 0o777, op: "chown" });

                            if (isRefused(uid, gid, currentUid)) {
                                throw new Error("EPERM");
                            }

                            return target.chown(uid, gid);
                        };
                    }

                    const value: unknown = Reflect.get(target, property);

                    return typeof value === "function" ? (value as (...arguments_: unknown[]) => unknown).bind(target) : value;
                },
            });
        },
        rename: async (from: string, to: string) => {
            if (from.endsWith(".tmp")) {
                renamed.push({ content: fs.readFileSync(from, "utf8"), mode: fs.statSync(from).mode & 0o777 });
            }

            return actual.rename(from, to);
        },
        stat: async (path: string) => {
            const stats = await actual.stat(path);

            return path === foreign.path ? Object.assign(stats, { gid: 54_321, uid: 12_345 }) : stats;
        },
    };
});

vi.mock(import("node:fs"), async (importOriginal) => {
    const actual = await importOriginal();

    return {
        ...actual,
        fchmodSync: (descriptor: number, mode: number) => {
            calls.push({ args: [mode], before: actual.fstatSync(descriptor).mode & 0o777, op: "chmod" });

            actual.fchmodSync(descriptor, mode);
        },
        fchownSync: (descriptor: number, uid: number, gid: number) => {
            const { mode, uid: currentUid } = actual.fstatSync(descriptor);

            calls.push({ args: [uid, gid], before: mode & 0o777, op: "chown" });

            if (isRefused(uid, gid, currentUid)) {
                throw new Error("EPERM");
            }

            actual.fchownSync(descriptor, uid, gid);
        },
        openSync: (path: string, flags: string, mode?: number) => {
            const descriptor = actual.openSync(path, flags, mode);

            if (path.endsWith(".tmp") && swap.target) {
                actual.rmSync(path);
                actual.symlinkSync(swap.target, path);
                swap.fired = true;
            }

            return descriptor;
        },
        renameSync: (from: string, to: string) => {
            if (from.endsWith(".tmp")) {
                renamed.push({ content: actual.readFileSync(from, "utf8"), mode: actual.statSync(from).mode & 0o777 });
            }

            actual.renameSync(from, to);
        },
        statSync: (path: string, options?: { throwIfNoEntry: false }) => {
            const stats = actual.statSync(path, options);

            return path === foreign.path && stats ? Object.assign(stats, { gid: 54_321, uid: 12_345 }) : stats;
        },
    };
});

const chownArgs = () => calls.filter(({ op }) => op === "chown").map(({ args }) => args);

const modeOf = (path: string) => statSync(path).mode & 0o777;

describe.skipIf(process.platform === "win32").each(["writeFile", "writeFileSync"])("%s keeps permissions", (name) => {
    let directory: string;

    const write = async (path: string, content: string, options?: { backup?: boolean; chown?: { gid: number; uid: number }; mode?: number }) => {
        if (name === "writeFile") {
            await writeFile(path, content, options);
        } else {
            writeFileSync(path, content, options);
        }
    };

    beforeEach(() => {
        calls.length = 0;
        chownFails.value = "never";
        foreign.path = "";
        swap.fired = false;
        swap.target = "";
        directory = temporaryDirectory();
        renamed.length = 0;
    });

    afterEach(async () => {
        await rm(directory, { force: true, recursive: true });
    });

    it("should keep the mode of an existing private file", async () => {
        expect.hasAssertions();

        const path = join(directory, "credentials.json");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o600);

        await write(path, "new");

        expect(readFileSync(path, "utf8")).toBe("new");
        expect(modeOf(path)).toBe(0o600);
    });

    it("should keep the execute bit of an existing script", async () => {
        expect.hasAssertions();

        const path = join(directory, "run.sh");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o755);

        await write(path, "new");

        expect(modeOf(path)).toBe(0o755);
    });

    it("should not copy setuid, setgid or sticky bits from an existing file", async () => {
        expect.hasAssertions();

        const path = join(directory, "special");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o4755);

        await write(path, "new");

        expect(statSync(path).mode & 0o7000).toBe(0);
    });

    it("should let an explicit mode win over the mode of an existing file", async () => {
        expect.hasAssertions();

        const path = join(directory, "explicit");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o644);

        await write(path, "new", { mode: 0o640 });

        expect(modeOf(path)).toBe(0o640);
    });

    it("should take the mode from the file a symlink points to", async () => {
        expect.hasAssertions();

        const target = join(directory, "target");
        const link = join(directory, "link");

        nodeWriteFileSync(target, "old");
        chmodSync(target, 0o600);
        symlinkSync(target, link);

        await write(link, "new");

        expect(modeOf(link)).toBe(0o600);
        // The new file takes the place of the link.
        expect(lstatSync(link).isSymbolicLink()).toBe(false);
        expect(readFileSync(target, "utf8")).toBe("old");
    });

    it("should never expose content in a temporary file more permissive than the final file", async () => {
        expect.hasAssertions();

        const path = join(directory, "secret");

        await write(path, "s3cret", { mode: 0o600 });

        expect(renamed).toHaveLength(1);
        expect(renamed[0]).toStrictEqual({ content: "s3cret", mode: 0o600 });
        expect(calls.every(({ before }) => (before & ~0o600) === 0)).toBe(true);
        expect(modeOf(path)).toBe(0o600);
    });

    it("should not take the mode of a device behind a link", async () => {
        expect.hasAssertions();

        const path = join(directory, "history");
        const fresh = join(directory, "fresh");

        symlinkSync("/dev/null", path);

        await write(path, "new");
        await write(fresh, "new");

        expect(modeOf(path)).toBe(modeOf(fresh));
    });

    it("should first try to restore the owner", async () => {
        expect.hasAssertions();

        const path = join(directory, "foreign");

        nodeWriteFileSync(path, "old");
        foreign.path = path;
        chownFails.value = "owner";

        await write(path, "new");

        expect(chownArgs()).toStrictEqual([
            [12_345, 54_321],
            [process.getuid?.(), 54_321],
        ]);
    });

    // A second group of the user who runs the tests, which a file in a new directory does not get.
    const defaultGroup = process.getegid?.();
    const otherGroup = process.getgroups?.().find((group) => group !== defaultGroup && group !== 0);

    describe.skipIf(otherGroup === undefined || process.getuid?.() === 0)("with a file of another group", () => {
        const createFile = (): string => {
            const path = join(directory, "shared");

            nodeWriteFileSync(path, "old");
            chownSync(path, process.getuid?.() as number, otherGroup as number);
            chmodSync(path, 0o660);

            return path;
        };

        it.each(["never", "owner"] as const)("should keep the group and its rights (chown fails: %s)", async (fails) => {
            expect.hasAssertions();

            const path = createFile();

            chownFails.value = fails;

            await write(path, "new");

            expect(statSync(path).gid).toBe(otherGroup);
            expect(modeOf(path)).toBe(0o660);
        });

        it("should not give the rights of the group to another one", async () => {
            expect.hasAssertions();

            const path = createFile();

            // On BSD and macOS a new file gets the group of its directory.
            chownSync(directory, process.getuid?.() as number, defaultGroup as number);

            chownFails.value = "always";

            await write(path, "new");

            expect(statSync(path).gid).not.toBe(otherGroup);
            expect(modeOf(path)).toBe(0o600);
        });

        it("should not show the content to another group before the group is set", async () => {
            expect.hasAssertions();

            const path = createFile();

            await write(path, "new");

            expect(calls.filter(({ op }) => op === "chown")).toStrictEqual([{ args: [process.getuid?.(), otherGroup], before: 0o600, op: "chown" }]);
        });

        it("should not give the rights of the group to another one when an explicit owner is refused", async () => {
            expect.hasAssertions();

            const path = createFile();

            chownSync(directory, process.getuid?.() as number, defaultGroup as number);
            chownFails.value = "always";

            await write(path, "new", { chown: { gid: otherGroup as number, uid: 0 } });

            expect(modeOf(path)).toBe(0o600);
        });

        it("should let an explicit mode and owner win", async () => {
            expect.hasAssertions();

            const path = createFile();

            await write(path, "new", { chown: { gid: defaultGroup as number, uid: process.getuid?.() as number }, mode: 0o640 });

            expect(statSync(path).gid).toBe(defaultGroup);
            expect(modeOf(path)).toBe(0o640);
        });
    });

    it("should set a mode that is safe for any group, then the owner, then the final mode", async () => {
        expect.hasAssertions();

        const path = join(directory, "ordered");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o754);
        foreign.path = path;
        chownFails.value = "always";

        await write(path, "new");

        expect(calls.map(({ op }) => op)).toStrictEqual(["chmod", "chown", "chown", "chmod"]);
        // The group is not the old one, so it gets what everybody else gets.
        expect(calls[0]?.args).toStrictEqual([0o744]);
        expect(modeOf(path)).toBe(0o744);

        for (const { before } of calls) {
            expect((before & 0o077) & ~(modeOf(path) & 0o077)).toBe(0);
        }
    });

    it("should not take the owner of the old file when a mode is given", async () => {
        expect.hasAssertions();

        const path = join(directory, "explicit-mode");

        nodeWriteFileSync(path, "old");
        foreign.path = path;

        await write(path, "new", { mode: 0o600 });

        expect(chownArgs()).toStrictEqual([]);
        expect(modeOf(path)).toBe(0o600);
    });

    it("should try the group alone when an explicit owner is refused, and keep the mode", async () => {
        expect.hasAssertions();

        const path = join(directory, "explicit-owner");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o640);
        foreign.path = path;
        chownFails.value = "owner";

        await write(path, "new", { chown: { gid: 54_321, uid: 12_345 } });

        expect(chownArgs()).toStrictEqual([
            [12_345, 54_321],
            [process.getuid?.(), 54_321],
        ]);
        // The mode is inherited here; the group was not obtained, so it gets the rights of others.
        expect(modeOf(path)).toBe(0o600);
    });

    it("should restore owner and mode of the old file with a backup", async () => {
        expect.hasAssertions();

        const path = join(directory, "backed-up");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o640);
        foreign.path = path;
        chownFails.value = "always";

        await write(path, "new", { backup: true });

        expect(chownArgs()[0]).toStrictEqual([12_345, 54_321]);
        expect(modeOf(path)).toBe(0o640);
        expect(readFileSync(`${path}.bak`, "utf8")).toBe("old");
    });

    it("should not touch the target of a link that replaced the temporary file", async () => {
        expect.hasAssertions();

        const target = join(directory, "victim");
        const path = join(directory, "swapped");

        nodeWriteFileSync(target, "victim");
        chmodSync(target, 0o644);
        swap.target = target;

        await write(path, "new", { mode: 0o600 });

        expect(swap.fired).toBe(true);
        expect(modeOf(target)).toBe(0o644);
        expect(readFileSync(target, "utf8")).toBe("victim");
    });

    it("should write when the old file cannot be examined", async () => {
        expect.hasAssertions();

        const path = join(directory, "loop");

        symlinkSync(path, path);

        await write(path, "new");

        expect(lstatSync(path).isSymbolicLink()).toBe(false);
        expect(readFileSync(path, "utf8")).toBe("new");
    });

    it("should set the exact mode of an existing file before the rename", async () => {
        expect.hasAssertions();

        const path = join(directory, "existing-secret");

        nodeWriteFileSync(path, "old");
        chmodSync(path, 0o600);

        await write(path, "new");

        expect(renamed[0]?.mode).toBe(0o600);
    });

    it("should still create new files with the umask default", async () => {
        expect.hasAssertions();

        const reference = join(directory, "reference");
        const path = join(directory, "created");

        nodeWriteFileSync(reference, "x");
        await write(path, "x");

        expect(modeOf(path)).toBe(modeOf(reference));
    });
});

describe("writeFile and a file that disappears", () => {
    it("should write the new file", async () => {
        expect.assertions(1);

        const path = join(temporaryDirectory(), "gone");

        nodeWriteFileSync(path, "old");

        const writing = writeFile(path, "new");

        rmSync(path);

        await writing;

        expect(readFileSync(path, "utf8")).toBe("new");
    });
});
