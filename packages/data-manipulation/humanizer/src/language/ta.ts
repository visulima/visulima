import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// Map Tamil aliases to standard keys
const taUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    ஆ: "y",
    ஆண்டில்: "y",
    ஆண்டிற்கு: "y",
    ஆண்டு: "y",
    ஆண்டுகளில்: "y",
    ஆண்டுகளுக்கு: "y",
    ஆண்டுகள்: "y",
    நா: "d",
    நாட்களில்: "d",
    நாட்களுக்கு: "d",
    நாட்கள்: "d",
    நாளில்: "d",
    நாளுக்கு: "d",
    நாள்: "d",
    நி: "m",
    நிமிடங்களில்: "m",
    நிமிடங்களுக்கு: "m",
    நிமிடங்கள்: "m",
    நிமிடத்தில்: "m",
    நிமிடத்திற்கு: "m",
    நிமிடம்: "m",
    நொடி: "s", // common alternative
    நொடிகள்: "s",
    ம: "h",
    மணி: "h",
    மணிகள்: "h",
    மணிநேரத்தில்: "h",
    மணிநேரம்: "h", // common alternative
    மா: "mo",
    மாதங்களில்: "mo",
    மாதங்களுக்கு: "mo",
    மாதங்கள்: "mo",
    மாதத்தில்: "mo",
    மாதத்துக்கு: "mo",
    மாதம்: "mo",
    மில்லிநொடி: "ms",
    "மில்லி விநாடி": "ms",
    மில்லிவிநாடி: "ms",
    மில்லிவிநாடிகளில்: "ms",
    மில்லிவிநாடிகளுக்கு: "ms",
    "மில்லி விநாடிகள்": "ms",
    மில்லிவிநாடிகள்: "ms",
    மில்லிவிநாடிக்கு: "ms",
    மில்லிவிநாடியில்: "ms",
    மில்லிவினாடி: "ms",
    மிவி: "ms",
    வருடம்: "y",
    வா: "w",
    வாரங்களில்: "w",
    வாரங்களுக்கு: "w",
    வாரங்கள்: "w",
    வாரத்தில்: "w",
    வாரத்திற்கு: "w",
    வாரம்: "w",
    வி: "s",
    வினாடி: "s",
    வினாடிகளில்: "s",
    வினாடிகளுக்கு: "s",
    வினாடிகள்: "s",
    வினாடிக்கு: "s",
    வினாடியில்: "s",
} as const;

type Forms = readonly [singular: string, plural: string];

const getTamilForm = (counter: number): number => (counter === 1 ? 0 : 1);

// The future fuses the locative onto the noun ("2 நாட்களில்", "in 2 days"), so its template is a bare "%s";
// "முன்பு" takes the dative ("2 நாட்களுக்கு முன்பு"), except that CLDR keeps "மணிநேரம்" in the nominative
const unit = (nominative: Forms, locative: Forms, dative: Forms) =>
    inflect((counter) => nominative[getTamilForm(counter)] as string, getTamilForm, { future: locative, past: dative });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["ஆண்டு", "ஆண்டுகள்"], ["ஆண்டில்", "ஆண்டுகளில்"], ["ஆண்டிற்கு", "ஆண்டுகளுக்கு"]),
    unit(["மாதம்", "மாதங்கள்"], ["மாதத்தில்", "மாதங்களில்"], ["மாதத்துக்கு", "மாதங்களுக்கு"]),
    unit(["வாரம்", "வாரங்கள்"], ["வாரத்தில்", "வாரங்களில்"], ["வாரத்திற்கு", "வாரங்களுக்கு"]),
    unit(["நாள்", "நாட்கள்"], ["நாளில்", "நாட்களில்"], ["நாளுக்கு", "நாட்களுக்கு"]),
    unit(["மணிநேரம்", "மணிநேரம்"], ["மணிநேரத்தில்", "மணிநேரத்தில்"], ["மணிநேரம்", "மணிநேரம்"]),
    unit(["நிமிடம்", "நிமிடங்கள்"], ["நிமிடத்தில்", "நிமிடங்களில்"], ["நிமிடத்திற்கு", "நிமிடங்களுக்கு"]),
    unit(["வினாடி", "வினாடிகள்"], ["வினாடியில்", "வினாடிகளில்"], ["வினாடிக்கு", "வினாடிகளுக்கு"]),
    unit(["மில்லிவிநாடி", "மில்லிவிநாடிகள்"], ["மில்லிவிநாடியில்", "மில்லிவிநாடிகளில்"], ["மில்லிவிநாடிக்கு", "மில்லிவிநாடிகளுக்கு"]),
    "%s",
    "%s முன்பு",
    ".", // decimal separator
    taUnitMap,
    ",", // group separator
    "_", // placeholder separator
);
