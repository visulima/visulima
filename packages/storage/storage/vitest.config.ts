/// <reference types="vitest" />

import { defineConfig } from "vitest/config";

const exclude = [
    "**/node_modules/**",
    "**/dist/**",
    "**/cypress/**",
    "**/.{idea,git,cache,output,temp}/**",
    "**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress}.config.*",
    "__tests__/__helpers__/**",
    // Run by vitest.live.config.ts against real services.
    "__tests__/live/**",
];

// https://vitejs.dev/config/
export default defineConfig({
    // plugins: [react()],
    test: {
        environment: "node",
        exclude,
        // As in tools/get-vitest-config.ts. The disks of the Windows runners are ten times slower at times.
        hookTimeout: 30_000,
        testTimeout: 30_000,
        coverage: {
            exclude,
        },
    },
});
