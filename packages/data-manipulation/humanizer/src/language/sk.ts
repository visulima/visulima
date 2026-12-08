import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getCzechOrSlovakForm from "./util/duration/get-czech-or-slovak-form";
import inflect from "./util/duration/inflect";

// Map Slovak aliases to standard keys
const skUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    deň: "d",
    dňa: "d",
    dňami: "d",
    dni: "d",
    dní: "d",
    dňom: "d",
    h: "h",
    hod: "h",
    hodín: "h",
    hodina: "h",
    hodinami: "h",
    hodinou: "h",
    hodinu: "h",
    hodiny: "h",
    m: "mo",
    mes: "mo",
    mesiac: "mo",
    mesiaca: "mo",
    mesiace: "mo",
    mesiacmi: "mo",
    mesiacom: "mo",
    mesiacov: "mo",
    milisekúnd: "ms",
    milisekunda: "ms",
    milisekundami: "ms",
    milisekundou: "ms",
    milisekundu: "ms",
    milisekundy: "ms",
    min: "m",
    minút: "m",
    minúta: "m",
    minútami: "m",
    minútou: "m",
    minútu: "m",
    minúty: "m",
    ms: "ms",
    r: "y",
    rok: "y",
    roka: "y",
    rokmi: "y",
    rokom: "y",
    rokov: "y",
    roky: "y",
    s: "s",
    sek: "s",
    sekúnd: "s",
    sekunda: "s",
    sekundami: "s",
    sekundou: "s",
    sekundu: "s",
    sekundy: "s",
    t: "w",
    týž: "w",
    týždeň: "w",
    týždňa: "w",
    týždňami: "w",
    týždne: "w",
    týždňom: "w",
    týždňov: "w",
} as const;

type Forms = readonly [one: string, decimal: string, few: string, many: string];

// "za" takes the accusative ("za 1 hodinu") and "pred" the instrumental ("pred 2 dňami");
// a decimal count mostly keeps its genitive singular ("pred 1,5 roka")
const unit = (nominative: Forms, accusative: Forms, instrumental: Forms) =>
    inflect((counter) => nominative[getCzechOrSlovakForm(counter)] as string, getCzechOrSlovakForm, { future: accusative, past: instrumental });

const masculine = (nominative: Forms, instrumental: Forms) => unit(nominative, nominative, instrumental);

export const durationLanguage: DurationLanguage = createDurationLanguage(
    masculine(["rok", "roka", "roky", "rokov"], ["rokom", "roka", "rokmi", "rokmi"]),
    masculine(["mesiac", "mesiaca", "mesiace", "mesiacov"], ["mesiacom", "mesiaca", "mesiacmi", "mesiacmi"]),
    masculine(["týždeň", "týždňa", "týždne", "týždňov"], ["týždňom", "týždňa", "týždňami", "týždňami"]),
    masculine(["deň", "dňa", "dni", "dní"], ["dňom", "dňa", "dňami", "dňami"]),
    // CLDR uses the instrumental singular after a decimal count for hours only: "pred 1,5 hodinou"
    unit(["hodina", "hodiny", "hodiny", "hodín"], ["hodinu", "hodiny", "hodiny", "hodín"], ["hodinou", "hodinou", "hodinami", "hodinami"]),
    unit(["minúta", "minúty", "minúty", "minút"], ["minútu", "minúty", "minúty", "minút"], ["minútou", "minúty", "minútami", "minútami"]),
    unit(["sekunda", "sekundy", "sekundy", "sekúnd"], ["sekundu", "sekundy", "sekundy", "sekúnd"], ["sekundou", "sekundy", "sekundami", "sekundami"]),
    unit(
        ["milisekunda", "milisekundy", "milisekundy", "milisekúnd"],
        ["milisekundu", "milisekundy", "milisekundy", "milisekúnd"],
        ["milisekundou", "milisekundy", "milisekundami", "milisekundami"],
    ),
    "za %s", // "in %s"
    "pred %s", // "%s ago"
    ",", // decimal separator in Slovak
    skUnitMap,
    " ", // group separator in Slovak
    "_", // placeholder separator
);
