import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

const getPolishForm = (counter: number): number => {
    if (counter === 1) {
        return 0;
    }

    if (Math.floor(counter) !== counter) {
        return 1;
    }

    if (counter % 10 >= 2 && counter % 10 <= 4 && !(counter % 100 > 10 && counter % 100 < 20)) {
        return 2;
    }

    return 3;
};

// Map Polish aliases to standard keys
const plUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    dni: "d",
    dnia: "d",
    dzień: "d",
    g: "h",
    godz: "h",
    godzin: "h",
    godzina: "h",
    godzinę: "h",
    godziny: "h",
    lat: "y",
    lata: "y",
    m: "mo",
    mies: "mo",
    miesiąc: "mo",
    miesiąca: "mo",
    miesiące: "mo",
    miesięcy: "mo",
    milisekund: "ms",
    milisekunda: "ms",
    milisekundę: "ms",
    milisekundy: "ms",
    min: "m",
    minut: "m",
    minuta: "m",
    minutę: "m",
    minuty: "m",
    ms: "ms",
    r: "y",
    rok: "y",
    roku: "y",
    s: "s",
    sek: "s",
    sekund: "s",
    sekunda: "s",
    sekundę: "s",
    sekundy: "s",
    t: "w",
    tydzień: "w",
    tyg: "w",
    tygodni: "w",
    tygodnia: "w",
    tygodnie: "w",
} as const;

// "za" and "temu" take the accusative, which differs from the nominative only for feminine singulars: "za 1 minutę"
const feminine = (forms: readonly [string, string, string, string], accusativeSingular: string) => {
    const accusative = [accusativeSingular, forms[1], forms[2], forms[3]];

    return inflect((counter) => forms[getPolishForm(counter)] as string, getPolishForm, { future: accusative, past: accusative });
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => ["rok", "roku", "lata", "lat"][getPolishForm(counter)] as string,
    (counter) => ["miesiąc", "miesiąca", "miesiące", "miesięcy"][getPolishForm(counter)] as string,
    (counter) => ["tydzień", "tygodnia", "tygodnie", "tygodni"][getPolishForm(counter)] as string,
    (counter) => ["dzień", "dnia", "dni", "dni"][getPolishForm(counter)] as string,
    feminine(["godzina", "godziny", "godziny", "godzin"], "godzinę"),
    feminine(["minuta", "minuty", "minuty", "minut"], "minutę"),
    feminine(["sekunda", "sekundy", "sekundy", "sekund"], "sekundę"),
    feminine(["milisekunda", "milisekundy", "milisekundy", "milisekund"], "milisekundę"),
    "za %s",
    "%s temu",
    ",", // decimal
    plUnitMap,
    " ", // groupSeparator (space in Polish)
    "_", // placeholderSeparator
);
