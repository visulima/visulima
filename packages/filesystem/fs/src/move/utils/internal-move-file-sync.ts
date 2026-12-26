import { copyFileSync, mkdirSync, renameSync, unlinkSync } from "node:fs";

import isAccessibleSync from "../../is-accessible-sync";
import { dirname, resolve } from "../../utils/path";
import type { InternalOptions } from "../types";
import validateSameDirectory from "./validate-same-directory";

const internalMoveFileSync = (sourcePath: string, destinationPath: string, { cwd, directoryMode, overwrite, validateDirectory }: InternalOptions): void => {
    if (cwd) {
        // eslint-disable-next-line no-param-reassign
        sourcePath = resolve(cwd, sourcePath);
        // eslint-disable-next-line no-param-reassign
        destinationPath = resolve(cwd, destinationPath);
    }

    if (validateDirectory) {
        validateSameDirectory(sourcePath, destinationPath);
    }

    if (!overwrite && isAccessibleSync(destinationPath)) {
        throw new Error(`The destination file exists: ${destinationPath}`);
    }

    mkdirSync(dirname(destinationPath), {
        mode: directoryMode,
        recursive: true,
    });

    try {
        renameSync(sourcePath, destinationPath);
    } catch (error: unknown) {
        if ((error as NodeJS.ErrnoException).code === "EXDEV") {
            copyFileSync(sourcePath, destinationPath);

            unlinkSync(sourcePath);
        } else {
            throw error;
        }
    }
};

export default internalMoveFileSync;
