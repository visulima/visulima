import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Estonian aliases to standard keys
const etUnitMap: Record<string, keyof DurationUnitMeasures> = {
    a: "y",
    aasta: "y",
    aastat: "y",
    k: "mo",
    kuu: "mo",
    kuud: "mo",
    millisekund: "ms",
    millisekundi: "ms",
    millisekundit: "ms",
    min: "m",
    minut: "m",
    minuti: "m",
    minutit: "m",
    ms: "ms",
    näd: "w",
    nädal: "w",
    nädala: "w",
    nädalat: "w",
    p: "d",
    päev: "d",
    päeva: "d",
    s: "s",
    sek: "s",
    sekund: "s",
    sekundi: "s",
    sekundit: "s",
    t: "h",
    tund: "h",
    tundi: "h",
    tunni: "h",
} as const;

// "pärast" takes the genitive singular after any count ("2 päeva pärast"); "tagasi" keeps the plain partitive ("2 päeva tagasi")
const unit
    = (singular: string, partitive: string, genitive: string): DurationUnit =>
        (counter, timeAdverb) => {
            if (timeAdverb === "future") {
                return genitive;
            }

            return counter === 1 ? singular : partitive;
        };

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("aasta", "aastat", "aasta"),
    unit("kuu", "kuud", "kuu"),
    unit("nädal", "nädalat", "nädala"),
    unit("päev", "päeva", "päeva"),
    unit("tund", "tundi", "tunni"),
    unit("minut", "minutit", "minuti"),
    unit("sekund", "sekundit", "sekundi"),
    unit("millisekund", "millisekundit", "millisekundi"),
    "%s pärast",
    "%s tagasi",
    ",",
    etUnitMap,
    " ",
    "_",
);
