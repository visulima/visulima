import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Turkish aliases to standard keys
const trUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ay: "mo",
    // CLDR's narrow abbreviation for dakika
    d: "m",
    dakika: "m",
    dk: "m",
    g: "d",
    gün: "d",
    // CLDR's narrow and short abbreviations for hafta
    h: "w",
    hafta: "w",
    hf: "w",
    milisaniye: "ms",
    ms: "ms",
    msn: "ms",
    // CLDR's narrow abbreviation for saat
    s: "h",
    sa: "h",
    saat: "h",
    saniye: "s",
    sn: "s",
    y: "y",
    yıl: "y",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "yıl",
    "ay",
    "hafta",
    "gün",
    "saat",
    "dakika",
    "saniye",
    "milisaniye",
    "%s sonra",
    "%s önce",
    ",", // decimal
    trUnitMap,
    ".", // groupSeparator
    "_", // placeholderSeparator
);
