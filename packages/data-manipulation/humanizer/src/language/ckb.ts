import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Sorani Kurdish aliases to standard keys
const ckbUnitMap: Record<string, keyof DurationUnitMeasures> = {
    چرکە: "s",
    خولەک: "m",
    ڕۆژ: "d",
    ساڵ: "y",
    کاتژمێر: "h",
    کاژێر: "h",
    مانگ: "mo",
    "میلی چرکە": "ms",
    هەفتە: "w",
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    "ساڵ",
    "مانگ",
    "هەفتە",
    "ڕۆژ",
    "کاژێر",
    "خولەک",
    "چرکە",
    "میلی چرکە",
    "لە %s",
    "پێش %s",
    "٫", // decimal - Arabic uses U+066B
    ckbUnitMap,
    "٬", // groupSeparator - Arabic uses U+066C
    "_", // placeholderSeparator
);
