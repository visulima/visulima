import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Tajik aliases to standard keys
const tgUnitMap: Record<string, keyof DurationUnitMeasures> = {
    дақиқа: "m",
    миллисония: "ms",
    моҳ: "mo",
    рӯз: "d",
    соат: "h",
    сол: "y",
    сония: "s",
    ҳафта: "w",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "сол",
    "моҳ",
    "ҳафта",
    "рӯз",
    "соат",
    "дақиқа",
    "сония",
    "миллисония",
    "баъд аз %s",
    "%s пеш",
    ",", // decimal
    tgUnitMap,
    " ", // groupSeparator
    "_", // placeholderSeparator
);
