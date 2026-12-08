import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import duration from "../../../src/duration";
import parseDuration from "../../../src/parse-duration";
import type { DurationLanguage, DurationUnitName } from "../../../src/types";

const languageDirectory = join(dirname(fileURLToPath(import.meta.url)), "../../../src/language");

// ar and sw are excluded by design: ar emits Arabic-Indic digits (digitReplacements)
// and sw puts the number after the unit word, neither of which parseDuration reads.
// ro is excluded because counts of 20+ emit the "de" connector ("21 de ani"), which
// the piece grammar does not accept between the number and the unit word.
const EXCLUDED_LANGUAGES = new Set(["ar", "ro", "sw"]);

const UNIT_MEASURES: Record<DurationUnitName, number> = {
    d: 86_400_000,
    h: 3_600_000,
    m: 60_000,
    mo: 2_629_746_000,
    ms: 1,
    s: 1000,
    w: 604_800_000,
    y: 31_556_952_000,
};

const COUNTS = [0, 1, 2, 3, 5, 8, 11, 21, 22, 25, 101, 1.5];

const languageCodes = readdirSync(languageDirectory)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.slice(0, -3))
    .filter((code) => !EXCLUDED_LANGUAGES.has(code));

const languages = await Promise.all(
    languageCodes.map(async (code) => {
        const { durationLanguage } = (await import(join(languageDirectory, `${code}.ts`))) as { durationLanguage: DurationLanguage };

        return [code, durationLanguage] as const;
    }),
);

describe("duration() and parseDuration() round-trip", () => {
    it.each(languages)("should parse every unit word %s emits", (_code, language) => {
        expect.hasAssertions();

        const failures: string[] = [];

        for (const [unit, measure] of Object.entries(UNIT_MEASURES) as [DurationUnitName, number][]) {
            for (const count of COUNTS) {
                const milliseconds = count * measure;
                const formatted = duration(milliseconds, { language, units: [unit] });
                const parsed = parseDuration(formatted, { language });

                if (parsed === undefined || Math.abs(parsed - milliseconds) > 1e-6 * Math.max(1, milliseconds)) {
                    failures.push(`${JSON.stringify(formatted)} => ${String(parsed)} (expected ${String(milliseconds)})`);
                }
            }
        }

        expect(failures).toStrictEqual([]);
    });

    it("should map every ar unit word, including singular and dual forms, in the unit map", async () => {
        expect.hasAssertions();

        const { durationLanguage: ar } = (await import(join(languageDirectory, "ar.ts"))) as { durationLanguage: DurationLanguage };
        const missing: string[] = [];

        for (const unit of Object.keys(UNIT_MEASURES) as DurationUnitName[]) {
            const word = ar[unit];

            for (const count of [1, 2, 3, 11]) {
                const emitted = typeof word === "function" ? word(count) : word;

                if (ar.unitMap?.[emitted] !== unit || parseDuration(`${String(count)} ${emitted}`, { language: ar }) !== count * UNIT_MEASURES[unit]) {
                    missing.push(`${unit}:${emitted}`);
                }
            }
        }

        expect(missing).toStrictEqual([]);
    });
});
