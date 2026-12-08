import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getSlavicForm from "./util/duration/get-slavic-form";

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
    tj: "w",
    tjedan: "w",
    tjedana: "w",
    tjedna: "w",
    tjedni: "w",
} as const;

// CLDR picks the form of a fraction by its fraction digits: 1,1 is "one", 1,2 is "few", 1,5 is "other"
const getCroatianForm = (counter: number): number => {
    if (Number.isInteger(counter)) {
        return getSlavicForm(counter);
    }

    const fraction = Number(String(counter).split(".")[1]);

    if (fraction % 10 === 1 && fraction % 100 !== 11) {
        return 1;
    }

    if (fraction % 10 >= 2 && fraction % 10 <= 4 && (fraction % 100 < 12 || fraction % 100 > 14)) {
        return 2;
    }

    return 0;
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => ["godina", "godina", "godine"][getCroatianForm(counter)] as string,
    (counter) => ["mjeseci", "mjesec", "mjeseca"][getCroatianForm(counter)] as string,
    (counter) => ["tjedana", "tjedan", "tjedna"][getCroatianForm(counter)] as string,
    (counter) => ["dana", "dan", "dana"][getCroatianForm(counter)] as string,
    (counter) => ["sati", "sat", "sata"][getCroatianForm(counter)] as string,
    (counter) => ["minuta", "minuta", "minute"][getCroatianForm(counter)] as string,
    (counter) => ["sekundi", "sekunda", "sekunde"][getCroatianForm(counter)] as string,
    (counter) => ["milisekundi", "milisekunda", "milisekunde"][getCroatianForm(counter)] as string,
    "za %s",
    "prije %s",
    ",", // decimal separator
    hrUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
