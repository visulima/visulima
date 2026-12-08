import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getCroatianOrSerbianForm from "./util/duration/get-croatian-or-serbian-form";
import inflect from "./util/duration/inflect";

// Map Serbian-Latin aliases to standard keys so parseDuration can round-trip the
// strings produced by duration() with this language (every other locale ships a
// unitMap; sr_Latn had drifted to `undefined` and silently parsed English only).
const srLatnUnitMap: Record<string, keyof DurationUnitMeasures> = {
    dan: "d",
    dana: "d",
    dani: "d",
    godina: "y",
    godine: "y",
    godini: "y",
    godinu: "y",
    mesec: "mo",
    meseca: "mo",
    meseci: "mo",
    milisekunda: "ms",
    milisekunde: "ms",
    milisekundi: "ms",
    milisekundu: "ms",
    minut: "m",
    minuta: "m",
    ms: "ms",
    nedelja: "w",
    nedelje: "w",
    nedelji: "w",
    nedelju: "w",
    sat: "h",
    sata: "h",
    sati: "h",
    sekunda: "s",
    sekunde: "s",
    sekundi: "s",
    sekundu: "s",
};

type Forms = readonly [other: string, one: string, few: string];

// "za" takes the accusative and "pre" the genitive; both differ from the nominative only in the singular:
// "za 1 godinu", "pre 1 godine"
const unit = (forms: Forms, accusativeSingular: string, genitiveSingular: string) =>
    inflect((counter) => forms[getCroatianOrSerbianForm(counter)] as string, getCroatianOrSerbianForm, {
        future: [forms[0], accusativeSingular, forms[2]],
        past: [forms[0], genitiveSingular, forms[2]],
    });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["godina", "godina", "godine"], "godinu", "godine"),
    unit(["meseci", "mesec", "meseca"], "mesec", "meseca"),
    unit(["nedelja", "nedelja", "nedelje"], "nedelju", "nedelje"),
    unit(["dana", "dan", "dana"], "dan", "dana"),
    unit(["sati", "sat", "sata"], "sat", "sata"),
    unit(["minuta", "minut", "minuta"], "minut", "minuta"),
    unit(["sekundi", "sekunda", "sekunde"], "sekundu", "sekunde"),
    unit(["milisekundi", "milisekunda", "milisekunde"], "milisekundu", "milisekunde"),
    "za %s",
    "pre %s",
    ",",
    srLatnUnitMap,
    ".",
    "_",
);
