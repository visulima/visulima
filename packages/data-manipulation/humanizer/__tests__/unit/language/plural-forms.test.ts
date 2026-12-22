import { describe, expect, it } from "vitest";

import duration from "../../../src/duration";
import { durationLanguage as ar } from "../../../src/language/ar";
import { durationLanguage as bg } from "../../../src/language/bg";
import { durationLanguage as cy } from "../../../src/language/cy";
import { durationLanguage as he } from "../../../src/language/he";
import { durationLanguage as hr } from "../../../src/language/hr";
import { durationLanguage as is } from "../../../src/language/is";
import { durationLanguage as lt } from "../../../src/language/lt";
import { durationLanguage as mk } from "../../../src/language/mk";
import { durationLanguage as pl } from "../../../src/language/pl";
import { durationLanguage as sk } from "../../../src/language/sk";
import { durationLanguage as sl } from "../../../src/language/sl";
import { durationLanguage as sr } from "../../../src/language/sr";
import { durationLanguage as srLatn } from "../../../src/language/sr_Latn";
import { durationLanguage as uk } from "../../../src/language/uk";
import type { DurationLanguage, DurationUnitName } from "../../../src/types";

const word = (language: DurationLanguage, unit: DurationUnitName, counter: number): string => {
    const value = language[unit];

    return typeof value === "function" ? value(counter) : value;
};

describe("slovenian plural forms", () => {
    it("should select the correct year form", () => {
        expect.assertions(5);

        expect(word(sl, "y", 1)).toBe("leto");
        expect(word(sl, "y", 102)).toBe("leti");
        expect(word(sl, "y", 3)).toBe("leta");
        expect(word(sl, "y", 2.5)).toBe("leta");
        expect(word(sl, "y", 5)).toBe("let");
    });

    it("should select the correct month form", () => {
        expect.assertions(4);

        expect(word(sl, "mo", 1)).toBe("mesec");
        expect(word(sl, "mo", 2.5)).toBe("meseca");
        expect(word(sl, "mo", 3)).toBe("mesece");
        expect(word(sl, "mo", 5)).toBe("mesecev");
    });

    it("should select the correct week form", () => {
        expect.assertions(5);

        expect(word(sl, "w", 1)).toBe("teden");
        expect(word(sl, "w", 3.5)).toBe("tedna");
        expect(word(sl, "w", 3)).toBe("tedne");
        expect(word(sl, "w", 4)).toBe("tedne");
        expect(word(sl, "w", 5)).toBe("tednov");
    });

    it("should select the correct minute form", () => {
        expect.assertions(4);

        expect(word(sl, "m", 1)).toBe("minuta");
        expect(word(sl, "m", 2)).toBe("minuti");
        expect(word(sl, "m", 2.5)).toBe("minute");
        expect(word(sl, "m", 5)).toBe("minut");
    });
});

describe("slovenian plural forms beyond the definitions file", () => {
    // Weeks turn into months after 4 weeks with the default units, so these counts aren't in the fixtures.
    it.each([
        [5, "tednov"],
        [11, "tednov"],
        [12, "tednov"],
        [13, "tednov"],
        [21, "tednov"],
        [22, "tednov"],
        [23, "tednov"],
        [101, "teden"],
        [102, "tedna"],
        [103, "tedne"],
        [111, "tednov"],
    ])("should select the week form for %d", (counter, expected) => {
        expect.assertions(1);

        expect(word(sl, "w", counter)).toBe(expected);
    });
});

describe("croatian plural forms", () => {
    // Weeks turn into months after 4 weeks with the default units, so these counts aren't in the fixtures.
    it.each([
        [5, "tjedana"],
        [6, "tjedana"],
        [10, "tjedana"],
        [11, "tjedana"],
        [12, "tjedana"],
        [14, "tjedana"],
        [20, "tjedana"],
        [21, "tjedan"],
        [22, "tjedna"],
        [25, "tjedana"],
        [111, "tjedana"],
        [112, "tjedana"],
    ])("should select the week form for %d", (counter, expected) => {
        expect.assertions(1);

        expect(word(hr, "w", counter)).toBe(expected);
    });
});

