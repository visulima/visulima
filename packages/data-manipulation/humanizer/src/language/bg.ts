import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Bulgarian aliases to standard keys
const bgUnitMap: Record<string, keyof DurationUnitMeasures> = {
    година: "y",
    години: "y",
    ден: "d",
    дни: "d",
    месец: "mo",
    месеца: "mo",
    милисекунда: "ms",
    милисекунди: "ms",
    минута: "m",
    минути: "m",
    седмица: "w",
    седмици: "w",
    секунда: "s",
    секунди: "s",
    час: "h",
    часа: "h",
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => (counter === 1 ? "година" : "години"),
    (counter) => (counter === 1 ? "месец" : "месеца"),
    (counter) => (counter === 1 ? "седмица" : "седмици"),
    (counter) => (counter === 1 ? "ден" : "дни"),
    (counter) => (counter === 1 ? "час" : "часа"),
    (counter) => (counter === 1 ? "минута" : "минути"),
    (counter) => (counter === 1 ? "секунда" : "секунди"),
    (counter) => (counter === 1 ? "милисекунда" : "милисекунди"),
    "след %s",
    "преди %s",
    ",", // decimal
    bgUnitMap,
    " ", // groupSeparator (space)
    "_", // placeholderSeparator
);
