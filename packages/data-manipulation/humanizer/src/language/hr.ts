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

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => ["godina", "godina", "godine"][getSlavicForm(counter)] as string,
    (counter) => ["mjeseci", "mjesec", "mjeseca"][getSlavicForm(counter)] as string,
    (counter) => ["tjedana", "tjedan", "tjedna"][getSlavicForm(counter)] as string,
    (counter) => ["dana", "dan", "dana"][getSlavicForm(counter)] as string,
    (counter) => ["sati", "sat", "sata"][getSlavicForm(counter)] as string,
    (counter) => ["minuta", "minuta", "minute"][getSlavicForm(counter)] as string,
    (counter) => ["sekundi", "sekunda", "sekunde"][getSlavicForm(counter)] as string,
    (counter) => ["milisekundi", "milisekunda", "milisekunde"][getSlavicForm(counter)] as string,
    "za %s",
    "prije %s",
    ",", // decimal separator
    hrUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
