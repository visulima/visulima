import type { Stats } from "node:fs";
import type { FileHandle } from "node:fs/promises";
import { mkdir, open, readFile, rename, stat as nodeStat, unlink } from "node:fs/promises";

import { F_OK } from "../constants";
import AlreadyExistsError from "../error/already-exists-error";
import isAccessible from "../is-accessible";
import type { WriteFileOptions } from "../types";
import assertValidFileContents from "../utils/assert-valid-file-contents";
import assertValidFileOrDirectoryPath from "../utils/assert-valid-file-or-directory-path";
import { dirname, toPath } from "../utils/path";
import type { PermissionPlan } from "./utils/permission-plan";
import planPermissions, { finalMode } from "./utils/permission-plan";
import temporaryPath from "./utils/temporary-path";
import toUint8Array from "./utils/to-uint-8-array";
import withoutGroupBits from "./utils/without-group-bits";

/** The file that is about to be replaced. Whatever stops us from seeing it, there is nothing to inherit. */
const statExisting = async (path: string): Promise<Stats | undefined> => {
    try {
        return await nodeStat(path);
    } catch {
        return undefined;
    }
};

const tryChown = async (handle: FileHandle, uid: number, gid: number): Promise<boolean> => {
    try {
        await handle.chown(uid, gid);

        return true;
    } catch {
        // On linux permissionless filesystems like exfat and fat32 the entire filesystem is normally owned by root,
        // and trying to chown it causes as permissions error, so a failure is not an error here.
        return false;
    }
};

/**
 * Sets owner, group and mode through the descriptor: a path could have been swapped for a link by then.
 * The mode comes in two steps because after the owner has changed the process may no longer set it.
 */
const applyPermissions = async (handle: FileHandle, plan: PermissionPlan): Promise<void> => {
    const setMode = async (mode: number): Promise<void> => {
        try {
            await handle.chmod(mode);
        } catch (error: unknown) {
            // A mode inherited from an existing file is best effort: some file systems have no modes.
            if (!plan.modeInherited) {
                throw error;
            }
        }
    };
    const { mode, owner } = plan;

    if (owner) {
        const created = await handle.stat();

        if (created.uid !== owner.uid || created.gid !== owner.gid) {
            if (mode !== undefined) {
                await setMode(withoutGroupBits(mode));
            }

            // Without the rights to change the owner, a member of the group can still set the group.
            const changed = await tryChown(handle, owner.uid, owner.gid);

            if (!changed && created.gid !== owner.gid) {
                await tryChown(handle, created.uid, owner.gid);
            }
        }
    }

    if (mode !== undefined) {
        // The group the file really has decides, not the one that was asked for.
        const final = owner ? await handle.stat() : undefined;

        await setMode(finalMode(plan, final?.gid) as number);
    }
};

/**
 * Asynchronously writes data to a file, replacing the file if it already exists.
 * This function includes safeguards like writing to a temporary file first and then renaming, and handling permissions.
 * @param path The path to the file to write. Can be a file URL or a string path.
 * @param content The data to write. Can be a string, Buffer, ArrayBuffer, or ArrayBufferView.
 * @param options Optional configuration for writing the file. See {@link WriteFileOptions}.
 * @returns A promise that resolves when the file has been written.
 * @example
 * ```javascript
 * import { writeFile } from "@visulima/fs";
 * import { join } from "node:path";
 *
 * const writeMyFile = async () => {
 *   try {
 *     await writeFile(join("/tmp", "my-new-file.txt"), "Hello World!");
 *     console.log("File written successfully.");
 *
 *     await writeFile(join("/tmp", "another-file.txt"), "Some other content", { encoding: 'utf16le', mode: 0o600 });
 *     console.log("Another file written with specific options.");
 *   } catch (error) {
 *     console.error("Failed to write file:", error);
 *   }
 * };
 *
 * writeMyFile();
 * ```
 */

const writeFile = async (path: URL | string, content: ArrayBuffer | ArrayBufferView | string, options?: WriteFileOptions): Promise<void> => {
    // eslint-disable-next-line no-param-reassign
    options = {
        backup: false,
        encoding: "utf8",
        flag: "w",
        overwrite: true,
        recursive: true,
        ...options,
    };

    assertValidFileOrDirectoryPath(path);
    assertValidFileContents(content);

    // eslint-disable-next-line no-param-reassign
    path = toPath(path);

    const pathExists = await isAccessible(path, F_OK);

    const flag = options.flag ?? "w";
    const append = flag.includes("a");
    const exclusive = flag.includes("x");

    if (pathExists && (!options.overwrite || exclusive)) {
        throw new AlreadyExistsError(`file already exists, open '${path}'`);
    }

    // Use an unpredictable temp path so concurrent writers don't collide and a
    // pre-created symlink at a predictable path can't be written through.
    const temporary = temporaryPath(path);

    try {
        if (!pathExists && options.recursive) {
            // `mkdir` with `recursive: true` is idempotent — no error if the
            // directory already exists — so a pre-flight access check is redundant.
            await mkdir(dirname(path), { recursive: true });
        }

        // The rename puts a new file in place of the old one, so its permissions have to be carried over.
        // `stat` follows symlinks: they are those of the file the caller sees.
        const existing = await statExisting(path);
        const plan = planPermissions(options, existing);

        let data: Buffer | Uint8Array = typeof content === "string" ? Buffer.from(content, options.encoding ?? "utf8") : toUint8Array(content);

        // Honour append flags by prepending the existing bytes so the temp-file
        // rename still yields the concatenated result atomically.
        if (append && pathExists) {
            data = Buffer.concat([await readFile(path), data]);
        }

        // `wx` (O_CREAT | O_EXCL) refuses to follow or open an existing path,
        // so the temp file is always freshly created by this process. Until it has its
        // owner and group, only this process may read a file whose mode is not the default.
        const handle = await open(temporary, "wx", plan.createMode);

        try {
            await handle.writeFile(data);
            await applyPermissions(handle, plan);
        } finally {
            // Windows cannot rename a file that is still open.
            await handle.close();
        }

        if (existing && options.backup) {
            await rename(path, `${path}.bak`);
        }

        await rename(temporary, path);
    } catch (error: unknown) {
        throw new Error(`Failed to write file at: ${path} - ${(error as Error).message}`, { cause: error });
    } finally {
        if (await isAccessible(temporary)) {
            await unlink(temporary);
        }
    }
};

export default writeFile;