describe("lithuanian plural forms", () => {
    it("should select the correct year form", () => {
        expect.assertions(3);

        expect(word(lt, "y", 10)).toBe("metų"); // counter % 10 === 0
        expect(word(lt, "y", 15)).toBe("metų"); // counter % 100 in 10..20
        expect(word(lt, "y", 1)).toBe("metai");
    });

    it("should select the correct month form across all three slavic forms", () => {
        expect.assertions(3);

        expect(word(lt, "mo", 21)).toBe("mėnuo"); // counter % 10 === 1 && counter % 100 !== 11
        expect(word(lt, "mo", 2)).toBe("mėnesiai");
        expect(word(lt, "mo", 11)).toBe("mėnesių");
    });

    it("should use the singular form for numbers ending in 01 (101, 201, …)", () => {
        expect.assertions(4);

        // Regression: `counter % 100 > 20` wrongly excluded 101/201 from the
        // singular form, rendering the genitive plural instead.
        expect(word(lt, "ms", 101)).toBe("milisekundė");
        expect(word(lt, "ms", 201)).toBe("milisekundė");
        expect(word(lt, "ms", 11)).toBe("milisekundžių"); // 11 stays genitive plural
        expect(word(lt, "ms", 211)).toBe("milisekundžių"); // ends in 11 → genitive plural
    });
});

describe("polish plural forms", () => {
    it("should select the correct year form across all four polish forms", () => {
        expect.assertions(4);

        expect(word(pl, "y", 1)).toBe("rok");
        expect(word(pl, "y", 1.5)).toBe("roku");
        expect(word(pl, "y", 2)).toBe("lata");
        expect(word(pl, "y", 12)).toBe("lat"); // counter % 100 between 11 and 19
    });
});

describe("slovenian day dual", () => {
    // Days turn into weeks after 6 days with the default units, so 102 isn't in the fixtures.
    it.each([
        [1, "dan"],
        [2, "dneva"],
        [3, "dni"],
        [101, "dan"],
        [102, "dneva"],
        [1.5, "dni"],
    ])("should select the day form for %d", (counter, expected) => {
        expect.assertions(1);

        expect(word(sl, "d", counter)).toBe(expected);
    });
});

describe("bulgarian plural forms", () => {
    it("should use the singular only for exactly one", () => {
        expect.assertions(4);

        expect(word(bg, "d", 1)).toBe("ден");
        expect(word(bg, "d", 21)).toBe("дни");
        expect(word(bg, "w", 121)).toBe("седмици");
        expect(word(bg, "h", 1.5)).toBe("часа");
    });
});

describe("macedonian and icelandic plural forms", () => {
    it.each([
        [1, true],
        [11, false],
        [21, true],
        [31, true],
        [101, true],
        [111, false],
        [1.5, false],
    ])("should pick the singular for %d only when it ends in 1 but not 11", (counter, singular) => {
        expect.assertions(2);

        expect(word(mk, "w", counter)).toBe(singular ? "недела" : "недели");
        expect(word(is, "d", counter)).toBe(singular ? "dagur" : "dagar");
    });
});

describe("serbian genitive plural", () => {
    it("should use the genitive plural for 0 and 5+ years, weeks and days", () => {
        expect.assertions(6);

        expect(word(sr, "y", 5)).toBe("година");
        expect(word(sr, "w", 5)).toBe("недеља");
        expect(word(sr, "d", 11)).toBe("дана");
        expect(word(srLatn, "y", 5)).toBe("godina");
        expect(word(srLatn, "w", 5)).toBe("nedelja");
        expect(word(srLatn, "d", 11)).toBe("dana");
    });
});

describe("genitive singular after a decimal count", () => {
    it.each([
        [uk, "y", "року"],
        [uk, "mo", "місяця"],
        [uk, "w", "тижня"],
        [uk, "d", "дня"],
        [uk, "h", "години"],
        [sk, "y", "roka"],
        [sk, "mo", "mesiaca"],
        [sk, "w", "týždňa"],
        [sk, "d", "dňa"],
        [sk, "h", "hodiny"],
    ] as [DurationLanguage, DurationUnitName, string][])("should render 1.5 %#", (language, unit, expected) => {
        expect.assertions(1);

        expect(word(language, unit, 1.5)).toBe(expected);
    });

    it("should keep the integer forms", () => {
        expect.assertions(4);

        expect(word(uk, "y", 2)).toBe("роки");
        expect(word(uk, "d", 5)).toBe("днів");
        expect(word(sk, "y", 2)).toBe("roky");
        expect(word(sk, "d", 5)).toBe("dní");
    });
});

