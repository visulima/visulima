import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import duration from "../../../src/duration";
import parseDuration from "../../../src/parse-duration";
import type { DurationLanguage, DurationTimeAdverb, DurationUnitName } from "../../../src/types";

const languageDirectory = join(dirname(fileURLToPath(import.meta.url)), "../../../src/language");

const loadLanguage = async (code: string): Promise<DurationLanguage> =>
    ((await import(join(languageDirectory, `${code}.ts`))) as { durationLanguage: DurationLanguage }).durationLanguage;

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

const INTL_UNITS: Partial<Record<DurationUnitName, Intl.RelativeTimeFormatUnit>> = {
    d: "day",
    h: "hour",
    m: "minute",
    mo: "month",
    s: "second",
    w: "week",
    y: "year",
};

const COUNTS = [1, 2, 3, 4, 5, 11, 12, 21, 22, 25, 101, 111, 1.5];

const MARATHI_COMING_REGEX = /^येत्या /u;

interface CldrComparison {
    /** CLDR's template, when it uses a different word than the language's own template but governs the same case. */
    cldrTemplates?: Partial<Record<DurationTimeAdverb, string>>;
    /** Rewrites a CLDR string where it differs from the language pack only in spelling or an optional word. */
    normalize?: (cldr: string) => string;
    /** Combinations not compared, because the language pack uses a different word or postposition than CLDR. */
    skip?: string[];
}

// Every language whose future/past template governs a grammatical case.
const LANGUAGES: Record<string, CldrComparison> = {
    cs: {},
    de: {},
    // "tagasi" governs the partitive the plain forms already use; CLDR's "eest" governs the genitive
    et: { skip: ["past"] },
    fi: {},
    // CLDR uses "वर्ष", "माह" and "सप्ताह" where the language pack uses "साल", "महीना" and "हफ़्ता"
    hi: { skip: ["y", "mo", "w"] },
    hr: {},
    hu: {},
    // "fyrir %s síðan" governs the dative like CLDR's "fyrir %s"; CLDR says "klukkustund" for the pack's "klukkutími"
    is: { cldrTemplates: { past: "fyrir %s" }, skip: ["h"] },
    kn: {},
    lt: {},
    lv: {},
    mn: {},
    // CLDR adds an optional "येत्या" ("coming") before some future phrases
    mr: { normalize: (cldr) => cldr.replace(MARATHI_COMING_REGEX, "") },
    pl: {},
    ru: {},
    // "za" governs the accusative like CLDR's "o"
    sk: { cldrTemplates: { future: "o %s" } },
    sl: {},
    sr: {},
    sr_Latn: {},
    // "முன்பு" and CLDR's "முன்" both govern the dative; CLDR spells "வினாடி" as "விநாடி"
    ta: { cldrTemplates: { past: "%s முன்" }, normalize: (cldr) => cldr.replaceAll("விநாடி", "வினாடி") },
    // "за" governs the accusative like CLDR's "через"
    uk: { cldrTemplates: { future: "через %s" } },
};

const languages = await Promise.all(Object.entries(LANGUAGES).map(async ([code, comparison]) => [code, await loadLanguage(code), comparison] as const));

const WHITESPACE_REGEX = /\s+/gu;

const normalizeSpaces = (value: string): string => value.replaceAll(WHITESPACE_REGEX, " ").trim();

