import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getSlavicForm from "./util/duration/get-slavic-form";
import inflect from "./util/duration/inflect";

// Map Ukrainian aliases to standard keys
const ukUnitMap: Record<string, keyof DurationUnitMeasures> = {
    г: "h",
    год: "h",
    годин: "h",
    година: "h",
    години: "h",
    годину: "h",
    д: "d",
    день: "d",
    дні: "d",
    днів: "d",
    дня: "d",
    мілісекунд: "ms",
    мілісекунда: "ms",
    мілісекунди: "ms",
    мілісекунду: "ms",
    міс: "mo",
    місяці: "mo",
    місяців: "mo",
    місяць: "mo",
    місяця: "mo",
    мс: "ms",
    р: "y",
    рік: "y",
    роки: "y",
    років: "y",
    року: "y",
    с: "s",
    сек: "s",
    секунд: "s",
    секунда: "s",
    секунди: "s",
    секунду: "s",
    т: "w",
    тижд: "w",
    тиждень: "w",
    тижні: "w",
    тижнів: "w",
    тижня: "w",
    хв: "m",
    хвилин: "m",
    хвилина: "m",
    хвилини: "m",
    хвилину: "m",
} as const;

// Masculine units take the genitive singular after a decimal count ("1,5 року");
// the feminine ones keep the paucal form getSlavicForm already returns.
// "за" and "тому" take the accusative, which differs from the nominative only for feminine singulars: "за 1 годину"
const feminine = (forms: readonly [string, string, string], accusativeSingular: string) => {
    const accusative = [forms[0], accusativeSingular, forms[2]];

    return inflect((counter) => forms[getSlavicForm(counter)] as string, getSlavicForm, { future: accusative, past: accusative });
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => (Number.isInteger(counter) ? ["років", "рік", "роки"][getSlavicForm(counter)] as string : "року"),
    (counter) => (Number.isInteger(counter) ? ["місяців", "місяць", "місяці"][getSlavicForm(counter)] as string : "місяця"),
    (counter) => (Number.isInteger(counter) ? ["тижнів", "тиждень", "тижні"][getSlavicForm(counter)] as string : "тижня"),
    (counter) => (Number.isInteger(counter) ? ["днів", "день", "дні"][getSlavicForm(counter)] as string : "дня"),
    feminine(["годин", "година", "години"], "годину"),
    feminine(["хвилин", "хвилина", "хвилини"], "хвилину"),
    feminine(["секунд", "секунда", "секунди"], "секунду"),
    feminine(["мілісекунд", "мілісекунда", "мілісекунди"], "мілісекунду"),
    "за %s",
    "%s тому",
    ",", // decimal separator
    ukUnitMap,
    " ", // group separator (space is standard)
    "_", // placeholder separator
);
