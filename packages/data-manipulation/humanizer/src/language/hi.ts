import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Hindi aliases to standard keys
const hiUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    घं: "h",
    घंटा: "h",
    घंटे: "h",
    दि: "d",
    दिन: "d",
    दिनों: "d",
    दिवस: "d",
    म: "mo",
    महीना: "mo",
    महीने: "mo",
    माह: "mo",
    मि: "m",
    मिनट: "m",
    मिनिट: "m",
    मिलीसेकंड: "ms",
    मिलीसेकेंड: "ms",
    मिसे: "ms",
    व: "y",
    वर्ष: "y",
    वर्षों: "y",
    स: "w",
    सप्ताह: "w",
    साल: "y",
    सालों: "y",
    से: "s",
    सेकंड: "s",
    सेकेंड: "s",
    हफ्ता: "w",
    हफ़्ता: "w",
    // The NFC form of the key above (NFC decomposes U+095E); escaped so no editor normalizes it
    // eslint-disable-next-line @stylistic/quote-props
    "\u0939\u092B\u093C\u094D\u0924\u093E": "w",
    हफ्ते: "w",
    हफ़्ते: "w",
    // The NFC form of the key above
    // eslint-disable-next-line @stylistic/quote-props
    "\u0939\u092B\u093C\u094D\u0924\u0947": "w",
} as const;

// "में" and "पहले" take the oblique case, which turns a singular ending in -ा into -े: "1 महीने में", "1 घंटे पहले"
const unit
    = (singular: string, plural: string, obliqueSingular: string): DurationUnit =>
        (counter, timeAdverb) => {
            if (counter !== 1) {
                return plural;
            }

            return timeAdverb === undefined ? singular : obliqueSingular;
        };

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "साल",
    unit("महीना", "महीने", "महीने"),
    unit("हफ़्ता", "हफ्ते", "हफ़्ते"),
    "दिन",
    unit("घंटा", "घंटे", "घंटे"),
    "मिनट",
    "सेकंड",
    "मिलीसेकंड",
    "%s में",
    "%s पहले",
    ".", // decimal
    hiUnitMap,
    ",", // groupSeparator
    "_", // placeholderSeparator
);
