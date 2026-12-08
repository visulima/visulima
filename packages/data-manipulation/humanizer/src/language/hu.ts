import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Hungarian aliases to standard keys
const huUnitMap: Record<string, keyof DurationUnitMeasures> = {
    e: "y",
    év: "y",
    éve: "y",
    évek: "y",
    évvel: "y",
    ezredmásodperc: "ms",
    ezredmásodperccel: "ms",
    ezredmásodpercek: "ms",
    h: "mo",
    het: "w",
    hét: "w",
    hetek: "w",
    héttel: "w",
    hó: "mo",
    hónap: "mo",
    hónapok: "mo",
    hónappal: "mo",
    másodperc: "s",
    másodperccel: "s",
    másodpercek: "s",
    mp: "s",
    ms: "ms",
    n: "d",
    nap: "d",
    napok: "d",
    nappal: "d",
    ó: "h",
    óra: "h",
    órák: "h",
    órával: "h",
    p: "m",
    perc: "m",
    perccel: "m",
    percek: "m",
} as const;

// Nouns stay singular after a numeral. "múlva" takes the nominative ("2 nap múlva"),
// "ezelőtt" the instrumental ("2 nappal ezelőtt")
const unit
    = (nominative: string, instrumental: string): DurationUnit =>
        (_counter, timeAdverb) =>
            (timeAdverb === "past" ? instrumental : nominative);

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("év", "évvel"),
    unit("hónap", "hónappal"),
    unit("hét", "héttel"),
    unit("nap", "nappal"),
    unit("óra", "órával"),
    unit("perc", "perccel"),
    unit("másodperc", "másodperccel"),
    unit("ezredmásodperc", "ezredmásodperccel"),
    "%s múlva",
    "%s ezelőtt",
    ",", // decimal separator in Hungarian
    huUnitMap,
    " ", // group separator in Hungarian
    "_", // placeholder separator
);
