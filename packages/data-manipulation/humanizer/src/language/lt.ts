import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// CLDR plural category index: 0 = one (1, 21, 101), 1 = few (2–9, 22–29), 2 = other (0, 10–20, 30), 3 = many (a decimal count)
const getLithuanianForm = (counter: number): number => {
    if (!Number.isInteger(counter)) {
        return 3;
    }

    if (counter % 10 === 1 && counter % 100 !== 11) {
        return 0;
    }

    return counter % 10 >= 2 && (counter % 100 < 10 || counter % 100 > 20) ? 1 : 2;
};

type Forms = readonly [one: string, few: string, other: string, decimal: string];

// "po" takes the genitive and "prieš" the accusative: "po 2 dienų", "prieš 2 dienas"; a decimal count keeps the genitive singular
const unit = (nominative: Forms, genitive: Forms, accusative: Forms) =>
    inflect((counter) => nominative[getLithuanianForm(counter)] as string, getLithuanianForm, { future: genitive, past: accusative });

// Map Lithuanian aliases to standard keys
const ltUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    diena: "d",
    dieną: "d",
    dienas: "d",
    dienos: "d",
    dienų: "d",
    m: "y",
    mėn: "mo",
    mėnesį: "mo",
    mėnesiai: "mo",
    mėnesio: "mo",
    mėnesių: "mo",
    mėnesius: "mo",
    mėnuo: "mo",
    metai: "y",
    metų: "y",
    metus: "y",
    milisekundė: "ms",
    milisekundę: "ms",
    milisekundes: "ms",
    milisekundės: "ms",
    milisekundžių: "ms",
    min: "m",
    minučių: "m",
    minutė: "m",
    minutę: "m",
    minutes: "m",
    minutės: "m",
    ms: "ms",
    s: "s",
    sav: "w",
    savaičių: "w",
    savaitė: "w",
    savaitę: "w",
    savaites: "w",
    savaitės: "w",
    sek: "s",
    sekundė: "s",
    sekundę: "s",
    sekundes: "s",
    sekundės: "s",
    sekundžių: "s",
    v: "h",
    val: "h",
    valanda: "h",
    valandą: "h",
    valandas: "h",
    valandos: "h",
    valandų: "h",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["metai", "metai", "metų", "metų"], ["metų", "metų", "metų", "metų"], ["metus", "metus", "metų", "metų"]),
    unit(["mėnuo", "mėnesiai", "mėnesių", "mėnesio"], ["mėnesio", "mėnesių", "mėnesių", "mėnesio"], ["mėnesį", "mėnesius", "mėnesių", "mėnesio"]),
    unit(["savaitė", "savaitės", "savaičių", "savaitės"], ["savaitės", "savaičių", "savaičių", "savaitės"], ["savaitę", "savaites", "savaičių", "savaitės"]),
    unit(["diena", "dienos", "dienų", "dienos"], ["dienos", "dienų", "dienų", "dienos"], ["dieną", "dienas", "dienų", "dienos"]),
    unit(["valanda", "valandos", "valandų", "valandos"], ["valandos", "valandų", "valandų", "valandos"], ["valandą", "valandas", "valandų", "valandos"]),
    unit(["minutė", "minutės", "minučių", "minutės"], ["minutės", "minučių", "minučių", "minutės"], ["minutę", "minutes", "minučių", "minutės"]),
    unit(["sekundė", "sekundės", "sekundžių", "sekundės"], ["sekundės", "sekundžių", "sekundžių", "sekundės"], ["sekundę", "sekundes", "sekundžių", "sekundės"]),
    unit(
        ["milisekundė", "milisekundės", "milisekundžių", "milisekundės"],
        ["milisekundės", "milisekundžių", "milisekundžių", "milisekundės"],
        ["milisekundę", "milisekundes", "milisekundžių", "milisekundės"],
    ),
    "po %s", // "in %s"
    "prieš %s", // "%s ago"
    ",", // decimal separator in Lithuanian
    ltUnitMap,
    " ", // group separator in Lithuanian
    "_", // placeholder separator
);
