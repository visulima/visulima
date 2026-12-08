import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Faroese aliases to standard keys
const foUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ár: "y",
    árið: "y",
    árini: "y",
    d: "d",
    dagar: "d",
    dagur: "d",
    mánaðir: "mo",
    mánaður: "mo",
    millisekund: "ms",
    millisekundir: "ms",
    min: "m",
    minuttir: "m",
    minuttur: "m",
    mnð: "mo",
    ms: "ms",
    s: "s",
    sek: "s",
    sekund: "s",
    sekundir: "s",
    t: "h",
    tímar: "h",
    tími: "h",
    v: "w",
    vika: "w",
    vikur: "w",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "ár",
    (counter) => (counter === 1 ? "mánaður" : "mánaðir"),
    (counter) => (counter === 1 ? "vika" : "vikur"),
    (counter) => (counter === 1 ? "dagur" : "dagar"),
    (counter) => (counter === 1 ? "tími" : "tímar"),
    (counter) => (counter === 1 ? "minuttur" : "minuttir"),
    (counter) => (counter === 1 ? "sekund" : "sekundir"),
    (counter) => (counter === 1 ? "millisekund" : "millisekundir"),
    "um %s",
    "%s síðani",
    ",", // decimal separator
    foUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
