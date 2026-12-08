import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Tamil aliases to standard keys
const taUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    ஆ: "y",
    ஆண்டு: "y",
    ஆண்டுகள்: "y",
    நா: "d",
    நாட்கள்: "d",
    நாள்: "d",
    நி: "m",
    நிமிடங்கள்: "m",
    நிமிடம்: "m",
    நொடி: "s", // common alternative
    நொடிகள்: "s",
    ம: "h",
    மணி: "h",
    மணிகள்: "h",
    மணிநேரம்: "h", // common alternative
    மா: "mo",
    மாதங்கள்: "mo",
    மாதம்: "mo",
    மில்லிநொடி: "ms",
    "மில்லி விநாடி": "ms",
    மில்லிவிநாடி: "ms",
    "மில்லி விநாடிகள்": "ms",
    மில்லிவிநாடிகள்: "ms",
    மில்லிவினாடி: "ms",
    மிவி: "ms",
    வருடம்: "y",
    வா: "w",
    வாரங்கள்: "w",
    வாரம்: "w",
    வி: "s",
    வினாடி: "s",
    வினாடிகள்: "s",
} as const;

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => (counter === 1 ? "ஆண்டு" : "ஆண்டுகள்"),
    (counter) => (counter === 1 ? "மாதம்" : "மாதங்கள்"),
    (counter) => (counter === 1 ? "வாரம்" : "வாரங்கள்"),
    (counter) => (counter === 1 ? "நாள்" : "நாட்கள்"),
    "மணிநேரம்",
    (counter) => `நிமிட${counter === 1 ? "ம்" : "ங்கள்"}`,
    (counter) => `வினாடி${counter === 1 ? "" : "கள்"}`,
    (counter) => `மில்லிவிநாடி${counter === 1 ? "" : "கள்"}`,
    "%s இல்",
    "%s முன்பு",
    ".", // decimal separator
    taUnitMap,
    ",", // group separator
    "_", // placeholder separator
);
