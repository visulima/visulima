/**
 * A modified version of `resolveExtendsPath` from `https://github.com/privatenumber/get-tsconfig/blob/develop/src/parse-tsconfig/resolve-extends-path.ts`
 *
 * MIT License
 * Copyright (c) Hiroki Osame &lt;hiroki.osame@gmail.com>
 */
import { statSync } from "node:fs";

import { findUpSync, isAccessibleSync } from "@visulima/fs";
import { isAbsolute, join, resolve } from "@visulima/path";
import type { PathConditions } from "resolve-pkg-maps";
import { resolveExports } from "resolve-pkg-maps";
import type { PackageJson } from "type-fest";

import type { Cache } from "../types";
import { getPnpApi } from "./pnp";
import readJsonc from "./read-jsonc";

// eslint-disable-next-line sonarjs/function-return-type -- false is an intentional sentinel value distinguishing "blocked" from "not found"
const resolveFromPackageJsonPath = (packageJsonPath: string, subpath: string, ignoreExports?: boolean, cache?: Cache<string>): string | false | undefined => {
    const cacheKey = `resolveFromPackageJsonPath:${packageJsonPath}:${subpath}:${ignoreExports ? "yes" : "no"}`;

    if (cache?.has(cacheKey)) {
        return cache.get(cacheKey);
    }

    const packageJson = readJsonc(packageJsonPath);

    if (!packageJson) {
        return undefined;
    }

    let resolvedPath = subpath || "tsconfig.json";

    if (!ignoreExports && (packageJson as PackageJson).exports) {
        try {
            const [resolvedExport] = resolveExports((packageJson as PackageJson).exports as PathConditions, subpath, ["require", "types"]);

            resolvedPath = resolvedExport as string;
        } catch {
            // Block
            return false;
        }
    } else if (!subpath && (packageJson as PackageJson).tsconfig) {
        resolvedPath = (packageJson as PackageJson).tsconfig as string;
    }

    resolvedPath = join(packageJsonPath, "..", resolvedPath);

    cache?.set(cacheKey, resolvedPath);

    return resolvedPath;
};

const PACKAGE_JSON = "package.json";
const TS_CONFIG_JSON = "tsconfig.json";

// eslint-disable-next-line sonarjs/cognitive-complexity
const resolveExtendsPath = (requestedPath: string, directoryPath: string, cache?: Cache<string>): string | undefined => {
    let filePath = requestedPath;

    if (requestedPath === "..") {
        filePath = join(filePath, TS_CONFIG_JSON);
    }

    if (requestedPath.startsWith(".")) {
        filePath = resolve(directoryPath, filePath);
    }

    if (isAbsolute(filePath)) {
        // TypeScript only skips the implicit `.json` attempt when the path is a file,
        // so `./base` resolves to `base.json` even when a `base/` directory exists
        if (isAccessibleSync(filePath) && statSync(filePath).isFile()) {
            return filePath;
        }

        if (!filePath.endsWith(".json")) {
            const jsonPath = `${filePath}.json`;

            if (isAccessibleSync(jsonPath) && statSync(jsonPath).isFile()) {
                return jsonPath;
            }
        }

        return undefined;
    }

    const [orgOrName = "", ...remaining] = requestedPath.split("/");

    const packageName = orgOrName.startsWith("@") ? `${orgOrName}/${String(remaining.shift())}` : orgOrName;
    const subpath = remaining.join("/");

    // Pass the config directory as the PnP issuer so `extends` package
    // resolution works even when the process cwd is outside the workspace
    // that contains the tsconfig (e.g. a language tool run from elsewhere).
    const pnpApi = getPnpApi(directoryPath);

    if (pnpApi) {
        const { resolveRequest: resolveWithPnp } = pnpApi;

        try {
            if (packageName === requestedPath) {
                const packageJsonPath = resolveWithPnp(join(packageName, PACKAGE_JSON), directoryPath);

                if (packageJsonPath) {
                    const resolvedPath = resolveFromPackageJsonPath(packageJsonPath, subpath, false, cache);

                    if (resolvedPath && isAccessibleSync(resolvedPath)) {
                        return resolvedPath;
                    }
                }
            } else {
                let resolved: string | null;

                try {
                    resolved = resolveWithPnp(requestedPath, directoryPath, { extensions: [".json"] });
                } catch {
                    resolved = resolveWithPnp(join(requestedPath, TS_CONFIG_JSON), directoryPath);
                }

                if (resolved) {
                    return resolved;
                }
            }
        } catch {
            /* empty */
        }
    }

    const packagePath = findUpSync(
        (directory: string) => {
            const path = join(resolve(directory), "node_modules", packageName);

            if (isAccessibleSync(path)) {
                return join("node_modules", packageName);
            }

            return undefined;
        },
        {
            cwd: directoryPath,
            type: "directory",
        },
    );

    if (!packagePath || !statSync(packagePath).isDirectory()) {
        return undefined;
    }

    const packageJsonPath = join(packagePath, PACKAGE_JSON);

    if (isAccessibleSync(packageJsonPath)) {
        const resolvedPath = resolveFromPackageJsonPath(packageJsonPath, subpath, false, cache);

        // Blocked
        if (resolvedPath === false) {
            return undefined;
        }

        if (resolvedPath && isAccessibleSync(resolvedPath) && statSync(resolvedPath).isFile()) {
            return resolvedPath;
        }
    }

    const fullPackagePath: string = join(packagePath, subpath);
    const jsonExtension = fullPackagePath.endsWith(".json");

    if (!jsonExtension) {
        const fullPackagePathWithJson = `${fullPackagePath}.json`;

        if (isAccessibleSync(fullPackagePathWithJson)) {
            return fullPackagePathWithJson;
        }
    }

    if (!isAccessibleSync(fullPackagePath)) {
        return undefined;
    }

    if (statSync(fullPackagePath).isDirectory()) {
        const fullPackageJsonPath = join(fullPackagePath, PACKAGE_JSON);

        if (isAccessibleSync(fullPackageJsonPath)) {
            const resolvedPath = resolveFromPackageJsonPath(fullPackageJsonPath, "", true, cache);

            if (resolvedPath && isAccessibleSync(resolvedPath)) {
                return resolvedPath;
            }
        }

        const tsconfigPath = join(fullPackagePath, TS_CONFIG_JSON);

        if (isAccessibleSync(tsconfigPath)) {
            return tsconfigPath;
        }
    } else if (jsonExtension) {
        return fullPackagePath;
    }

    return undefined;
};

export default resolveExtendsPath;
