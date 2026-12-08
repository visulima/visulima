import { describe, expect, it } from "vitest";

import humanizer from "../../src/humanizer";
import { durationLanguage as deDurationLanguage } from "../../src/language/de";

describe(humanizer, () => {
    it("should create an instance that applies the configured options to duration()", () => {
        expect.assertions(1);

        const instance = humanizer({ language: deDurationLanguage, units: ["h", "m"] });

        expect(instance.duration(3_600_000 + 30 * 60_000)).toBe("1 Stunde, 30 Minuten");
    });

    it("should apply the configured language to parseDuration()", () => {
        expect.assertions(1);

        const instance = humanizer({ language: deDurationLanguage });

        expect(instance.parseDuration("2,5 Stunden")).toBe(2.5 * 3_600_000);
    });

    it("should apply the configured conjunction to parseDuration()", () => {
        expect.assertions(2);

        const instance = humanizer({ conjunction: " und ", language: deDurationLanguage });

        const formatted = instance.duration(260_040_000);

        expect(formatted).toBe("3 Tage und 14 Minuten");
        expect(instance.parseDuration(formatted)).toBe(260_040_000);
    });

    it("should parse its own output when a custom decimal is configured", () => {
        expect.assertions(4);

        const english = humanizer({ decimal: ",", units: ["h"] });

        expect(english.duration(5_400_000)).toBe("1,5 hours");
        // en groups with ",", so without the forwarded decimal this read as 15 hours.
        expect(english.parseDuration("1,5 hours")).toBe(5_400_000);

        const german = humanizer({ decimal: ".", language: deDurationLanguage, units: ["h"] });

        expect(german.duration(5_400_000)).toBe("1.5 Stunden");
        expect(german.parseDuration("1.5 Stunden")).toBe(5_400_000);
    });

    it("should parse its own output when custom unitMeasures are configured", () => {
        expect.assertions(2);

        const instance = humanizer({ unitMeasures: { d: 28_800_000, h: 3_600_000, m: 60_000, mo: 2_629_746_000, ms: 1, s: 1000, w: 604_800_000, y: 31_556_952_000 }, units: ["d", "h"] });

        expect(instance.duration(36_000_000)).toBe("1 day, 2 hours");
        expect(instance.parseDuration("1 day, 2 hours")).toBe(36_000_000);
    });

    it("should let per-call overrides win over instance defaults", () => {
        expect.assertions(1);

        const instance = humanizer({ language: deDurationLanguage, units: ["h", "m"] });

        expect(instance.duration(90_000, { units: ["s"] })).toBe("90 Sekunden");
    });

    it("should work without any preconfigured options", () => {
        expect.assertions(2);

        const instance = humanizer();

        expect(instance.duration(60_000)).toBe("1 minute");
        expect(instance.parseDuration("1h")).toBe(3_600_000);
    });
});
