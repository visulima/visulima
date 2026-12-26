import type { Stats } from "node:fs";

import type { WriteFileOptions } from "../../types";
import withoutGroupBits from "./without-group-bits";

type PermissionPlan = {
    /** The mode the temporary file is created with: nobody but its owner can read it before it is final. */
    createMode?: number;
    /** The mode the file ends with. */
    mode?: number;
    /** Whether `mode` comes from the replaced file: then it is best effort and follows the group. */
    modeInherited: boolean;
    /** The group of the replaced file. */
    oldGid?: number;
    /** The owner and group the file should get. */
    owner?: { gid: number; uid: number };
};

/** A mode that comes from the replaced file must not give its group rights to a group that is not its own. */
const finalMode = (plan: PermissionPlan, gid: number | undefined): number | undefined => {
    if (plan.modeInherited && plan.mode !== undefined && gid !== plan.oldGid && gid !== plan.owner?.gid) {
        return withoutGroupBits(plan.mode);
    }

    return plan.mode;
};

/**
 * Decides which permissions the new file gets. A backup restores owner and mode of the old file;
 * an explicit `mode` does not take over the owner; only a regular file hands down its permissions.
 */
const planPermissions = (options: WriteFileOptions, existing: Stats | undefined): PermissionPlan => {
    const old = existing?.isFile() ? existing : undefined;
    const restored = options.backup ? existing : undefined;
    const inherits = options.mode === undefined && !restored && old !== undefined;

    let owner = options.chown;

    if (!owner && restored) {
        owner = { gid: restored.gid, uid: restored.uid };
    } else if (!owner && inherits) {
        owner = { gid: old.gid, uid: old.uid };
    }

    /* eslint-disable no-bitwise */
    const mode = options.mode ?? (restored ? restored.mode & 0o7777 : old && old.mode & 0o777);

    return {
        createMode: mode === undefined ? undefined : mode & 0o700,
        mode,
        modeInherited: inherits,
        oldGid: old?.gid,
        owner,
    };
    /* eslint-enable no-bitwise */
};

export type { PermissionPlan };
export { finalMode };
export default planPermissions;
