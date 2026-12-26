import ms from "ms";
import { describe, expect, it } from "vitest";

import duration from "../../src/duration";
import { durationLanguage as bnDurationLanguage } from "../../src/language/bn";
import { durationLanguage as caDurationLanguage } from "../../src/language/ca";
import { durationLanguage as ckbDurationLanguage } from "../../src/language/ckb";
import { durationLanguage as cyDurationLanguage } from "../../src/language/cy";
import { durationLanguage as deDurationLanguage } from "../../src/language/de";
import { durationLanguage as enDurationLanguage } from "../../src/language/en";
import { durationLanguage as euDurationLanguage } from "../../src/language/eu";
import { durationLanguage as foDurationLanguage } from "../../src/language/fo";
import { durationLanguage as frDurationLanguage } from "../../src/language/fr";
import { durationLanguage as heDurationLanguage } from "../../src/language/he";
import { durationLanguage as hiDurationLanguage } from "../../src/language/hi";
import { durationLanguage as huDurationLanguage } from "../../src/language/hu";
import { durationLanguage as jaDurationLanguage } from "../../src/language/ja";
import { durationLanguage as koDurationLanguage } from "../../src/language/ko";
import { durationLanguage as kuDurationLanguage } from "../../src/language/ku";
import { durationLanguage as ruDurationLanguage } from "../../src/language/ru";
import { durationLanguage as slDurationLanguage } from "../../src/language/sl";
import { durationLanguage as srLatnDurationLanguage } from "../../src/language/sr_Latn";
import { durationLanguage as taDurationLanguage } from "../../src/language/ta";
import { durationLanguage as teDurationLanguage } from "../../src/language/te";
import { durationLanguage as trDurationLanguage } from "../../src/language/tr";
import { durationLanguage as uzDurationLanguage } from "../../src/language/uz";
import { durationLanguage as uzCyrDurationLanguage } from "../../src/language/uz_CYR";
import { durationLanguage as zhCnDurationLanguage } from "../../src/language/zh_CN";
import { durationLanguage as zhTwDurationLanguage } from "../../src/language/zh_TW";
import parseDuration from "../../src/parse-duration";
import type { DurationDigitReplacements, DurationLanguage, DurationOptions, DurationUnitName, ParseDurationOptions } from "../../src/types";

