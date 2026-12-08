import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map German aliases to standard keys
const deUnitMap: Record<string, keyof DurationUnitMeasures> = {
    j: "y",
    jahr: "y",
    jahre: "y",
    jahren: "y",
    millisekunde: "ms",
    millisekunden: "ms",
    min: "m",
    minute: "m",
    minuten: "m",
    mon: "mo",
    monat: "mo",
    monate: "mo",
    monaten: "mo",
    ms: "ms",
    s: "s",
    sek: "s",
    sekunde: "s",
    sekunden: "s",
    std: "h",
    stunde: "h",
    stunden: "h",
    t: "d",
    tag: "d",
    tage: "d",
    tagen: "d",
    wo: "w",
    woche: "w",
    wochen: "w",
} as const;

// "in" and "vor" govern the dative, which adds -n to plurals ending in -e: "vor 2 Jahren", "in 3 Tagen"
const unit
    = (singular: string, plural: string, dativePlural = plural): DurationUnit =>
        (counter, timeAdverb) => {
            if (counter === 1) {
                return singular;
            }

            return timeAdverb === undefined ? plural : dativePlural;
        };

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("Jahr", "Jahre", "Jahren"),
    unit("Monat", "Monate", "Monaten"),
    unit("Woche", "Wochen"),
    unit("Tag", "Tage", "Tagen"),
    unit("Stunde", "Stunden"),
    unit("Minute", "Minuten"),
    unit("Sekunde", "Sekunden"),
    unit("Millisekunde", "Millisekunden"),
    "in %s",
    "vor %s",
    ",",
    deUnitMap,
    ".",
    "_",
);
