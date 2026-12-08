import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getCroatianOrSerbianForm from "./util/duration/get-croatian-or-serbian-form";
import inflect from "./util/duration/inflect";

// Map Serbian aliases (Cyrillic and Latin) to standard keys
const srUnitMap: Record<string, keyof DurationUnitMeasures> = {
    dan: "d",
    dana: "d",
    dani: "d",
    // Latin equivalents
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
    г: "y",
    // Cyrillic
    година: "y",
    године: "y",
    години: "y",
    годину: "y",
    д: "d",
    дан: "d",
    дана: "d",
    дани: "d",
    месец: "mo",
    месеца: "mo",
    месеци: "mo",
    милисекунда: "ms",
    милисекунде: "ms",
    милисекунди: "ms",
    милисекунду: "ms",
    мин: "m",
    минут: "m",
    минута: "m",
    мс: "ms",
    нед: "w", // Недеља
    недеља: "w",
    недеље: "w",
    недељи: "w",
    недељу: "w",
    с: "s",
    сат: "h",
    сата: "h",
    сати: "h",
    сек: "s",
    секунда: "s",
    секунде: "s",
    секунди: "s",
    секунду: "s",
    ч: "h", // час
} as const;

type Forms = readonly [other: string, one: string, few: string];

// "за" takes the accusative and "пре" the genitive; both differ from the nominative only in the singular:
// "за 1 годину", "пре 1 године"
const unit = (forms: Forms, accusativeSingular: string, genitiveSingular: string) =>
    inflect((counter) => forms[getCroatianOrSerbianForm(counter)] as string, getCroatianOrSerbianForm, {
        future: [forms[0], accusativeSingular, forms[2]],
        past: [forms[0], genitiveSingular, forms[2]],
    });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["година", "година", "године"], "годину", "године"),
    unit(["месеци", "месец", "месеца"], "месец", "месеца"),
    unit(["недеља", "недеља", "недеље"], "недељу", "недеље"),
    unit(["дана", "дан", "дана"], "дан", "дана"),
    unit(["сати", "сат", "сата"], "сат", "сата"),
    unit(["минута", "минут", "минута"], "минут", "минута"),
    unit(["секунди", "секунда", "секунде"], "секунду", "секунде"),
    unit(["милисекунди", "милисекунда", "милисекунде"], "милисекунду", "милисекунде"),
    "за %s",
    "пре %s",
    ",", // decimal separator
    srUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
