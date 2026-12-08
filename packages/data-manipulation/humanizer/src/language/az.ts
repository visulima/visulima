import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Azerbaijani aliases to standard keys
const azUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ay: "mo",
    dəq: "m",
    dəqiqə: "m",
    gün: "d",
    həftə: "w",
    il: "y",
    millisaniyə: "ms",
    ms: "ms",
    s: "s",
    saat: "h",
    san: "s",
    saniyə: "s",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "il",
    "ay",
    "həftə",
    "gün",
    "saat",
    "dəqiqə",
    "saniyə",
    "millisaniyə",
    "%s sonra",
    "%s əvvəl",
    ",", // decimal
    azUnitMap,
    ".", // groupSeparator
    "_", // placeholderSeparator
);
