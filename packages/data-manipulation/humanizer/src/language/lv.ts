import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

const getLatvianForm = (counter: number) => counter % 10 === 1 && counter % 100 !== 11;

// Map Latvian aliases to standard keys
const lvUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    diena: "d",
    dienām: "d",
    dienas: "d",
    g: "y",
    gada: "y",
    gadi: "y",
    gadiem: "y",
    gads: "y",
    m: "mo",
    mēn: "mo",
    mēneša: "mo",
    mēneši: "mo",
    mēnešiem: "mo",
    mēnesis: "mo",
    milisekunde: "ms",
    milisekundēm: "ms",
    milisekundes: "ms",
    min: "m",
    minūte: "m",
    minūtēm: "m",
    minūtes: "m",
    ms: "ms",
    n: "w",
    ned: "w",
    nedēļa: "w",
    nedēļām: "w",
    nedēļas: "w",
    s: "s",
    sek: "s",
    sekunde: "s",
    sekundēm: "s",
    sekundes: "s",
    st: "h",
    stunda: "h",
    stundām: "h",
    stundas: "h",
} as const;

// "pēc" and "pirms" take the genitive singular after a count ending in 1 and the dative plural otherwise: "pirms 1 gada", "pēc 5 gadiem"
const unit = (singular: string, plural: string, genitiveSingular: string, dativePlural: string) => {
    const governed = [genitiveSingular, dativePlural];

    return inflect((counter) => (getLatvianForm(counter) ? singular : plural), (counter) => (getLatvianForm(counter) ? 0 : 1), {
        future: governed,
        past: governed,
    });
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("gads", "gadi", "gada", "gadiem"),
    unit("mēnesis", "mēneši", "mēneša", "mēnešiem"),
    unit("nedēļa", "nedēļas", "nedēļas", "nedēļām"),
    unit("diena", "dienas", "dienas", "dienām"),
    unit("stunda", "stundas", "stundas", "stundām"),
    unit("minūte", "minūtes", "minūtes", "minūtēm"),
    unit("sekunde", "sekundes", "sekundes", "sekundēm"),
    unit("milisekunde", "milisekundes", "milisekundes", "milisekundēm"),
    "pēc %s", // "in %s"
    "pirms %s", // "%s ago"
    ",", // decimal separator in Latvian
    lvUnitMap,
    " ", // group separator in Latvian
    "_", // placeholder separator
);