/** Formats every count of one unit in one direction with the language and with Intl, and returns the mismatches. */
const compareWithCldr = (
    language: DurationLanguage,
    comparison: CldrComparison,
    rtf: Intl.RelativeTimeFormat,
    unit: DurationUnitName,
    timeAdverb: DurationTimeAdverb,
): string[] => {
    const sign = timeAdverb === "past" ? -1 : 1;
    const failures: string[] = [];

    for (const count of COUNTS) {
        const cldr = rtf.format(sign * count, INTL_UNITS[unit] as Intl.RelativeTimeFormatUnit);
        const expected = normalizeSpaces(comparison.normalize ? comparison.normalize(cldr) : cldr);
        const actual = normalizeSpaces(duration(sign * count * UNIT_MEASURES[unit], { language, timeAdverb: true, units: [unit] }));

        if (actual !== expected) {
            failures.push(`${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
        }
    }

    return failures;
};

describe("time adverb grammatical case", () => {
    it.each(languages)("should match CLDR relative time formatting for %s", (code, language, comparison) => {
        expect.hasAssertions();

        const rtf = new Intl.RelativeTimeFormat(code.replace("_", "-"), { numberingSystem: "latn", numeric: "always" });
        const languageWithCldrTemplates: DurationLanguage = {
            ...language,
            future: comparison.cldrTemplates?.future ?? language.future,
            past: comparison.cldrTemplates?.past ?? language.past,
        };
        const failures: string[] = [];

        for (const unit of Object.keys(INTL_UNITS) as DurationUnitName[]) {
            for (const timeAdverb of ["future", "past"] as DurationTimeAdverb[]) {
                if (!comparison.skip?.includes(unit) && !comparison.skip?.includes(timeAdverb)) {
                    failures.push(...compareWithCldr(languageWithCldrTemplates, comparison, rtf, unit, timeAdverb));
                }
            }
        }

        expect(failures).toStrictEqual([]);
    });

    it.each([
        ["de", -63_113_904_000, "vor 2 Jahren"],
        ["de", 172_800_000, "in 2 Tagen"],
        ["de", -31_556_952_000, "vor 1 Jahr"],
        ["de", -63_200_304_000, "vor 2 Jahren, 1 Tag"],
        ["de", -2, "vor 2 Millisekunden"],
        ["ru", 60_000, "через 1 минуту"],
        ["ru", -60_000, "1 минуту назад"],
        ["ru", 1, "через 1 миллисекунду"],
        ["uk", -1, "1 мілісекунду тому"],
        ["pl", 60_000, "za 1 minutę"],
        ["pl", -60_000, "1 minutę temu"],
        ["pl", -1, "1 milisekundę temu"],
        ["cs", -172_800_000, "před 2 dny"],
        ["cs", 172_800_000, "za 2 dny"],
        ["cs", -5, "před 5 milisekundami"],
        ["sk", -1, "pred 1 milisekundou"],
        ["sk", 3_600_000, "za 1 hodinu"],
        ["hr", -1, "prije 1 milisekundu"],
        ["sr", -1, "пре 1 милисекунде"],
        ["sr_Latn", 1, "za 1 milisekundu"],
        ["sl", -2, "pred 2 milisekundama"],
        ["lv", 5, "pēc 5 milisekundēm"],
        ["lt", -1, "prieš 1 milisekundę"],
        ["lt", 5, "po 5 milisekundžių"],
        ["et", 172_800_000, "2 päeva pärast"],
        ["et", -63_113_904_000, "2 aastat tagasi"],
        ["et", -31_556_952_000, "1 aasta tagasi"],
        ["et", 2, "2 millisekundi pärast"],
        ["fi", 172_800_000, "2 päivän päästä"],
        ["fi", -172_800_000, "2 päivää sitten"],
        ["fi", 2, "2 millisekunnin päästä"],
        ["is", -7_200_000, "fyrir 2 klukkutímum síðan"],
        ["is", 3_600_000, "eftir 1 klukkutíma"],
        ["is", -2, "fyrir 2 millisekúndum síðan"],
        ["hi", 2_629_746_000, "1 महीने में"],
        ["hi", -31_556_952_000, "1 साल पहले"],
        ["hi", -604_800_000, "1 हफ़्ते पहले"],
        ["mn", -2, "2 миллисекундын өмнө"],
        ["kn", 1, "1 ಮಿಲಿಸೆಕೆಂಡ್\u200Cನಲ್ಲಿ"],
        ["mr", -2, "2 मिलिसेकंदांपूर्वी"],
        // A postposition fused into the unit word goes on the last unit only
        ["mr", -5_400_000, "1 तास, 30 मिनिटांपूर्वी"],
        ["kn", 5_400_000, "1 ಗಂಟೆ, 30 ನಿಮಿಷಗಳಲ್ಲಿ"],
        ["ta", 5_400_000, "1 மணிநேரம், 30 நிமிடங்களில்"],
        ["ta", 2, "2 மில்லிவிநாடிகளில்"],
        ["ta", -1000, "1 வினாடிக்கு முன்பு"],
        ["hu", -172_800_000, "2 nappal ezelőtt"],
        ["hu", 172_800_000, "2 nap múlva"],
        ["hu", -2, "2 ezredmásodperccel ezelőtt"],
        ["hu", -63_200_304_000, "2 évvel, 1 nappal ezelőtt"],
    ] as [string, number, string][])("should render %s %d as %s", async (code, milliseconds, expected) => {
        expect.assertions(1);

        const language = await loadLanguage(code);

        // NFC, because the hi pack spells "फ़" precomposed (U+095E), which NFC decomposes
        expect(duration(milliseconds, { language, timeAdverb: true, units: ["y", "mo", "w", "d", "h", "m", "s", "ms"] }).normalize("NFC")).toBe(expected.normalize("NFC"));
    });

    it.each(readdirSync(languageDirectory).filter((file) => file.endsWith(".ts")).map((file) => file.slice(0, -3)).filter((code) => !["ar", "sw"].includes(code)))(
        "should parse every governed unit word %s emits",
        async (code) => {
            expect.hasAssertions();

            const language = await loadLanguage(code);
            // Only the governed unit words, without the surrounding preposition or postposition
            const bareLanguage: DurationLanguage = { ...language, future: "%s", past: "%s" };
            const failures: string[] = [];

            for (const [unit, measure] of Object.entries(UNIT_MEASURES) as [DurationUnitName, number][]) {
                for (const count of [...COUNTS, 0]) {
                    for (const sign of [1, -1]) {
                        // Marathi fuses "ago" into the unit word, and those words are not parse aliases
                        if (code === "mr" && sign === -1) {
                            continue;
                        }

                        const formatted = duration(sign * count * measure, { language: bareLanguage, timeAdverb: true, units: [unit] });
                        const parsed = parseDuration(formatted, { language });

                        if (parsed === undefined || Math.abs(parsed - count * measure) > 1e-6 * Math.max(1, count * measure)) {
                            failures.push(`${JSON.stringify(formatted)} => ${String(parsed)}`);
                        }
                    }
                }
            }

            expect(failures).toStrictEqual([]);
        },
    );
});
