import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getCzechOrSlovakForm from "./util/duration/get-czech-or-slovak-form";
import inflect from "./util/duration/inflect";

// Map Czech aliases to standard keys
const csUnitMap: Record<string, keyof DurationUnitMeasures> = {
    den: "d",
    dne: "d",
    dnem: "d",
    dní: "d",
    dny: "d",
    hodin: "h",
    hodina: "h",
    hodinami: "h",
    hodinou: "h",
    hodinu: "h",
    hodiny: "h",
    let: "y",
    lety: "y",
    měsíc: "mo",
    měsíce: "mo",
    měsícem: "mo",
    měsíci: "mo",
    měsíců: "mo",
    milisekund: "ms",
    milisekunda: "ms",
    milisekundami: "ms",
    milisekundou: "ms",
    milisekundu: "ms",
    milisekundy: "ms",
    minut: "m",
    minuta: "m",
    minutami: "m",
    minutou: "m",
    minutu: "m",
    minuty: "m",
    rok: "y",
    rokem: "y",
    roku: "y",
    roky: "y",
    sekund: "s",
    sekunda: "s",
    sekundami: "s",
    sekundou: "s",
    sekundu: "s",
    sekundy: "s",
    týden: "w",
    týdne: "w",
    týdnem: "w",
    týdnů: "w",
    týdny: "w",
} as const;

type Forms = readonly [one: string, decimal: string, few: string, many: string];

// "za" takes the accusative ("za 1 hodinu") and "před" the instrumental ("před 2 dny");
// a decimal count keeps its genitive singular ("před 1,5 roku")
const unit = (nominative: Forms, accusative: Forms, instrumental: Forms) =>
    inflect((counter) => nominative[getCzechOrSlovakForm(counter)] as string, getCzechOrSlovakForm, { future: accusative, past: instrumental });

const masculine = (nominative: Forms, instrumental: Forms) => unit(nominative, nominative, instrumental);

export const durationLanguage: DurationLanguage = createDurationLanguage(
    masculine(["rok", "roku", "roky", "let"], ["rokem", "roku", "lety", "lety"]),
    masculine(["měsíc", "měsíce", "měsíce", "měsíců"], ["měsícem", "měsíce", "měsíci", "měsíci"]),
    masculine(["týden", "týdne", "týdny", "týdnů"], ["týdnem", "týdne", "týdny", "týdny"]),
    masculine(["den", "dne", "dny", "dní"], ["dnem", "dne", "dny", "dny"]),
    unit(["hodina", "hodiny", "hodiny", "hodin"], ["hodinu", "hodiny", "hodiny", "hodin"], ["hodinou", "hodiny", "hodinami", "hodinami"]),
    unit(["minuta", "minuty", "minuty", "minut"], ["minutu", "minuty", "minuty", "minut"], ["minutou", "minuty", "minutami", "minutami"]),
    unit(["sekunda", "sekundy", "sekundy", "sekund"], ["sekundu", "sekundy", "sekundy", "sekund"], ["sekundou", "sekundy", "sekundami", "sekundami"]),
    unit(
        ["milisekunda", "milisekundy", "milisekundy", "milisekund"],
        ["milisekundu", "milisekundy", "milisekundy", "milisekund"],
        ["milisekundou", "milisekundy", "milisekundami", "milisekundami"],
    ),
    "za %s",
    "před %s",
    ",", // decimal
    csUnitMap,
    " ", // groupSeparator (space in Czech)
    "_", // placeholderSeparator
);