describe(duration, () => {
    it("should throw a error on invalid input", () => {
        expect.assertions(2);

        // @ts-expect-error - Testing invalid input
        expect(() => duration("foo")).toThrow(TypeError);
        expect(() => duration(Number.NaN)).toThrow(TypeError);
    });

    it("should humanizes English when passed no arguments", () => {
        expect.assertions(1);

        expect(duration(1000)).toBe("1 second");
    });

    it("should humanizes English when passed an empty object", () => {
        expect.assertions(1);

        expect(duration(1000, {})).toBe("1 second");
    });

    it("should change the delimiter", () => {
        expect.assertions(3);

        const options = { delimiter: "+" };

        expect(duration(0, options)).toBe("0 seconds");
        expect(duration(1000, options)).toBe("1 second");
        expect(duration(363_000, options)).toBe("6 minutes+3 seconds");
    });

    it("should change the spacer", () => {
        expect.assertions(3);

        const options = { spacer: " whole " };

        expect(duration(0, options)).toBe("0 whole seconds");
        expect(duration(1000, options)).toBe("1 whole second");
        expect(duration(260_040_000, options)).toBe("3 whole days, 14 whole minutes");
    });

    it("should use a conjunction", () => {
        expect.assertions(4);

        const options = { conjunction: " and " };

        expect(duration(0, options)).toBe("0 seconds");
        expect(duration(1000, options)).toBe("1 second");
        expect(duration(260_040_000, options)).toBe("3 days and 14 minutes");
        expect(duration(10_874_000, options)).toBe("3 hours, 1 minute, and 14 seconds");
    });

    it("should use a conjunction without a serial comma", () => {
        expect.assertions(3);

        const options = {
            conjunction: " & ",
            serialComma: false,
        };

        expect(duration(1000, options)).toBe("1 second");
        expect(duration(260_040_000, options)).toBe("3 days & 14 minutes");
        expect(duration(10_874_000, options)).toBe("3 hours, 1 minute & 14 seconds");
    });

    it("should change the units", () => {
        expect.assertions(3);

        const options = { units: ["d"] as DurationUnitName[] };

        expect(duration(0, options)).toBe("0 days");
        expect(duration(ms("6h"), options)).toBe("0.25 days");
        expect(duration(ms("7d"), options)).toBe("7 days");
    });

    it("should throw a TypeError when units is an empty array", () => {
        expect.assertions(1);

        // Upstream humanize-duration renders "0 undefined" here; there is no unit to render.
        expect(() => duration(1000, { units: [] as DurationUnitName[] })).toThrow(new TypeError("The `units` option must contain at least one unit."));
    });

    it("should not prefix a time adverb when the duration is zero", () => {
        expect.assertions(1);

        expect(duration(0, { timeAdverb: true })).toBe("0 seconds");
    });

    it("should round each unit without bubbling up when the carry is zero", () => {
        expect.assertions(1);

        expect(duration(3_661_000, { round: true, units: ["h", "m", "s"] as DurationUnitName[] })).toBe("1 hour, 1 minute, 1 second");
    });

    it("should overwrite the unit measures in the initializer", () => {
        expect.assertions(4);

        const options = {
            unitMeasures: {
                d: 28_800_000,
                h: 3_600_000,
                m: 60_000,
                mo: 864_000_000,
                ms: 1,
                s: 1000,
                w: 144_000_000,
                y: 10_512_000_000,
            },
        };

        expect(duration(1000, options)).toBe("1 second");
        expect(duration(3_600_000, options)).toBe("1 hour");
        expect(duration(28_800_000, options)).toBe("1 day");
        expect(duration(144_000_000, options)).toBe("1 week");
    });

    it("should change the decimal", () => {
        expect.assertions(2);

        const options = {
            decimal: "what",
            units: ["s"] as DurationUnitName[],
        };

        expect(duration(1234, options)).toBe("1what234 seconds");
        expect(
            duration(1234, {
                decimal: "!!",
            }),
        ).toBe("1!!234 seconds");
    });

    it("should do simple rounding", () => {
        expect.assertions(9);

        const options = { round: true };

        expect(duration(0, options)).toBe("0 seconds");
        expect(duration(499, options)).toBe("0 seconds");
        expect(duration(500, options)).toBe("1 second");
        expect(duration(1000, options)).toBe("1 second");
        expect(duration(1499, options)).toBe("1 second");
        expect(duration(1500, options)).toBe("2 seconds");
        expect(duration(1500, options)).toBe("2 seconds");
        expect(duration(121_499, options)).toBe("2 minutes, 1 second");
        expect(duration(121_500, options)).toBe("2 minutes, 2 seconds");
    });

    it("should do rounding with the \"units\" option", () => {
        expect.assertions(4);

        expect(duration(86_364_000, { round: true, units: ["y", "mo", "w", "d", "h"] })).toBe("1 day");
        expect(duration(1_209_564_000, { round: true, units: ["y", "mo", "w", "d", "h"] })).toBe("2 weeks");
        expect(duration(3_692_055_438_000, { round: true, units: ["y", "mo"] })).toBe("117 years");
        expect(duration(3_692_055_438_001, { round: true, units: ["y", "mo", "w", "d", "h", "m"] })).toBe(
            "116 years, 11 months, 4 weeks, 1 day, 4 hours, 30 minutes",
        );
    });

    it("should do rounding with the \"largest\" option", () => {
        expect.assertions(4);

        const options = { round: true, units: ["y", "mo", "w", "d", "h", "m", "s"] as DurationUnitName[] };

        expect(duration(3_692_055_438_000, { largest: 1, ...options })).toBe("117 years");
        expect(duration(3_692_055_438_000, { largest: 2, ...options })).toBe("117 years");
        expect(duration(3_692_055_438_001, { largest: 100, ...options })).toBe("116 years, 11 months, 4 weeks, 1 day, 4 hours, 30 minutes");
        expect(duration(2_838_550, { largest: 3, round: true })).toBe("47 minutes, 19 seconds");
    });

    it("should keep every digit of large counts when truncating decimals", () => {
        expect.assertions(4);

        // Float spacing near 1 must not round these up.
        expect(duration(9_999_999_999_999_996, { maxDecimalPoints: 2, units: ["s"] })).toBe("9999999999999.99 seconds");
        expect(duration(90_000_000_000_000.94, { maxDecimalPoints: 0, units: ["ms"] })).toBe("90000000000000 milliseconds");

        expect(duration(1_234_567_890_123_456, { maxDecimalPoints: 3, units: ["s"] })).toBe("1234567890123.456 seconds");
        expect(duration(1_234_567_890_123_456, { maxDecimalPoints: 2, units: ["s"] })).toBe("1234567890123.45 seconds");
    });

    it("should do rounding with the \"maxDecimalPoints\" option", () => {
        expect.assertions(8);

        expect(duration(8123.456_789, { maxDecimalPoints: 2 })).toBe("8.12 seconds");
        expect(duration(8123.456_789, { maxDecimalPoints: 3 })).toBe("8.123 seconds");
        expect(duration(8000, { maxDecimalPoints: 3 })).toBe("8 seconds");
        expect(duration(8123.45, { maxDecimalPoints: 6 })).toBe("8.12345 seconds");
        expect(duration(8000, { maxDecimalPoints: 6 })).toBe("8 seconds");
        expect(duration(7123.456, { maxDecimalPoints: 0 })).toBe("7 seconds");
        expect(duration(7999, { maxDecimalPoints: 2 })).toBe("7.99 seconds");
        expect(duration(7999, { maxDecimalPoints: 3 })).toBe("7.999 seconds");
    });

    it("should truncate counts below the printable precision instead of corrupting them (regression)", () => {
        expect.assertions(2);

        // The count for these inputs is exponential (e.g. 1e-10) once broken down;
        // the old regex truncation matched only the leading mantissa digit and
        // rendered "1 seconds", wrong by ten orders of magnitude.
        expect(duration(1e-7, { maxDecimalPoints: 2 })).toBe("0 seconds");
        expect(duration(1e-7, { maxDecimalPoints: 2, units: ["ms"] })).toBe("0 milliseconds");
    });

    it("should ask for the largest units", () => {
        expect.assertions(6);

        const options = { largest: 2 };

        expect(duration(0, options)).toBe("0 seconds");
        expect(duration(1000, options)).toBe("1 second");
        expect(duration(2000, options)).toBe("2 seconds");
        expect(duration(540_360_012, options)).toBe("6 days, 6.100003333333333 hours");
        expect(duration(540_360_012, { largest: 3 })).toBe("6 days, 6 hours, 6.0002 minutes");
        expect(duration(540_360_012, { largest: 100 })).toBe("6 days, 6 hours, 6 minutes, 0.012 seconds");
    });

    it("should overwrite an existing language", () => {
        expect.assertions(3);

        const language: DurationLanguage = {
            d: () => "d",
            delimiter: "--",
            future: "",
            h: () => "h",
            m: () => "m",
            mo: () => "mo",
            ms: () => "ms",
            past: "",
            s: () => "s",
            w: () => "w",
            y: () => "y",
        };

        expect(duration(1000, { language })).toBe("1 s");
        expect(duration(61_000, { language })).toBe("1 m--1 s");

        expect(duration(61_000, { delimiter: "&&", language })).toBe("1 m&&1 s");
    });

    it("should uses \".\" as a fallback for a missing decimal", () => {
        expect.assertions(2);

        const options = {
            language: {
                d: () => "d",
                future: "",
                h: () => "h",
                m: () => "m",
                mo: () => "mo",
                ms: () => "ms",
                past: "",
                s: () => "s",
                w: () => "w",
                y: () => "y",
            },
        };

        expect(duration(71_750, options)).toBe("1 m, 11.75 s");
        expect(duration(71_750, { decimal: "!", ...options })).toBe("1 m, 11!75 s");
    });

    it("accepts negative durations using the option timeAdverb", () => {
        expect.assertions(3);

        expect(duration(363_000, { timeAdverb: true })).toBe("in 6 minutes, 3 seconds");
        expect(duration(-363_000, { timeAdverb: true })).toBe("6 minutes, 3 seconds ago");
        expect(duration(-363_000, { language: trDurationLanguage, timeAdverb: true })).toBe("6 dakika, 3 saniye önce");
    });

    it("passes the time adverb to unit word functions so they can return the governed case", () => {
        expect.assertions(4);

        const calls: unknown[] = [];
        const language: DurationLanguage = {
            ...deDurationLanguage,
            d: (counter, timeAdverb) => {
                calls.push(timeAdverb);

                return timeAdverb === undefined ? "day" : `day-${timeAdverb}`;
            },
        };

        expect(duration(-172_800_000, { language, timeAdverb: true, units: ["d"] })).toBe("vor 2 day-past");
        expect(duration(172_800_000, { language, timeAdverb: true, units: ["d"] })).toBe("in 2 day-future");
        expect(duration(172_800_000, { language, units: ["d"] })).toBe("2 day");
        expect(calls).toStrictEqual(["past", "future", undefined]);
    });

    it("renders the nominative when the language has no template for the direction", () => {
        expect.assertions(1);

        const language: DurationLanguage = { ...deDurationLanguage, past: undefined };

        expect(duration(-172_800_000, { language, timeAdverb: true, units: ["d"] })).toBe("2 Tage");
    });

    it("keeps custom languages whose unit functions take only the count working", () => {
        expect.assertions(1);

        const language: DurationLanguage = {
            ...deDurationLanguage,
            d: (counter: number) => {
                if (counter === 1) {
                    return "dag";
                }

                return "dagen";
            },
        };

        expect(duration(-172_800_000, { language, timeAdverb: true, units: ["d"] })).toBe("vor 2 dagen");
    });

    it("should replace digits", () => {
        expect.assertions(1);

        const options = {
            digitReplacements: ["Zero", "One", "Two", "Three", "UNUSED", "UNUSED", "UNUSED", "UNUSED", "UNUSED", "UNUSED"] as DurationDigitReplacements,
        };

        expect(duration(123, options)).toBe("Zero.OneTwoThree seconds");
    });

    it.todo.each([
        [
            Number.MAX_VALUE,
            "5700447535712568547083700427941645003808085225292279557374304680873482979681895890593452082909683139015032646149857723394516742095667500822861020052921074432454921864096959420926519725467567456931340929884912090099277441972878147362726992943838905852030073647982034630974035871792165820638724934142y 218d 8h 8m 48s",
        ],
        [
            BigInt(Number.MAX_VALUE),
            "5700447535712568836077099940756733789893155997141203595856084373514626483384973958669126034778249561502424497511237394223564222694364034207523704550467323597984839883832803211448677387442583997465622415920063861691545637902816557209722493636863373550063350653353143175061459195234630260059944318435y 207d 22h 14m 18.3s",
        ],
        [
            0n
            // 1ms
            + 1n
            // 2s
            + 2n * 1000n
            // 3m
            + 3n * 1000n * 60n
            // 4h
            + 4n * 1000n * 60n * 60n
            // Days
            + BigInt(Number.MAX_VALUE) * 1000n * 60n * 60n * 24n,
            "492518667085565947437061434881381799446768678152999990681965689871663728164461750029012489404840762113809476584970910860915948840793052555530048073160376758865890165963154197469165726275039257381029776735493517650149543114803350542920023450224995474725473496449711570325310074468272054469179189112833218790y 18d 4h 3m 2s",
        ],
    ])("should handle (%s) Big numbers", (input, expected) => {
        expect.assertions(1);

        expect(duration(input, { units: ["y", "mo", "w", "d", "h", "m", "s"] as DurationUnitName[] })).toStrictEqual(expected);
    });

    it("should handle rounding with the \"largest\" option without truncating the largest units", () => {
        expect.assertions(6);

        const options = { largest: 2, round: true };

        expect(duration(739_160_000, options)).toBe("1 week, 2 days");
        expect(duration(739_160_000, options)).toBe("1 week, 2 days");
        expect(duration(7_199_000, options)).toBe("2 hours");
        expect(duration(7_199_000, { largest: 3, round: true })).toBe("1 hour, 59 minutes, 59 seconds");
        expect(duration(7_201_000, { largest: 1, round: true })).toBe("2 hours");
        expect(duration(7_201_000, { largest: 3, round: true })).toBe("2 hours, 1 second");
    });

    it("does not throw when passing Infinity", () => {
        expect.assertions(3);

        const options = { units: ["y", "mo", "w", "d", "h", "m", "s"] as DurationUnitName[] };

        expect(duration(Number.POSITIVE_INFINITY, { maxDecimalPoints: 2, ...options })).toBe("Infinity years");
        expect(duration(Number.NEGATIVE_INFINITY, { maxDecimalPoints: 2, ...options })).toBe("Infinity years");

        expect(duration(Number.POSITIVE_INFINITY, { maxDecimalPoints: 2, units: ["h", "m"] })).toBe("Infinity hours");
    });

    it("can return floating point result with the \"maxDecimalPoint\" and the \"largest\" options", () => {
        expect.assertions(11);

        expect(duration(8123.456_789, { largest: 1, maxDecimalPoints: 1, round: false })).toBe("8.1 seconds");
        expect(duration(80_000, { largest: 1, maxDecimalPoints: 1, round: false })).toBe("1.3 minutes");
        expect(duration(450_000, { largest: 1, maxDecimalPoints: 1, round: false })).toBe("7.5 minutes");
        expect(duration(540_360_012, { largest: 2, maxDecimalPoints: 1, round: false })).toBe("6 days, 6.1 hours");

        expect(duration(8123.456_789, { largest: 1, maxDecimalPoints: 2, round: false })).toBe("8.12 seconds");
        expect(duration(80_000, { largest: 1, maxDecimalPoints: 2, round: false })).toBe("1.33 minutes");
        expect(duration(450_000, { largest: 1, maxDecimalPoints: 2, round: false })).toBe("7.5 minutes");
        expect(duration(540_360_012, { largest: 2, maxDecimalPoints: 2, round: false })).toBe("6 days, 6.1 hours");

        const options = { units: ["y", "mo", "w", "d", "h", "m", "s"] as DurationUnitName[] };

        expect(duration(3_692_131_038_000, { largest: 6, maxDecimalPoints: 2, round: false, ...options })).toBe(
            "116 years, 11 months, 4 weeks, 2 days, 1 hour, 30 minutes",
        );
        expect(duration(3_692_131_200_001, { largest: 6, maxDecimalPoints: 0, round: false, ...options })).toBe(
            "116 years, 11 months, 4 weeks, 2 days, 1 hour, 32 minutes",
        );
        expect(duration(3_692_131_200_001, { largest: 6, maxDecimalPoints: 7, round: false, ...options })).toBe(
            "116 years, 11 months, 4 weeks, 2 days, 1 hour, 32.7000166 minutes",
        );
    });

    it("can return floating point result with the \"maxDecimalPoint\", \"largest\" and \"units\" options", () => {
        expect.assertions(3);

        const options = { maxDecimalPoints: 1, round: false, units: ["h", "m"] as DurationUnitName[] };

        expect(duration(5_400_000, { largest: 1, ...options })).toBe("1.5 hours");
        expect(duration(5_400_001, { largest: 1, ...options })).toBe("1.5 hours");
        expect(duration(5_400_001, { largest: 2, ...options })).toBe("1 hour, 30 minutes");
    });

    it("should hide units truncated to 0 with the \"maxDecimalPoints\" option", () => {
        expect.assertions(3);

        const units: DurationUnitName[] = ["h", "m"];

        expect(duration(3_600_100, { maxDecimalPoints: 1, units })).toBe("1 hour");
        expect(duration(3_603_000, { maxDecimalPoints: 2, units })).toBe("1 hour, 0.05 minutes");
        expect(duration(100, { maxDecimalPoints: 1, units: ["m"] })).toBe("0 minutes");
    });

    it("should keep the time adverb when every piece truncates to 0", () => {
        expect.assertions(4);

        expect(duration(100, { maxDecimalPoints: 1, timeAdverb: true, units: ["m"] })).toBe("in 0 minutes");
        expect(duration(-100, { maxDecimalPoints: 1, timeAdverb: true, units: ["m"] })).toBe("0 minutes ago");
        expect(duration(-400, { maxDecimalPoints: 0, timeAdverb: true })).toBe("0 seconds ago");
        expect(duration(0, { maxDecimalPoints: 0, timeAdverb: true })).toBe("0 seconds");
    });

    it("should pluralize based on the count rendered by the \"maxDecimalPoints\" option", () => {
        expect.assertions(5);

        expect(duration(1500, { maxDecimalPoints: 0 })).toBe("1 second");
        expect(duration(1005, { maxDecimalPoints: 0 })).toBe("1 second");
        expect(duration(2500, { maxDecimalPoints: 0 })).toBe("2 seconds");
        expect(duration(2500, { maxDecimalPoints: 2 })).toBe("2.5 seconds");
        expect(duration(1500, { language: deDurationLanguage, maxDecimalPoints: 0 })).toBe("1 Sekunde");
    });

    it("should insert a decimal separator literally", () => {
        expect.assertions(10);

        for (const decimal of ["!!", "$$", "$&", "$`", "$'"]) {
            expect(duration(1250, { decimal })).toBe(`1${decimal}25 seconds`);
            expect(duration(1000, { decimal })).toBe("1 second");
        }
    });

    it("should insert a decimal separator literally inside a time adverb", () => {
        expect.assertions(10);

        for (const decimal of ["!!", "$$", "$&", "$`", "$'"]) {
            expect(duration(1250, { decimal, timeAdverb: true })).toBe(`in 1${decimal}25 seconds`);
            expect(duration(-1250, { decimal, timeAdverb: true })).toBe(`1${decimal}25 seconds ago`);
        }
    });

    it("should keep exponent characters when replacing digits", () => {
        expect.assertions(1);

        const digitReplacements = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as DurationDigitReplacements;

        expect(duration(1.15e24, { digitReplacements, units: ["s"] })).toBe("1.15e+21 seconds");
    });

    it("should round half a month up when folding smaller units into months", () => {
        expect.assertions(3);

        const options: DurationOptions = { largest: 1, round: true, units: ["mo", "w", "d", "h"] };

        expect(duration(11_833_857_000 - 1, options)).toBe("4 months");
        expect(duration(11_833_857_000, options)).toBe("5 months");
        expect(duration(11_833_857_000 + 1, options)).toBe("5 months");
    });

    it("should not lose a decimal step to float noise when collapsing pieces with \"largest\" (regression)", () => {
        expect.assertions(2);

        // 1 h 34 min 12 s summed as 1 + 34/60 + 12/3600 lands one ulp below 1.57.
        expect(duration(5_652_000, { largest: 1, maxDecimalPoints: 2, round: false, units: ["h", "m", "s"] })).toBe("1.57 hours");
        expect(duration(5_652_000, { largest: 1, maxDecimalPoints: 1, round: false, units: ["h", "m", "s"] })).toBe("1.5 hours");
    });

    it("should truncate a genuine fraction just below an integer instead of rounding it up", () => {
        expect.assertions(2);

        expect(duration(9_999_999_999_999.998, { maxDecimalPoints: 0, units: ["ms"] })).toBe("9999999999999 milliseconds");
        expect(duration(9_999_999_999_999.998, { largest: 1, maxDecimalPoints: 0, round: false, units: ["s", "ms"] })).toBe("9999999999 seconds");
    });

    it("should accept a maxDecimalPoints above 100", () => {
        expect.assertions(2);

        expect(duration(1500, { maxDecimalPoints: 101, units: ["s"] })).toBe("1.5 seconds");
        expect(duration(1.5, { maxDecimalPoints: 101, units: ["ms"] })).toBe("1.5 milliseconds");
    });
});

