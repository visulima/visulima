import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import getSlavicForm from "./util/duration/get-slavic-form";
import inflect from "./util/duration/inflect";

// Map Russian aliases to standard keys
const ruUnitMap: Record<string, keyof DurationUnitMeasures> = {
    c: "s",
    г: "y",
    год: "y",
    года: "y",
    д: "d",
    день: "d",
    дней: "d",
    дня: "d",
    лет: "y",
    мес: "mo",
    месяц: "mo",
    месяца: "mo",
    месяцев: "mo",
    миллисекунд: "ms",
    миллисекунда: "ms",
    миллисекунду: "ms",
    миллисекунды: "ms",
    мин: "m",
    минут: "m",
    минута: "m",
    минуту: "m",
    минуты: "m",
    мс: "ms",
    нед: "w",
    недели: "w",
    недель: "w",
    неделю: "w",
    неделя: "w",
    с: "s",
    сек: "s",
    секунд: "s",
    секунда: "s",
    секунду: "s",
    секунды: "s",
    ч: "h",
    час: "h",
    часа: "h",
    часов: "h",
} as const;

// "через" and "назад" take the accusative, which differs from the nominative only for feminine singulars: "через 1 минуту"
const unit = (forms: readonly [string, string, string], accusativeSingular = forms[1]) => {
    const accusative = [forms[0], accusativeSingular, forms[2]];

    return inflect((counter) => forms[getSlavicForm(counter)] as string, getSlavicForm, { future: accusative, past: accusative });
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["лет", "год", "года"]),
    unit(["месяцев", "месяц", "месяца"]),
    unit(["недель", "неделя", "недели"], "неделю"),
    unit(["дней", "день", "дня"]),
    unit(["часов", "час", "часа"]),
    unit(["минут", "минута", "минуты"], "минуту"),
    unit(["секунд", "секунда", "секунды"], "секунду"),
    unit(["миллисекунд", "миллисекунда", "миллисекунды"], "миллисекунду"),
    "через %s",
    "%s назад",
    ",", // decimal
    ruUnitMap,
    " ", // groupSeparator (space in Russian)
    "_", // placeholderSeparator
);
