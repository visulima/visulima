import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getSlavicForm from "./util/duration/get-slavic-form";

// Map Ukrainian aliases to standard keys
const ukUnitMap: Record<string, keyof DurationUnitMeasures> = {
    г: "h",
    год: "h",
    годин: "h",
    година: "h",
    години: "h",
    д: "d",
    день: "d",
    дні: "d",
    днів: "d",
    дня: "d",
    мілісекунд: "ms",
    мілісекунда: "ms",
    мілісекунди: "ms",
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
} as const;

// Masculine units take the genitive singular after a decimal count ("1,5 року");
// the feminine ones keep the paucal form getSlavicForm already returns.
export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => (Number.isInteger(counter) ? ["років", "рік", "роки"][getSlavicForm(counter)] as string : "року"),
    (counter) => (Number.isInteger(counter) ? ["місяців", "місяць", "місяці"][getSlavicForm(counter)] as string : "місяця"),
    (counter) => (Number.isInteger(counter) ? ["тижнів", "тиждень", "тижні"][getSlavicForm(counter)] as string : "тижня"),
    (counter) => (Number.isInteger(counter) ? ["днів", "день", "дні"][getSlavicForm(counter)] as string : "дня"),
    (counter) => ["годин", "година", "години"][getSlavicForm(counter)] as string,
    (counter) => ["хвилин", "хвилина", "хвилини"][getSlavicForm(counter)] as string,
    (counter) => ["секунд", "секунда", "секунди"][getSlavicForm(counter)] as string,
    (counter) => ["мілісекунд", "мілісекунда", "мілісекунди"][getSlavicForm(counter)] as string,
    "за %s",
    "%s тому",
    ",", // decimal separator
    ukUnitMap,
    " ", // group separator (space is standard)
    "_", // placeholder separator
);
