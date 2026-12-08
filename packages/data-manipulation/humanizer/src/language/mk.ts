import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Macedonian aliases to standard keys
const mkUnitMap: Record<string, keyof DurationUnitMeasures> = {
    г: "y",
    год: "y",
    година: "y",
    години: "y",
    д: "d",
    ден: "d",
    дена: "d",
    м: "mo",
    мес: "mo",
    месец: "mo",
    месеци: "mo",
    милисекунда: "ms",
    милисекунди: "ms",
    мин: "m",
    минута: "m",
    минути: "m",
    мс: "ms",
    н: "w",
    нед: "w",
    недела: "w",
    недели: "w",
    с: "s",
    сек: "s",
    секунда: "s",
    секунди: "s",
    ч: "h",
    час: "h",
    часа: "h",
} as const;

// CLDR "one": counts whose integer digits, or fraction digits, end in 1 but not in 11 (1, 21, 101; not 11, 111; 1,1 and 2,21; not 1,11)
const isSingular = (counter: number): boolean => {
    const digits = Number.isInteger(counter) ? counter : Number(String(counter).split(".")[1]);

    return digits % 10 === 1 && digits % 100 !== 11;
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => (isSingular(counter) ? "година" : "години"),
    (counter) => (isSingular(counter) ? "месец" : "месеци"),
    (counter) => (isSingular(counter) ? "недела" : "недели"),
    (counter) => (isSingular(counter) ? "ден" : "дена"),
    (counter) => (isSingular(counter) ? "час" : "часа"),
    (counter) => (isSingular(counter) ? "минута" : "минути"),
    (counter) => (isSingular(counter) ? "секунда" : "секунди"),
    (counter) => (isSingular(counter) ? "милисекунда" : "милисекунди"),
    "за %s", // "in %s"
    "пред %s", // "%s ago"
    ",", // decimal separator in Macedonian
    mkUnitMap,
    ".", // group separator in Macedonian
    "_", // placeholder separator
);
