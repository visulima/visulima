import { getWorkerdVitestConfig } from "../../../tools/get-workerd-vitest-config";

/**
 * The unit suite is runtime-independent, so it is the single definition of this
 * package's behaviour and runs in both pools rather than being copied into
 * `__tests__/workerd/`.
 *
 * The excluded suites are the exception: they enumerate fixtures or language
 * sources with `node:fs`, and the workers pool has no view of the real
 * filesystem. They stay Node-only.
 */
const config = getWorkerdVitestConfig({
    test: {
        exclude: ["__tests__/unit/language/{languages,parse-round-trip,time-adverb-case}.test.ts"],
        include: ["__tests__/unit/**/*.test.ts", "__tests__/workerd/**/*.test.ts"],
    },
});

export default config;
