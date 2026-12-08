import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getCroatianOrSerbianForm from "./util/duration/get-croatian-or-serbian-form";
import inflect from "./util/duration/inflect";

// Map Croatian aliases to standard keys
const hrUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    dan: "d",
    dana: "d",
    g: "y",
    godina: "y",
    godine: "y",
    godinu: "y",
    h: "h", // Although 'h' is not common in Croatian for hour, it's good for consistency
    milisekunda: "ms",
    milisekunde: "ms",
    milisekundi: "ms",
    milisekundu: "ms",
    min: "m",
    minuta: "m",
    minute: "m",
    minutu: "m",
    mj: "mo",
    mjesec: "mo",
    mjeseca: "mo",
    mjeseci: "mo",
    ms: "ms",
    s: "s",
    sat: "h",
    sata: "h",
    sati: "h",
    sek: "s",
    sekunda: "s",
    sekunde: "s",
    sekundi: "s",
    sekundu: "s",
    tj: "w",
    tjedan: "w",
    tjedana: "w",
    tjedna: "w",
    tjedni: "w",
} as const;

// CLDR picks the form of a fraction by its fraction digits: 1,1 is "one", 1,2 is "few", 1,5 is "other"
const unit = (forms: readonly [string, string, string]) => (counter: number) => forms[getCroatianOrSerbianForm(counter)] as string;

// "za" and "prije" take the accusative, which differs from the nominative only for feminine singulars: "za 1 godinu"
const feminine = (forms: readonly [string, string, string], accusativeSingular: string) => {
    const accusative = [forms[0], accusativeSingular, forms[2]];

    return inflect(unit(forms), getCroatianOrSerbianForm, { future: accusative, past: accusative });
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    feminine(["godina", "godina", "godine"], "godinu"),
    unit(["mjeseci", "mjesec", "mjeseca"]),
    unit(["tjedana", "tjedan", "tjedna"]),
    unit(["dana", "dan", "dana"]),
    unit(["sati", "sat", "sata"]),
    feminine(["minuta", "minuta", "minute"], "minutu"),
    feminine(["sekundi", "sekunda", "sekunde"], "sekundu"),
    feminine(["milisekundi", "milisekunda", "milisekunde"], "milisekundu"),
    "za %s",
    "prije %s",
    ",", // decimal separator
    hrUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