describe("fractional counts follow the cldr category of their fraction digits", () => {
    it.each([
        [hr, "s", 1.1, "sekunda"],
        [hr, "s", 2.21, "sekunda"],
        [hr, "s", 1.2, "sekunde"],
        [hr, "s", 1.5, "sekundi"],
        [hr, "s", 1.11, "sekundi"],
        [hr, "s", 1.13, "sekundi"],
        [hr, "m", 1.5, "minuta"],
        [is, "d", 1.1, "dagur"],
        [is, "d", 1.11, "dagar"],
        [is, "d", 1.5, "dagar"],
        [mk, "d", 2.1, "ден"],
        [mk, "d", 1.11, "дена"],
        [mk, "d", 1.5, "дена"],
        [ar, "s", 103.5, "ثانية"],
        [ar, "s", 103, "ثواني"],
        [ar, "s", 2, "ثانيتان"],
    ] as [DurationLanguage, DurationUnitName, number, string][])("should render case %#", (language, unit, counter, expected) => {
        expect.assertions(1);

        expect(word(language, unit, counter)).toBe(expected);
    });
});

describe("hebrew dual forms", () => {
    it.each([
        [172_800_000, "יומיים"],
        [1_209_600_000, "שבועיים"],
        [5_259_492_000, "חודשיים"],
        [63_113_904_000, "שנתיים"],
        [7_200_000, "שעתיים"],
        [120_000, "שתי דקות"],
        [2000, "שתי שניות"],
        [2, "שתי מילישניות"],
        [7_200_000 + 180_000, "שעתיים, 3 דקות"],
        [86_400_000, "1 יום"],
        [259_200_000, "3 ימים"],
    ] as [number, string][])("should render %d ms as %s", (milliseconds, expected) => {
        expect.assertions(1);

        expect(duration(milliseconds, { language: he, units: ["y", "mo", "w", "d", "h", "m", "s", "ms"] })).toBe(expected);
    });

    it("should hide the count of a dual inside a time adverb", () => {
        expect.assertions(2);

        expect(duration(-172_800_000, { language: he, timeAdverb: true })).toBe("לפני יומיים");
        expect(duration(7_200_000, { language: he, timeAdverb: true })).toBe("בעוד שעתיים");
    });

    it.each(["month", "week", "day", "hour", "minute", "second"] as const)("should match CLDR for 2 %s", (intlUnit) => {
        expect.assertions(1);

        const unit = ({ day: "d", hour: "h", minute: "m", month: "mo", second: "s", week: "w" } as const)[intlUnit];

        expect(word(he, unit, 2)).toBe(new Intl.NumberFormat("he", { style: "unit", unit: intlUnit, unitDisplay: "long" }).format(2));
    });
});

// workerd ships no Welsh CLDR data and formats `cy` in English, which leaves nothing to compare against.
const hasWelshData = new Intl.NumberFormat("cy", { style: "unit", unit: "year", unitDisplay: "long" }).format(2) !== "2 years";

describe.skipIf(!hasWelshData)("welsh mutations after numerals", () => {
    it.each(["year", "month", "week", "day", "hour", "minute", "second", "millisecond"] as const)("should match CLDR for %s", (intlUnit) => {
        expect.hasAssertions();

        const unit = ({ day: "d", hour: "h", millisecond: "ms", minute: "m", month: "mo", second: "s", week: "w", year: "y" } as const)[intlUnit];
        const format = new Intl.NumberFormat("cy", { style: "unit", unit: intlUnit, unitDisplay: "long" });

        for (const count of [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 20, 1.5]) {
            expect(`${String(count)} ${word(cy, unit, count)}`).toBe(format.format(count));
        }
    });
});