describe(parseDuration, () => {
    it("should parse basic time units", () => {
        expect.assertions(8);

        expect(parseDuration("1ms")).toBe(1);
        expect(parseDuration("1s")).toBe(1000);
        expect(parseDuration("1m")).toBe(60_000);
        expect(parseDuration("1h")).toBe(3_600_000);
        expect(parseDuration("1d")).toBe(86_400_000);
        expect(parseDuration("1w")).toBe(604_800_000);
        expect(parseDuration("1mo")).toBe(2_629_746_000); // Approx 30.44 days
        expect(parseDuration("1y")).toBe(31_556_952_000); // Approx 365.24 days
    });

    it("should parse unit aliases", () => {
        expect.assertions(12);

        expect(parseDuration("1 second")).toBe(1000);
        expect(parseDuration("1 minute")).toBe(60_000);
        expect(parseDuration("1 hour")).toBe(3_600_000);
        expect(parseDuration("1 day")).toBe(86_400_000);
        expect(parseDuration("1 week")).toBe(604_800_000);
        expect(parseDuration("1 month")).toBe(2_629_746_000);
        expect(parseDuration("1 year")).toBe(31_556_952_000);
        expect(parseDuration("1 yr")).toBe(31_556_952_000);
        expect(parseDuration("1 hr")).toBe(3_600_000);
        expect(parseDuration("1 min")).toBe(60_000);
        expect(parseDuration("1 sec")).toBe(1000);
        expect(parseDuration("1 millisecond")).toBe(1);
    });

    // Plural units
    it("should parse plural units", () => {
        expect.assertions(15);

        expect(parseDuration("2ms")).toBe(2);
        expect(parseDuration("2s")).toBe(2000);
        expect(parseDuration("2m")).toBe(120_000);
        expect(parseDuration("2h")).toBe(7_200_000);
        expect(parseDuration("2d")).toBe(172_800_000);
        expect(parseDuration("2w")).toBe(1_209_600_000);
        expect(parseDuration("2mo")).toBe(5_259_492_000);
        expect(parseDuration("2y")).toBe(63_113_904_000);
        expect(parseDuration("2 seconds")).toBe(2000);
        expect(parseDuration("2 minutes")).toBe(120_000);
        expect(parseDuration("2 hours")).toBe(7_200_000);
        expect(parseDuration("2 days")).toBe(172_800_000);
        expect(parseDuration("2 weeks")).toBe(1_209_600_000);
        expect(parseDuration("2 months")).toBe(5_259_492_000);
        expect(parseDuration("2 years")).toBe(63_113_904_000);
    });

    it("should parse compound expressions", () => {
        expect.assertions(4);

        expect(parseDuration("1hr 20mins")).toBe(3_600_000 + 20 * 60_000); // 4_800_000
        expect(parseDuration("1 hr 20 mins")).toBe(3_600_000 + 20 * 60_000); // 4_800_000
        expect(parseDuration("1d 5h 30m")).toBe(86_400_000 + 5 * 3_600_000 + 30 * 60_000); // 106_200_000
        expect(parseDuration("1 week 2 days")).toBe(604_800_000 + 2 * 86_400_000); // 777_600_000
    });

    // Youtube format
    it("should parse youtube format", () => {
        expect.assertions(9);

        expect(parseDuration("1h20m0s")).toBe(3_600_000 + 20 * 60_000); // 4_800_000
        expect(parseDuration("5m30s")).toBe(5 * 60_000 + 30 * 1000); // 330_000
        expect(parseDuration("25s")).toBe(25_000);
        expect(parseDuration("25", { defaultUnit: "s" })).toBe(25_000); // Added defaultUnit
        expect(parseDuration("25 seconds")).toBe(25_000);

        expect(parseDuration("1:25")).toBe(85_000);
        expect(parseDuration("1:25:00")).toBe(5_100_000);
        expect(parseDuration("PT25S")).toBe(25_000);
        expect(parseDuration("PT1H25M30S")).toBe(5_130_000);
    });

    // Comma separated numbers
    it("should parse numbers with standard English separators", () => {
        expect.assertions(4);

        expect(parseDuration("2.5s")).toBe(2.5 * 1000); // 2500
        expect(parseDuration("1.5h")).toBe(1.5 * 3_600_000); // 5_400_000
        expect(parseDuration("100.5ms")).toBe(100.5);
        expect(parseDuration("1,000.5s")).toBe(1000.5 * 1000); // 1000500 (Comma thousands)
    });

    it("should ignore noisy input", () => {
        expect.assertions(3);

        expect(parseDuration("duration: 1h:20min")).toBeUndefined();
        expect(parseDuration("wait 500ms please")).toBeUndefined();
        expect(parseDuration("approximately 2 hours")).toBeUndefined();
    });

    it("should parse negative durations", () => {
        expect.assertions(4);

        // A leading minus negates the whole compound duration.
        expect(parseDuration("-1hr 40mins")).toBe(-(3_600_000 + 40 * 60_000));
        expect(parseDuration("-1h")).toBe(-3_600_000);
        expect(parseDuration("- 5 seconds")).toBeUndefined();
        expect(parseDuration("-1.5d")).toBe(-1.5 * 86_400_000); // -129_600_000
    });

    it("should use the default unit if no unit is specified", () => {
        expect.assertions(5);

        expect(parseDuration("100")).toBe(100); // Default is 'ms'
        // Pass defaultUnit via options object
        expect(parseDuration("100", { defaultUnit: "s" })).toBe(100 * 1000); // 100_000
        expect(parseDuration("5", { defaultUnit: "m" })).toBe(5 * 60_000); // 300_000
        expect(parseDuration("-10", { defaultUnit: "h" })).toBe(-10 * 3_600_000); // -36_000_000
        expect(parseDuration("1.5", { defaultUnit: "d" })).toBe(1.5 * 86_400_000); // 129_600_000
    });

    // Invalid input
    it("should return undefined for invalid input", () => {
        expect.assertions(8);

        expect(parseDuration("")).toBeUndefined();
        expect(parseDuration("abc")).toBeUndefined();
        expect(parseDuration("100 units")).toBeUndefined(); // 'units' is not a valid unit
        expect(parseDuration("1h 20m blah")).toBeUndefined(); // Extra non-numeric characters after valid parsing
        expect(parseDuration(null as unknown)).toBeUndefined(); // Use unknown instead of any
        expect(parseDuration(undefined as unknown)).toBeUndefined(); // Use unknown instead of any
        expect(parseDuration(123 as unknown)).toBeUndefined(); // Use unknown instead of any
        expect(parseDuration({})).toBeUndefined();
    });

    // Edge cases
    it("should handle edge cases", () => {
        expect.assertions(9);

        expect(parseDuration("0s")).toBe(0);
        expect(parseDuration("0")).toBe(0); // Handled by default unit logic
        expect(parseDuration("-0ms")).toBe(0);
        expect(parseDuration("1.s")).toBeUndefined(); // Invalid format
        expect(parseDuration(".5s")).toBe(0.5 * 1000); // 500
        expect(parseDuration("1.")).toBeUndefined(); // Invalid number format for default unit logic
        expect(parseDuration(".", { defaultUnit: "s" })).toBeUndefined(); // Just a dot is not a number
        expect(parseDuration("1.2.3s")).toBeUndefined(); // Invalid number format
        expect(parseDuration("5. ms")).toBeUndefined(); // Invalid number format "5."
    });

    it("should fall back to default separators and the english unit map when the language omits them", () => {
        expect.assertions(2);

        const minimalLanguage: DurationLanguage = {
            d: "d",
            future: "in %s",
            h: "h",
            m: "m",
            mo: "mo",
            ms: "ms",
            past: "%s ago",
            s: "s",
            w: "w",
            y: "y",
        };

        expect(parseDuration("1h", { language: minimalLanguage })).toBe(3_600_000);
        expect(parseDuration("1.5h", { language: minimalLanguage })).toBe(5_400_000);
    });

    it("should honour a language-specific decimal and group separator", () => {
        expect.assertions(2);

        expect(parseDuration("2,5 Stunden", { language: deDurationLanguage })).toBe(2.5 * 3_600_000);
        expect(parseDuration("1.000,5 s", { language: deDurationLanguage })).toBe(1000.5 * 1000);
    });

    it("should parse a bare localized number against the default unit (regression)", () => {
        expect.assertions(4);

        // The numeric fast path previously tested the raw input, so localized
        // plain numbers (comma decimal, grouped) fell through and returned
        // undefined even though the unit-suffixed forms parsed fine.
        expect(parseDuration("1,5", { language: deDurationLanguage })).toBe(1.5);
        expect(parseDuration("2,5", { defaultUnit: "s", language: deDurationLanguage })).toBe(2.5 * 1000);
        expect(parseDuration("1,000", { defaultUnit: "s" })).toBe(1000 * 1000);
        expect(parseDuration("1_000", { defaultUnit: "s" })).toBe(1000 * 1000);
    });

    it("should convert every comma-decimal value with a localized separator (regression)", () => {
        expect.assertions(2);

        // Previously only the first comma was converted, so the second value was
        // treated as inter-match noise (and silently dropped instead of summed).
        expect(parseDuration("1,5 stunden 2,5 minuten", { language: deDurationLanguage })).toBe(1.5 * 3_600_000 + 2.5 * 60_000);
        expect(parseDuration("0,5 tage 0,25 stunden", { language: deDurationLanguage })).toBe(0.5 * 86_400_000 + 0.25 * 3_600_000);
    });

    it("should read a dual that stands without its count", () => {
        expect.assertions(5);

        const options = { language: heDurationLanguage };

        expect(parseDuration("יומיים", options)).toBe(172_800_000);
        expect(parseDuration("שתי דקות", options)).toBe(120_000);
        expect(parseDuration("שעתיים, 3 דקות", options)).toBe(7_380_000);
        expect(parseDuration("2 ימים", options)).toBe(172_800_000);
        expect(parseDuration(`2${" ".repeat(12)}יומיים`, options)).toBe(172_800_000);
    });

    it("should read the conventional Turkish unit abbreviations", () => {
        expect.assertions(8);

        const options = { language: trDurationLanguage };

        expect(parseDuration("5 s", options)).toBe(18_000_000);
        expect(parseDuration("5 sn", options)).toBe(5000);
        expect(parseDuration("2 sa", options)).toBe(7_200_000);
        expect(parseDuration("3 dk", options)).toBe(180_000);
        expect(parseDuration("1 h", options)).toBe(604_800_000);
        expect(parseDuration("1 hf", options)).toBe(604_800_000);
        expect(parseDuration("4 msn", options)).toBe(4);
        expect(parseDuration("1 sa 30 dk 15 sn", options)).toBe(5_415_000);
    });

    it("should strip group separators only from a validly grouped number (regression)", () => {
        expect.assertions(5);

        // Indian grouping: the last group has three digits, earlier ones two.
        expect(parseDuration("1,00,000 सेकंड", { language: hiDurationLanguage })).toBe(100_000 * 1000);
        expect(parseDuration("1,23,456 सेकंड", { language: hiDurationLanguage })).toBe(123_456 * 1000);
        expect(parseDuration("1.500.000 Sekunden", { language: deDurationLanguage })).toBe(1_500_000 * 1000);
        expect(parseDuration("1.500,5 Sekunden", { language: deDurationLanguage })).toBe(1500.5 * 1000);
        // "1.5" is not a grouped number in de, so it is never read as 15.
        expect(parseDuration("1.5 Stunden", { language: deDurationLanguage })).toBeUndefined();
    });

    it("should round-trip Serbian-Latin unit names via its unitMap (regression)", () => {
        expect.assertions(3);

        // sr_Latn previously shipped no unitMap and silently fell back to the
        // English unit names, so its own formatted output could not be parsed.
        expect(parseDuration("2 sata", { language: srLatnDurationLanguage })).toBe(2 * 3_600_000);
        expect(parseDuration("3 dana", { language: srLatnDurationLanguage })).toBe(3 * 86_400_000);
        expect(parseDuration(duration(5 * 60_000, { language: srLatnDurationLanguage }), { language: srLatnDurationLanguage })).toBe(5 * 60_000);
    });

    it.each([
        ["bn", bnDurationLanguage, "5 ঘণ্টা", 18_000_000],
        ["bn", bnDurationLanguage, "5 ঘন্টা", 18_000_000],
        ["ca", caDurationLanguage, "5 mil·lisegons", 5],
        ["ca", caDurationLanguage, "5 milisegons", 5],
        ["ckb", ckbDurationLanguage, "5 کاژێر", 18_000_000],
        ["cy", cyDurationLanguage, "1 flwyddyn", 31_556_952_000],
        ["cy", cyDurationLanguage, "5 blynedd", 157_784_760_000],
        ["cy", cyDurationLanguage, "10 mlynedd", 315_569_520_000],
        ["fo", foDurationLanguage, "5 sekundir", 5000],
        ["fo", foDurationLanguage, "5 millisekundir", 5],
        ["he", heDurationLanguage, "1 מילישנייה", 1],
        ["ko", koDurationLanguage, "5 밀리초", 5],
        ["ko", koDurationLanguage, "5 밀리 초", 5],
        ["ku", kuDurationLanguage, "5 mîlîçirk", 5],
        ["ru", ruDurationLanguage, "5 с", 5000],
        ["ru", ruDurationLanguage, "5 c", 5000],
        ["sl", slDurationLanguage, "2 dneva", 172_800_000],
        ["ta", taDurationLanguage, "1 ஆண்டு", 31_556_952_000],
        ["ta", taDurationLanguage, "1 வருடம்", 31_556_952_000],
        ["ta", taDurationLanguage, "1 மணி", 3_600_000],
        ["ta", taDurationLanguage, "5 மில்லிவிநாடிகள்", 5],
        ["ta", taDurationLanguage, "5 மில்லி விநாடிகள்", 5],
        ["te", teDurationLanguage, "5 సంవత్సరాలు", 157_784_760_000],
        ["te", teDurationLanguage, "5 సంవత్సరాల", 157_784_760_000],
        ["te", teDurationLanguage, "5 నెలలు", 13_148_730_000],
        ["te", teDurationLanguage, "5 నెలల", 13_148_730_000],
        ["te", teDurationLanguage, "1 మిల్లీసెకను", 1],
        ["te", teDurationLanguage, "1 మిల్లీసెకన్", 1],
        ["uz", uzDurationLanguage, "5 s", 5000],
        ["uzCyr", uzCyrDurationLanguage, "5 с", 18_000_000],
        ["uzCyr", uzCyrDurationLanguage, "5 сек", 5000],
        ["zhCn", zhCnDurationLanguage, "2 分钟", 120_000],
        ["zhCn", zhCnDurationLanguage, "2 分", 120_000],
        ["zhTw", zhTwDurationLanguage, "2 週", 1_209_600_000],
        ["zhTw", zhTwDurationLanguage, "2 周", 1_209_600_000],
    ] as [string, DurationLanguage, string, number][])("should parse current and former %s unit spellings (%s)", (_code, language, input, expected) => {
        expect.assertions(1);

        expect(parseDuration(input, { language })).toBe(expected);
    });

    it("should reject non-whitespace noise between two matched units", () => {
        expect.assertions(1);

        expect(parseDuration("1h garbage 2m")).toBeUndefined();
    });

    it("should return undefined for a numeric string when the default unit is unknown", () => {
        expect.assertions(1);

        expect(parseDuration("100", { defaultUnit: "bogus" as DurationUnitName })).toBeUndefined();
    });

    it("should parse partial ISO-8601 durations", () => {
        expect.assertions(3);

        expect(parseDuration("PT1H")).toBe(3_600_000);
        expect(parseDuration("PT30M")).toBe(30 * 60_000);
        expect(parseDuration("PT1H30M")).toBe(3_600_000 + 30 * 60_000);
    });

    it("should parse full ISO-8601 durations with a date part", () => {
        expect.assertions(4);

        expect(parseDuration("P3DT4H")).toBe(3 * 86_400_000 + 4 * 3_600_000);
        expect(parseDuration("P1W")).toBe(604_800_000);
        expect(parseDuration("P1Y2M")).toBe(31_556_952_000 + 2 * 2_629_746_000);
        expect(parseDuration("P1Y2M3W4DT5H6M7S")).toBe(
            31_556_952_000 + 2 * 2_629_746_000 + 3 * 604_800_000 + 4 * 86_400_000 + 5 * 3_600_000 + 6 * 60_000 + 7000,
        );
    });

    it("should parse fractional ISO-8601 seconds", () => {
        expect.assertions(2);

        expect(parseDuration("PT1.5S")).toBe(1500);
        expect(parseDuration("PT0,5S")).toBe(500);
    });

    it("should return undefined for a bare ISO-8601 prefix with no components", () => {
        expect.assertions(2);

        expect(parseDuration("P")).toBeUndefined();
        expect(parseDuration("PT")).toBeUndefined();
    });

    it("should skip a matched unit whose lower-cased form is not in the unit map", () => {
        expect.assertions(2);

        const mixedCaseLanguage: DurationLanguage = {
            d: "d",
            future: "in %s",
            h: "h",
            m: "m",
            mo: "mo",
            ms: "ms",
            past: "%s ago",
            s: "s",
            unitMap: { Hr: "h", min: "m" },
            w: "w",
            y: "y",
        };

        // "Hr" matches the case-insensitive unit regex, but the lower-cased lookup ("hr") misses the "Hr" key.
        expect(parseDuration("1Hr", { language: mixedCaseLanguage })).toBeUndefined();
        // A lower-case key still resolves normally.
        expect(parseDuration("5min", { language: mixedCaseLanguage })).toBe(5 * 60_000);
    });

    it("should accept the \", \" delimiter that duration() emits by default", () => {
        expect.assertions(4);

        expect(parseDuration("6 minutes, 3 seconds")).toBe(363_000);
        expect(parseDuration("1 day, 1 hour, 1 minute, 1.001 seconds")).toBe(90_061_001);
        // The plain-space delimiter keeps working.
        expect(parseDuration("6 minutes 3 seconds")).toBe(363_000);
        // Anything other than whitespace and the delimiter is still noise.
        expect(parseDuration("6 minutes; 3 seconds")).toBeUndefined();
    });

    it("should not read a delimiter comma as a decimal or grouping separator", () => {
        expect.assertions(4);

        // en-US: "," is the group separator, so it must still group inside a number
        // while separating pieces outside of one.
        expect(parseDuration("1,000 seconds, 5 minutes")).toBe(1000 * 1000 + 5 * 60_000);
        // de: "," is the decimal mark and "." the group mark; both stay intact
        // across a delimiter.
        expect(parseDuration("1,5 Stunden, 2,5 Minuten", { language: deDurationLanguage })).toBe(1.5 * 3_600_000 + 2.5 * 60_000);
        expect(parseDuration("1.000,5 Sekunden, 1 Minute", { language: deDurationLanguage })).toBe(1000.5 * 1000 + 60_000);
        // fr: "," is the decimal mark and the group mark is a space.
        expect(parseDuration("1 000 secondes, 1,5 minutes", { language: frDurationLanguage })).toBe(1000 * 1000 + 1.5 * 60_000);
    });

    it("should accept a conjunction only when the same conjunction is passed back", () => {
        expect.assertions(7);

        // `duration()`'s conjunction is caller-supplied and lives in no language
        // pack, so it is not part of the default grammar.
        expect(parseDuration("3 days and 14 minutes")).toBeUndefined();
        expect(parseDuration("3 days and 14 minutes", { conjunction: " and " })).toBe(260_040_000);
        // `serialComma: true` (the `duration()` default) puts a comma in front of
        // the conjunction; `serialComma: false` does not.
        expect(parseDuration("3 hours, 1 minute, and 14 seconds", { conjunction: " and " })).toBe(10_874_000);
        expect(parseDuration("3 hours, 1 minute and 14 seconds", { conjunction: " and " })).toBe(10_874_000);
        // The whitespace padding of the option itself is not significant.
        expect(parseDuration("3 days and 14 minutes", { conjunction: "and" })).toBe(260_040_000);
        // A different conjunction is still noise.
        expect(parseDuration("3 days and 14 minutes", { conjunction: " & " })).toBeUndefined();
        expect(parseDuration("2 jours et 5 heures", { conjunction: " et ", language: frDurationLanguage })).toBe(190_800_000);
    });

    it("should keep rejecting malformed input when a conjunction is configured", () => {
        expect.assertions(5);

        const options: ParseDurationOptions = { conjunction: " and " };

        expect(parseDuration("6 minutes; 3 seconds", options)).toBeUndefined();
        expect(parseDuration("1h garbage 2m", options)).toBeUndefined();
        // A bare unknown word does not become a delimiter just because a
        // conjunction was configured.
        expect(parseDuration("1h or 2m", options)).toBeUndefined();
        // The conjunction is accepted once, and not alongside further noise.
        expect(parseDuration("1h and and 2m", options)).toBeUndefined();
        expect(parseDuration("1h, and, 2m", options)).toBeUndefined();
    });

    it("should not read a conjunction gap as a locale decimal or grouping mark", () => {
        expect.assertions(5);

        // en-US: "," groups inside a number and separates pieces outside of one,
        // including right before the conjunction.
        expect(parseDuration("1,000 seconds, and 5 minutes", { conjunction: " and " })).toBe(1000 * 1000 + 5 * 60_000);
        // de: "," is the decimal mark and "." the group mark; both survive a
        // ", und " gap.
        expect(parseDuration("1,5 Stunden, 2,5 Minuten, und 1 Sekunde", { conjunction: " und ", language: deDurationLanguage })).toBe(
            1.5 * 3_600_000 + 2.5 * 60_000 + 1000,
        );
        expect(parseDuration("1.000,5 Sekunden und 1 Minute", { conjunction: " und ", language: deDurationLanguage })).toBe(1000.5 * 1000 + 60_000);
        // fr: "," is the decimal mark and the group mark is a space, so the
        // spaces around " et " must not be mistaken for a grouping mark.
        expect(parseDuration("1 000 secondes et 1,5 minutes", { conjunction: " et ", language: frDurationLanguage })).toBe(1000 * 1000 + 1.5 * 60_000);
        expect(parseDuration("2 jours, 1 heure, et 1 000 secondes", { conjunction: " et ", language: frDurationLanguage })).toBe(
            2 * 86_400_000 + 3_600_000 + 1000 * 1000,
        );
    });

    it("should read defaultUnit as a canonical unit key regardless of the language", () => {
        expect.assertions(4);

        // The localized unitMap maps words to keys, not keys to keys: tr maps "d"
        // (dakika) to minutes and ja has no "ms" alias at all.
        expect(parseDuration("2", { language: jaDurationLanguage })).toBe(2);
        expect(parseDuration("2", { defaultUnit: "d", language: trDurationLanguage })).toBe(172_800_000);
        expect(parseDuration("2", { defaultUnit: "s", language: trDurationLanguage })).toBe(2000);
        expect(parseDuration("2", { defaultUnit: "h", language: deDurationLanguage })).toBe(7_200_000);
    });

    it("should honour decimal and unitMeasures overrides", () => {
        expect.assertions(7);

        const unitMeasures = { d: 28_800_000, h: 3_600_000, m: 60_000, mo: 2_629_746_000, ms: 1, s: 1000, w: 604_800_000, y: 31_556_952_000 };

        expect(parseDuration("1,5 hours", { decimal: "," })).toBe(5_400_000);
        expect(parseDuration("1.5 Stunden", { decimal: ".", language: deDurationLanguage })).toBe(5_400_000);
        // The override must not leak into calls without it (separator regexes are cached).
        expect(parseDuration("1,000 hours")).toBe(3_600_000_000);
        expect(parseDuration("1,5 Stunden", { language: deDurationLanguage })).toBe(5_400_000);

        expect(parseDuration("2 days", { unitMeasures })).toBe(57_600_000);
        expect(parseDuration("2", { defaultUnit: "d", unitMeasures })).toBe(57_600_000);
        // ISO 8601 designators keep their standard meaning.
        expect(parseDuration("P1D", { unitMeasures })).toBe(86_400_000);
    });

    it("should parse counts duration() renders in exponent notation", () => {
        expect.assertions(6);

        const tiny = duration(1, { units: ["h"] });

        expect(tiny).toBe("2.7777777777777776e-7 hours");
        expect(parseDuration(tiny)).toBeCloseTo(1, 10);
        expect(parseDuration("1.5e3 s")).toBe(1_500_000);
        // eu uses "e" for days and hu for years; the exponent must not be read as a unit.
        expect(parseDuration(duration(1, { language: euDurationLanguage, units: ["h"] }), { language: euDurationLanguage })).toBeCloseTo(1, 10);
        expect(parseDuration(duration(1, { language: huDurationLanguage, units: ["h"] }), { language: huDurationLanguage })).toBeCloseTo(1, 10);
        expect(parseDuration("5e", { language: euDurationLanguage })).toBe(432_000_000);
    });

    it("should read an unsigned exponent glued to the next piece as two pieces", () => {
        expect.assertions(4);

        // eu: "e" = days, "h" = months; hu: "e" = years, "h" = months.
        expect(parseDuration("5e2h", { language: euDurationLanguage })).toBe(5 * 86_400_000 + 2 * 2_629_746_000);
        expect(parseDuration("5e2h", { language: huDurationLanguage })).toBe(5 * 31_556_952_000 + 2 * 2_629_746_000);
        // A signed exponent is unambiguous, since a later piece cannot carry a sign.
        expect(parseDuration("5e-2h", { language: euDurationLanguage })).toBeCloseTo(0.05 * 2_629_746_000, 5);
        expect(parseDuration("5e2 s")).toBe(500_000);
    });

    it("should only treat a group separator followed by three digits as grouping", () => {
        expect.assertions(4);

        // de groups with "." and uses "," as the decimal mark.
        expect(parseDuration("1.500 Sekunden", { language: deDurationLanguage })).toBe(1_500_000);
        expect(parseDuration("1.500.000 Sekunden", { language: deDurationLanguage })).toBe(1_500_000_000);
        expect(parseDuration("1.500,5 Sekunden", { language: deDurationLanguage })).toBe(1_500_500);
        expect(parseDuration("1,5 Stunden", { language: deDurationLanguage })).toBe(5_400_000);
    });

    it.each([
        ["digits", `${"1".repeat(1600)}!`],
        ["digits with a sign", `-${"1".repeat(1600)}!`],
        ["a fraction", `1.${"1".repeat(1600)}!`],
        ["an exponent", `1e+${"1".repeat(1600)}!`],
    ])("should reject %s without a unit in linear time", (_, input) => {
        expect.assertions(2);

        const start = performance.now();

        expect(parseDuration(input)).toBeUndefined();
        expect(performance.now() - start).toBeLessThan(250);
    });

    it.each([
        ["1.5h", 5_400_000],
        [".5h", 1_800_000],
        ["-.5h", -1_800_000],
        ["1h.5m", 3_630_000],
        ["10h", 36_000_000],
        ["1.h", undefined],
        ["1..5h", undefined],
        ["1.2.3h", undefined],
    ])("should read the number of %s", (input, expected) => {
        expect.assertions(1);

        expect(parseDuration(input)).toBe(expected);
    });

    it("should read a number that follows a unit ending in a digit", () => {
        expect.assertions(1);

        expect(parseDuration("1m25h", { language: { ...enDurationLanguage, unitMap: { h: "h", m2: "m" } } })).toBe(18_060_000);
    });

    it("should reject a long malformed grouped number in linear time", () => {
        expect.assertions(3);

        const malformed = `1${",123".repeat(25_000)},1 seconds`;
        const start = performance.now();

        expect(parseDuration(malformed)).toBeUndefined();
        expect(performance.now() - start).toBeLessThan(250);
        // A run is stripped only when it is grouped as a whole.
        expect(parseDuration("1,5,000 seconds")).toBeUndefined();
    });

    it("should reject a dot decimal mark when the decimal mark is not a dot", () => {
        expect.assertions(8);

        // de writes 1.5 hours as "1,5 Stunden"; "1.5" is neither its decimal
        // mark nor valid grouping, so the input is invalid.
        expect(parseDuration("1.5 Stunden", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("1.5", { defaultUnit: "h", language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("1,5 Stunden 2.5 Minuten", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("1.5000 Sekunden", { language: deDurationLanguage })).toBeUndefined();
        // fr groups with a space, so any dot between digits is foreign.
        expect(parseDuration("1.5 heures", { language: frDurationLanguage })).toBeUndefined();
        // A decimal override applies the same rule.
        expect(parseDuration("1.5 hours", { decimal: "," })).toBeUndefined();
        // English keeps "." as its decimal mark.
        expect(parseDuration("1.5 hours")).toBe(5_400_000);
        // ISO 8601 allows either mark in every language.
        expect(parseDuration("PT1.5S", { language: deDurationLanguage })).toBe(1500);
    });

    it("should reject a dot decimal with no digit before it when the decimal mark is not a dot", () => {
        expect.assertions(8);

        expect(parseDuration(".5 Stunden", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("-.5 Stunden", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration(".5", { defaultUnit: "h", language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("1 Stunde .5 Minuten", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration("1 Stunde.5 Minuten", { language: deDurationLanguage })).toBeUndefined();
        expect(parseDuration(".5 hours", { decimal: "," })).toBeUndefined();
        expect(parseDuration(".5 hours")).toBe(1_800_000);
        // ISO 8601 stays exempt.
        expect(parseDuration("PT0.5S", { language: deDurationLanguage })).toBe(500);
    });

    it("should parse a decimal mark that itself contains a dot", () => {
        expect.assertions(6);

        const doubleDot = duration(1500, { decimal: ".." });
        const spaceDot = duration(1500, { decimal: " ." });

        expect(doubleDot).toBe("1..5 seconds");
        expect(parseDuration(doubleDot, { decimal: ".." })).toBe(1500);
        expect(spaceDot).toBe("1 .5 seconds");
        expect(parseDuration(spaceDot, { decimal: " ." })).toBe(1500);
        // A lone dot is still not that mark.
        expect(parseDuration("1.5 hours", { decimal: ".." })).toBeUndefined();
        expect(parseDuration(".5 hours", { decimal: " ." })).toBeUndefined();
    });

    it("should parse exponent counts duration() renders with a comma decimal", () => {
        expect.assertions(4);

        const tiny = duration(1, { language: deDurationLanguage, units: ["h"] });
        const huge = duration(1.5e25, { language: deDurationLanguage, units: ["ms"] });

        expect(tiny).toBe("2,7777777777777776e-7 Stunden");
        expect(parseDuration(tiny, { language: deDurationLanguage })).toBeCloseTo(1, 10);
        expect(huge).toBe("1,5e+25 Millisekunden");
        expect(parseDuration(huge, { language: deDurationLanguage })).toBe(1.5e25);
    });

    it("should not rewrite whole counts when the decimal mark is empty", () => {
        expect.assertions(2);

        expect(parseDuration("15 hours", { decimal: "" })).toBe(54_000_000);
        expect(parseDuration("15", { decimal: "", defaultUnit: "h" })).toBe(54_000_000);
    });

    it("should apply a leading minus sign to the whole duration", () => {
        expect.assertions(3);

        expect(parseDuration("-1 hour, 30 minutes")).toBe(-5_400_000);
        expect(parseDuration("-1h 30m")).toBe(-5_400_000);
        expect(parseDuration("-2 days, 3 hours, 4 minutes")).toBe(-183_840_000);
    });

    it("should reject a sign on any piece but the first", () => {
        expect.assertions(2);

        expect(parseDuration("1h -30m")).toBeUndefined();
        expect(parseDuration("-1h -30m")).toBeUndefined();
    });

    it("should match Turkish units written with an uppercase dotted İ", () => {
        expect.assertions(3);

        expect(parseDuration("1 DAKİKA", { language: trDurationLanguage })).toBe(60_000);
        // The same letter as I + U+0307 COMBINING DOT ABOVE.
        expect(parseDuration("1 DAKI\u0307KA", { language: trDurationLanguage })).toBe(60_000);
        expect(parseDuration("2 SAAT", { language: trDurationLanguage })).toBe(7_200_000);
    });

    it("should fold an uppercase dotted İ in the conjunction like the input", () => {
        expect.assertions(2);

        const formatted = duration(3_660_000, { conjunction: " İLE ", language: trDurationLanguage });

        expect(formatted).toBe("1 saat İLE 1 dakika");
        expect(parseDuration(formatted, { conjunction: " İLE ", language: trDurationLanguage })).toBe(3_660_000);
    });

    describe("round-trip with duration()", () => {
        const roundTripValues = [
            0,
            1,
            500,
            999,
            1000,
            1500,
            59_999,
            60_000,
            363_000,
            3_600_000,
            86_400_000,
            604_800_000,
            90_061_001,
            31_556_952_000,
            1_000_000_000_000,
            Number.MAX_SAFE_INTEGER,
        ];

        const roundTripLanguages: [string, DurationLanguage | undefined][] = [
            ["en-US", undefined],
            ["de-DE", deDurationLanguage],
            ["fr-FR", frDurationLanguage],
        ];

        it.each(roundTripLanguages)("should round-trip duration() output on default options in %s", (_locale, language) => {
            expect.assertions(16);

            for (const milliseconds of roundTripValues) {
                const options = language === undefined ? undefined : { language };

                expect(parseDuration(duration(milliseconds, options), options)).toBe(milliseconds);
            }
        });

        // Values chosen so `duration()` renders two, three and four pieces — the
        // two-piece form joins with the bare conjunction, the longer ones use the
        // delimiter for every gap but the last.
        const conjunctionValues = [260_040_000, 10_874_000, 90_061_001];

        const conjunctionWords: Record<string, string> = {
            "de-DE": " und ",
            "en-US": " and ",
            "fr-FR": " et ",
        };

        it.each(roundTripLanguages)("should round-trip conjunction output with and without a serial comma in %s", (locale, language) => {
            expect.assertions(6);

            const conjunction = conjunctionWords[locale] as string;

            for (const serialComma of [true, false]) {
                for (const milliseconds of conjunctionValues) {
                    const formatOptions: DurationOptions = { conjunction, serialComma };
                    const parseOptions: ParseDurationOptions = { conjunction };

                    if (language !== undefined) {
                        formatOptions.language = language;
                        parseOptions.language = language;
                    }

                    expect(parseDuration(duration(milliseconds, formatOptions), parseOptions)).toBe(milliseconds);
                }
            }
        });
    });
});
