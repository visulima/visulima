/**
 * A modified version from `https://github.com/privatenumber/get-tsconfig/blob/develop/tests/specs/parse-tsconfig/extends/merges.spec.ts`
 *
 * MIT License
 * Copyright (c) Hiroki Osame &lt;hiroki.osame@gmail.com>
 */
import { symlinkSync } from "node:fs";
import { rm } from "node:fs/promises";

import { ensureDirSync, writeFileSync, writeJsonSync } from "@visulima/fs";
import { join, relative, resolve } from "@visulima/path";
import { temporaryDirectory } from "tempy";
import { version as tsVersion } from "typescript";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { implicitBaseUrlSymbol, readTsConfig } from "../../src/read-tsconfig";
import { getTscTsconfig, parseVersion, tsAtLeast, tsBelow } from "../helpers";

const typescriptVersion = parseVersion(tsVersion);

if (!typescriptVersion) {
    throw new Error(`Invalid TypeScript version format: ${tsVersion}`);
}

describe("parse-tsconfig merges", () => {
    let distribution: string;

    beforeEach(async () => {
        distribution = temporaryDirectory();

        ensureDirSync(distribution);
        writeFileSync(join(distribution, "file.ts"), "");
    });

    afterEach(async () => {
        await rm(distribution, { recursive: true });
    });

    describe("error handling", () => {
        it("invalid path", async () => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./non-existent.json",
            });

            expect(() => readTsConfig(join(distribution, "tsconfig.json"))).toThrow("ENOENT: No such file or directory, for './non-existent.json' found.");
        });

        it("invalid json", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "tsconfig.empty.json"), "require(\"fs\")");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./tsconfig.empty.json",
            });

            expect(() => readTsConfig(join(distribution, "tsconfig.json"))).toThrow("Failed to parse tsconfig at:");
        });
    });

    it("empty file", async () => {
        expect.assertions(1);

        writeFileSync(join(distribution, "tsconfig.empty.json"), "");
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.empty.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it("empty json", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.empty.json"), {});
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.empty.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it("jsonc", async () => {
        expect.assertions(1);

        writeFileSync(
            join(distribution, "tsconfig.base.json"),
            `{
					// comment
					"compilerOptions": {
						"jsx": "react", // dangling comma
					},
				}`,
        );
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.base.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it("references is ignored", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.base.json"), {
            compilerOptions: {
                jsx: "react",
                strict: true,
            },
            references: [
                {
                    path: "src",
                },
            ],
        });
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.base.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"), { tscCompatible: typescriptVersion });

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    describe("files", () => {
        it("inherits with relative path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "some-dir", "src", "a.ts"), "");
            writeFileSync(join(distribution, "some-dir", "src", "b.ts"), "");
            writeJsonSync(join(distribution, "some-dir", "tsconfig.base.json"), {
                files: ["src/a.ts"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./some-dir/tsconfig.base.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);
            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("preserved when child has include", async () => {
            expect.assertions(3);

            writeFileSync(join(distribution, "src", "a.ts"), "");
            writeFileSync(join(distribution, "types", "globals.d.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.base.json"), {
                files: ["types/globals.d.ts"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./tsconfig.base.json",
                include: ["src"],
            });

            const expectedTsconfig = await getTscTsconfig(distribution);
            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.include).toStrictEqual(expectedTsconfig.include);
            expect(tsconfig.files).toStrictEqual(["./types/globals.d.ts"]);
            expect(tsconfig.compilerOptions).toStrictEqual(expectedTsconfig.compilerOptions);
        });

        it("preserved when child has files and parent has include", async () => {
            expect.assertions(2);

            writeFileSync(join(distribution, "src", "a.ts"), "");
            writeFileSync(join(distribution, "globals.d.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.base.json"), {
                include: ["src"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./tsconfig.base.json",
                files: ["globals.d.ts"],
            });

            const expectedTsconfig = await getTscTsconfig(distribution);
            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.include).toStrictEqual(expectedTsconfig.include);
            expect(tsconfig.files).toStrictEqual(["./globals.d.ts"]);
        });

        it("both inherited from parent", async () => {
            expect.assertions(2);

            writeFileSync(join(distribution, "src", "a.ts"), "");
            writeFileSync(join(distribution, "types", "globals.d.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.base.json"), {
                files: ["types/globals.d.ts"],
                include: ["src"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./tsconfig.base.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);
            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.include).toStrictEqual(expectedTsconfig.include);
            expect(tsconfig.files).toStrictEqual(["./types/globals.d.ts"]);
        });

        it("gets overwritten", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "some-dir", "src", "a.ts"), "");
            writeFileSync(join(distribution, "some-dir", "src", "b.ts"), "");
            writeJsonSync(join(distribution, "some-dir", "tsconfig.base.json"), {
                files: ["src/a.ts"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./some-dir/tsconfig.base.json",
                files: ["src/b.ts"],
            });

            const expectedTsconfig = await getTscTsconfig(distribution);
            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });
    });

    it("inherits from symlinked configs", async () => {
        expect.assertions(1);

        writeFileSync(join(distribution, "project", "src", "a.ts"), "");
        writeFileSync(join(distribution, "project", "src", "b.ts"), "");
        writeFileSync(join(distribution, "project", "src", "c.ts"), "");
        writeJsonSync(join(distribution, "project", "tsconfig.json"), {
            extends: "./symlink/tsconfig.base.json",
        });
        writeJsonSync(join(distribution, "symlink-source", "tsconfig.base.json"), {
            include: ["../src/*"],
        });

        symlinkSync(join(distribution, "symlink-source"), join(distribution, "project/symlink"));

        const expectedTsconfig = await getTscTsconfig(join(distribution, "project"));

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "project", "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    describe("include", () => {
        it("inherits with relative path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "src-a", "a.ts"), "");
            writeFileSync(join(distribution, "src-a", "b.ts"), "");
            writeFileSync(join(distribution, "src-a", "c.ts"), "");
            writeJsonSync(join(distribution, "src-a", "tsconfig.base.json"), {
                include: ["*"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./src-a/tsconfig.base.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("gets overwritten", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "src-a", "a.ts"), "");
            writeFileSync(join(distribution, "src-a", "b.ts"), "");
            writeFileSync(join(distribution, "src-a", "c.ts"), "");
            writeFileSync(join(distribution, "src-b", "a.ts"), "");
            writeFileSync(join(distribution, "src-b", "b.ts"), "");
            writeFileSync(join(distribution, "src-b", "c.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.base.json"), {
                include: ["src-a"],
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./tsconfig.base.json",
                include: ["src-b"],
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });
    });

    describe("baseUrl", () => {
        it("path becomes prefixed with ./", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "src-a", "a.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    baseUrl: "src-a",
                },
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("gets inherited with relative path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "project", "src-a", "a.ts"), "");
            writeJsonSync(join(distribution, "project", "tsconfig.json"), {
                compilerOptions: {
                    baseUrl: "src-a",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./project/tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("resolves parent baseUrl path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "a.ts"), "");
            writeJsonSync(join(distribution, "project", "tsconfig.json"), {
                compilerOptions: {
                    baseUrl: "..",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./project/tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("resolves parent baseUrl & paths", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "a.ts"), "");
            writeJsonSync(join(distribution, "project", "tsconfig.json"), {
                compilerOptions: {
                    baseUrl: ".",
                    paths: {
                        "@/*": ["src/*"],
                    },
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./project/tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("resolves parent baseUrl path defined in symlinked config", async () => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "symlink-source", "tsconfig.json"), {
                compilerOptions: {
                    baseUrl: "..",
                },
            });
            writeJsonSync(join(distribution, "project", "tsconfig.json"), {
                extends: "./symlink/tsconfig.json",
            });
            writeFileSync(join(distribution, "project", "a.ts"), "");

            symlinkSync(join(distribution, "symlink-source"), join(distribution, "project", "symlink"));

            const expectedTsconfig = await getTscTsconfig(join(distribution, "project"));

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "project", "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });
    });

    // TS 7 drops `compileOnSave` from `--showConfig`; earlier compilers preserve
    // it through an extends chain, which is what this parity case checks.
    it.runIf(tsBelow(7, 0))("nested extends", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "c.json"), {
            compileOnSave: true,
        });
        writeJsonSync(join(distribution, "some-dir", "some-dir", "b"), {
            compilerOptions: {
                module: "commonjs",
            },
            extends: "../../c.json",
        });
        writeJsonSync(join(distribution, "tsconfig.a.json"), {
            compilerOptions: {
                allowJs: true,
            },
            extends: "./some-dir/some-dir/b",
        });
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.a.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it("extends array", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.a.json"), {
            compilerOptions: {
                allowJs: true,
                jsx: "react",
                strict: true,
            },
        });
        writeJsonSync(join(distribution, "tsconfig.b.json"), {
            compilerOptions: {
                jsx: "react-jsx",
            },
        });
        writeJsonSync(join(distribution, "tsconfig.json"), {
            compilerOptions: {
                allowJs: false,
            },
            extends: ["./tsconfig.a.json", "./tsconfig.b.json"],
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"), { tscCompatible: typescriptVersion });

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    // TS 7 no longer emits the `watchOptions` block in `--showConfig`; earlier
    // compilers render it, which these three parity cases verify.
    it.runIf(tsBelow(7, 0))("watchOptions", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.base.json"), {
            watchOptions: {
                excludeDirectories: ["a", "b"],
                synchronousWatchDirectory: true,
            },
        });
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./tsconfig.base.json",
            watchOptions: {
                excludeDirectories: ["c"],
                fallbackPolling: "fixedinterval",
            },
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it.runIf(tsBelow(7, 0))("watchOptions.excludeFiles", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.json"), {
            watchOptions: {
                excludeFiles: ["file.ts"],
            },
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it.runIf(tsBelow(7, 0))("watchOptions enum normalization", async () => {
        expect.assertions(1);

        writeJsonSync(join(distribution, "tsconfig.json"), {
            watchOptions: {
                // @ts-expect-error testing mixed case input
                fallbackPolling: "dynamicPriority",
                // @ts-expect-error testing mixed case input
                watchDirectory: "useFsEvents",
                // @ts-expect-error testing mixed case input
                watchFile: "useFsEvents",
            },
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    it("inherits with relative path from subdirectory", async () => {
        expect.assertions(1);

        writeFileSync(join(distribution, "src-a", "a.ts"), "");
        writeFileSync(join(distribution, "src-a", "b.ts"), "");
        writeFileSync(join(distribution, "src-a", "c.ts"), "");
        writeJsonSync(join(distribution, "configs", "tsconfig.base.json"), {
            include: ["../src-a/*"],
        });

        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./configs/tsconfig.base.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const parsedTsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(parsedTsconfig).toStrictEqual(expectedTsconfig);
    });

    it("handles ../. without normalizing", async () => {
        expect.assertions(1);

        writeFileSync(join(distribution, "a.ts"), "");
        writeJsonSync(join(distribution, "nested", "tsconfig.dev.json"), {
            include: ["../."],
        });
        writeJsonSync(join(distribution, "tsconfig.json"), {
            extends: "./nested/tsconfig.dev.json",
        });

        const expectedTsconfig = await getTscTsconfig(distribution);

        delete expectedTsconfig.files;

        const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

        expect(tsconfig).toStrictEqual(expectedTsconfig);
    });

    // The `${configDir}` template variable was introduced in TS 5.5; older
    // compilers leave it unexpanded, so `--showConfig` parity can't hold there.
    // eslint-disable-next-line no-template-curly-in-string
    describe.runIf(tsAtLeast(5, 5))("${configDir}", () => {
        it("should work in paths, include, excludes", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "file.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    // eslint-disable-next-line no-template-curly-in-string
                    outDir: "${configDir}/dist",
                    paths: {
                        // eslint-disable-next-line no-template-curly-in-string
                        "@/*": ["${configDir}/*"],
                    },
                },
                // eslint-disable-next-line no-template-curly-in-string
                include: ["${configDir}/file.ts"],
            });

            writeFileSync(join(distribution, "extended", "file.ts"), "");
            writeJsonSync(join(distribution, "extended", "tsconfig.json"), {
                extends: "../tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(join(distribution, "extended"));

            delete expectedTsconfig.files;

            const parsedTsconfig = readTsConfig(join(distribution, "extended", "tsconfig.json"));

            // @ts-expect-error Symbol is private
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete parsedTsconfig.compilerOptions[implicitBaseUrlSymbol];

            expect(parsedTsconfig).toStrictEqual(expectedTsconfig);
        });

        it("should support joins path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "file.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    // eslint-disable-next-line no-template-curly-in-string
                    baseUrl: "${configDir}/dist/src",
                    // eslint-disable-next-line no-template-curly-in-string
                    declarationDir: "${configDir}/dist/declaration",
                    // eslint-disable-next-line no-template-curly-in-string
                    outDir: "${configDir}-asdf/dist",
                    // eslint-disable-next-line no-template-curly-in-string
                    outFile: "${configDir}/dist/outfile.js",
                    paths: {
                        // eslint-disable-next-line no-template-curly-in-string
                        a: ["${configDir}_a/*"],
                        // eslint-disable-next-line no-template-curly-in-string
                        b: ["ignores/${configDir}/*"],
                    },
                    // eslint-disable-next-line no-template-curly-in-string
                    rootDir: "${configDir}/dist/src",
                    // eslint-disable-next-line no-template-curly-in-string
                    rootDirs: ["${configDir}/src", "${configDir}/static"],
                    // eslint-disable-next-line no-template-curly-in-string
                    tsBuildInfoFile: "${configDir}/dist/dist.tsbuildinfo",
                    // eslint-disable-next-line no-template-curly-in-string
                    typeRoots: ["${configDir}/src/type", "${configDir}/types"],
                },
                // eslint-disable-next-line no-template-curly-in-string
                include: ["${configDir}/file.ts"],
            });

            writeFileSync(join(distribution, "extended", "file.ts"), "");
            writeJsonSync(join(distribution, "extended", "tsconfig.json"), {
                extends: "../tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(join(distribution, "extended"));

            delete expectedTsconfig.files;

            const parsedTsconfig = readTsConfig(join(distribution, "extended", "tsconfig.json"));

            // @ts-expect-error Symbol is private
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete parsedTsconfig.compilerOptions[implicitBaseUrlSymbol];

            expect(parsedTsconfig).toStrictEqual(expectedTsconfig);
        });

        it("should support parent path", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "file-b.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    // eslint-disable-next-line no-template-curly-in-string
                    outDir: "${configDir}/../dist",
                },
                // eslint-disable-next-line no-template-curly-in-string
                include: ["${configDir}/../file-b.ts"],
            });

            writeJsonSync(join(distribution, "extended", "tsconfig.json"), {
                extends: "../tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(join(distribution, "extended"));

            delete expectedTsconfig.files;

            const parsedTsconfig = readTsConfig(join(distribution, "extended", "tsconfig.json"));

            // @ts-expect-error Symbol is private
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete parsedTsconfig.compilerOptions[implicitBaseUrlSymbol];

            expect(parsedTsconfig).toStrictEqual(expectedTsconfig);
        });

        it("normalizes interpolated paths like tsc", async () => {
            expect.assertions(1);

            writeFileSync(join(distribution, "src", "file.ts"), "");
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    paths: {
                        // eslint-disable-next-line no-template-curly-in-string
                        "@/*": ["${configDir}/src/*"],
                    },
                },
                // eslint-disable-next-line no-template-curly-in-string
                exclude: ["${configDir}/dist/"],
                // eslint-disable-next-line no-template-curly-in-string
                include: ["${configDir}/src/"],
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const parsedTsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            // @ts-expect-error Symbol is private
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete parsedTsconfig.compilerOptions[implicitBaseUrlSymbol];

            expect(parsedTsconfig).toStrictEqual(expectedTsconfig);
        });
    });

    describe("inherited path options", () => {
        it.each(["rootDirs", "typeRoots"] as const)("matches tsc for inherited absolute %s", async (property) => {
            expect.assertions(1);

            writeFileSync(join(distribution, "src", "file.ts"), "");
            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    [property]: [join(distribution, "src")],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./config/base.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"), { tscCompatible: parseVersion(tsVersion) });

            expect(tsconfig.compilerOptions?.[property]).toStrictEqual(expectedTsconfig.compilerOptions?.[property]);
        });

        it.each(["rootDirs", "typeRoots"] as const)("rebases inherited relative %s", async (property) => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    [property]: ["./types", "../shared"],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./config/base.json",
            });

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.compilerOptions?.[property]).toStrictEqual(["./config/types", "./shared"]);
        });

        it.each(["outFile", "tsBuildInfoFile"] as const)("rebases inherited relative %s", async (property) => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "a", "dep.json"), {
                compilerOptions: {
                    [property]: "./out/file",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./a/dep.json",
            });

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.compilerOptions?.[property]).toBe("./a/out/file");
        });

        it("rebases inherited relative tsBuildInfoFile like tsc", async () => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "a", "dep.json"), {
                compilerOptions: {
                    incremental: true,
                    tsBuildInfoFile: "./out/file",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./a/dep.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });

        it("rebases inherited declarationDir and rootDir", async () => {
            expect.assertions(2);

            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    declarationDir: "types",
                    rootDir: "../src",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./config/base.json",
            });

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.compilerOptions?.declarationDir).toBe("./config/types");
            expect(tsconfig.compilerOptions?.rootDir).toBe("./src");
        });

        it.each(["rootDirs", "typeRoots"] as const)("relativizes absolute %s entries to the config", async (property) => {
            expect.assertions(2);

            const outside = temporaryDirectory();

            try {
                writeJsonSync(join(distribution, "config", "base.json"), {
                    compilerOptions: {
                        [property]: [join(outside, "base"), "//server/share/base"],
                    },
                });
                writeJsonSync(join(distribution, "tsconfig.json"), {
                    compilerOptions: {
                        [property]: [distribution, resolve(distribution, ".."), "//server/share/src", "./generated"],
                    },
                });
                writeJsonSync(join(distribution, "child", "tsconfig.json"), {
                    extends: "../config/base.json",
                });

                // Entries on another root (drive or network share) have no relative form and stay absolute
                expect(readTsConfig(join(distribution, "tsconfig.json")).compilerOptions?.[property]).toStrictEqual([
                    "./",
                    "..",
                    "//server/share/src",
                    "./generated",
                ]);
                expect(readTsConfig(join(distribution, "child", "tsconfig.json")).compilerOptions?.[property]).toStrictEqual([
                    relative(join(distribution, "child"), join(outside, "base")),
                    "//server/share/base",
                ]);
            } finally {
                await rm(outside, { recursive: true });
            }
        });

        it.each(["rootDirs", "typeRoots"] as const)("writes the config directory and drive-like folders of %s as relative paths", async (property) => {
            expect.assertions(2);

            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    [property]: [distribution, join(distribution, "C:", "types")],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    [property]: [distribution, join(distribution, "C:", "types")],
                },
            });
            writeJsonSync(join(distribution, "child.json"), {
                extends: "./config/base.json",
            });

            expect(readTsConfig(join(distribution, "tsconfig.json")).compilerOptions?.[property]).toStrictEqual(["./", "./C:/types"]);
            expect(readTsConfig(join(distribution, "child.json")).compilerOptions?.[property]).toStrictEqual(["./", "./C:/types"]);
        });

        it.each(["rootDirs", "typeRoots"] as const)("matches tsc for absolute %s entries", async (property) => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    [property]: [distribution, resolve(distribution, ".."), join(distribution, "src"), "//server/share/src", "./generated"],
                },
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            expect(readTsConfig(join(distribution, "tsconfig.json"), { tscCompatible: parseVersion(tsVersion) }).compilerOptions?.[property]).toStrictEqual(
                expectedTsconfig.compilerOptions?.[property],
            );
        });

        it.each(["rootDirs", "typeRoots"] as const)("writes %s entries as absolute paths for tsc 5.4", async (property) => {
            expect.assertions(2);

            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    [property]: [join(distribution, "base")],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    [property]: [distribution, "./generated"],
                },
            });
            writeJsonSync(join(distribution, "child.json"), {
                extends: "./config/base.json",
            });

            expect(readTsConfig(join(distribution, "tsconfig.json"), { tscCompatible: "5.4" }).compilerOptions?.[property]).toStrictEqual([
                // The temporary directory has backslashes on Windows, tsc prints forward slashes.
                resolve(distribution),
                join(distribution, "generated"),
            ]);
            expect(readTsConfig(join(distribution, "child.json"), { tscCompatible: "5.4" }).compilerOptions?.[property]).toStrictEqual([join(distribution, "base")]);
        });

        it("keeps an outDir on a network share absolute", async () => {
            expect.assertions(2);

            writeJsonSync(join(distribution, "config", "base.json"), {
                compilerOptions: {
                    declarationDir: "//server/share/types",
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                compilerOptions: {
                    outDir: "//server/share/dist",
                },
                extends: "./config/base.json",
            });

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.compilerOptions?.outDir).toBe("//server/share/dist");
            expect(tsconfig.compilerOptions?.declarationDir).toBe("//server/share/types");
        });

        it("keeps absolute outDir and files at their location", async () => {
            expect.assertions(3);

            const outside = temporaryDirectory();

            try {
                writeJsonSync(join(distribution, "tsconfig.json"), {
                    compilerOptions: {
                        outDir: join(outside, "build"),
                        rootDirs: [join(outside, "src")],
                    },
                    files: [join(distribution, "file.ts")],
                });

                const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

                expect(resolve(distribution, tsconfig.compilerOptions?.outDir as string)).toBe(join(outside, "build"));
                expect(resolve(distribution, (tsconfig.compilerOptions?.rootDirs as string[])[0] as string)).toBe(join(outside, "src"));
                expect(tsconfig.files).toStrictEqual(["./file.ts"]);
            } finally {
                await rm(outside, { recursive: true });
            }
        });
    });

    describe("watchOptions with configDir placeholder", () => {
        it("interpolates the configDir placeholder in inherited exclude paths", async () => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "base", "tsconfig.json"), {
                watchOptions: {
                    // eslint-disable-next-line no-template-curly-in-string
                    excludeDirectories: ["${configDir}/dist"],
                    // eslint-disable-next-line no-template-curly-in-string
                    excludeFiles: ["${configDir}/file.ts", "local.ts"],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./base/tsconfig.json",
            });

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig.watchOptions).toStrictEqual({
                excludeDirectories: [join(distribution, "dist")],
                excludeFiles: [join(distribution, "file.ts"), join(distribution, "base", "local.ts")],
            });
        });

        it.runIf(tsAtLeast(5, 5) && tsBelow(7, 0))("matches tsc for the configDir placeholder in watchOptions", async () => {
            expect.assertions(1);

            writeJsonSync(join(distribution, "base", "tsconfig.json"), {
                watchOptions: {
                    // eslint-disable-next-line no-template-curly-in-string
                    excludeDirectories: ["${configDir}/dist"],
                },
            });
            writeJsonSync(join(distribution, "tsconfig.json"), {
                extends: "./base/tsconfig.json",
            });

            const expectedTsconfig = await getTscTsconfig(distribution);

            delete expectedTsconfig.files;

            const tsconfig = readTsConfig(join(distribution, "tsconfig.json"));

            expect(tsconfig).toStrictEqual(expectedTsconfig);
        });
    });
});
