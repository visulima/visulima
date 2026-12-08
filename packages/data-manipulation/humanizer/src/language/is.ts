import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Icelandic aliases to standard keys
const isUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ár: "y",
    árið: "y",
    árin: "y",
    d: "d",
    dagar: "d",
    dagur: "d",
    klst: "h",
    klukkutímar: "h",
    klukkutími: "h",
    mán: "mo",
    mánuðir: "mo",
    mánuður: "mo",
    millisekúnda: "ms",
    millisekúndur: "ms",
    mín: "m",
    mínúta: "m",
    mínútur: "m",
    ms: "ms",
    s: "s",
    sek: "s",
    sekúnda: "s",
    sekúndur: "s",
    tímar: "h",
    tími: "h",
    v: "w",
    vika: "w",
    vikur: "w",
} as const;

// CLDR "one": integer counts ending in 1 but not in 11 (1, 21, 31, 101; not 11, 111)
const isSingular = (counter: number): boolean => Number.isInteger(counter) && counter % 10 === 1 && counter % 100 !== 11;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "ár",
    (counter) => `mánuð${isSingular(counter) ? "ur" : "ir"}`,
    (counter) => `vik${isSingular(counter) ? "a" : "ur"}`,
    (counter) => `dag${isSingular(counter) ? "ur" : "ar"}`,
    (counter) => `klukkutím${isSingular(counter) ? "i" : "ar"}`,
    (counter) => `mínút${isSingular(counter) ? "a" : "ur"}`,
    (counter) => `sekúnd${isSingular(counter) ? "a" : "ur"}`,
    (counter) => `millisekúnd${isSingular(counter) ? "a" : "ur"}`,
    "eftir %s",
    "fyrir %s síðan",
    ",", // decimal separator
    isUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
