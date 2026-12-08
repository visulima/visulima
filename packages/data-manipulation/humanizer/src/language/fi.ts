import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Finnish aliases to standard keys
const fiUnitMap: Record<string, keyof DurationUnitMeasures> = {
    k: "mo",
    kk: "mo",
    kuukauden: "mo",
    kuukausi: "mo",
    kuukautta: "mo",
    millisekunnin: "ms",
    millisekunti: "ms",
    millisekuntia: "ms",
    min: "m",
    minuutin: "m",
    minuutti: "m",
    minuuttia: "m",
    ms: "ms",
    p: "d",
    päivä: "d",
    päivää: "d",
    päivän: "d",
    pv: "d",
    s: "s",
    sek: "s",
    sekunnin: "s",
    sekunti: "s",
    sekuntia: "s",
    t: "h",
    tunnin: "h",
    tunti: "h",
    tuntia: "h",
    v: "y",
    viikko: "w",
    viikkoa: "w",
    viikon: "w",
    vk: "w",
    vko: "w",
    vuoden: "y",
    vuosi: "y",
    vuotta: "y",
} as const;

// "päästä" takes the genitive singular after any count ("2 päivän päästä"); "sitten" keeps the plain partitive ("2 päivää sitten")
const unit
    = (singular: string, partitive: string, genitive: string): DurationUnit =>
        (counter, timeAdverb) => {
            if (timeAdverb === "future") {
                return genitive;
            }

            return counter === 1 ? singular : partitive;
        };

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("vuosi", "vuotta", "vuoden"),
    unit("kuukausi", "kuukautta", "kuukauden"),
    unit("viikko", "viikkoa", "viikon"),
    unit("päivä", "päivää", "päivän"),
    unit("tunti", "tuntia", "tunnin"),
    unit("minuutti", "minuuttia", "minuutin"),
    unit("sekunti", "sekuntia", "sekunnin"),
    unit("millisekunti", "millisekuntia", "millisekunnin"),
    "%s päästä", // "in %s"
    "%s sitten", // "%s ago"
    ",", // decimal separator in Finnish
    fiUnitMap,
    " ", // group separator in Finnish
    "_", // placeholder separator
);
