import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// Map Kannada aliases to standard keys
const knUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    ಗಂ: "h",
    ಗಂಟೆ: "h",
    ಗಂಟೆಗಳ: "h",
    ಗಂಟೆಗಳಲ್ಲಿ: "h",
    ಗಂಟೆಗಳು: "h",
    ಗಂಟೆಯಲ್ಲಿ: "h",
    ತಿಂ: "mo",
    ತಿಂಗಳ: "mo",
    ತಿಂಗಳಲ್ಲಿ: "mo",
    ತಿಂಗಳು: "mo",
    ತಿಂಗಳುಗಳ: "mo",
    ತಿಂಗಳುಗಳಲ್ಲಿ: "mo",
    ತಿಂಗಳುಗಳು: "mo",
    ದಿ: "d",
    ದಿನ: "d",
    ದಿನಗಳ: "d",
    ದಿನಗಳಲ್ಲಿ: "d",
    ದಿನಗಳು: "d",
    ದಿನದ: "d",
    ದಿನದಲ್ಲಿ: "d",
    ನಿ: "m",
    ನಿಮಿಷ: "m",
    ನಿಮಿಷಗಳ: "m",
    ನಿಮಿಷಗಳಲ್ಲಿ: "m",
    ನಿಮಿಷಗಳು: "m",
    ನಿಮಿಷದ: "m",
    ನಿಮಿಷದಲ್ಲಿ: "m",
    ಮಿಲಿಸೆಕೆಂಡುಗಳ: "ms",
    ಮಿಲಿಸೆಕೆಂಡುಗಳು: "ms",
    ಮಿಲಿಸೆಕೆಂಡ್: "ms",
    ಮಿಲಿಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ: "ms",
    ಮಿಲಿಸೆಕೆಂಡ್‌ನಲ್ಲಿ: "ms",
    ಮಿಸೆ: "ms",
    ವ: "y",
    ವರ್ಷ: "y",
    ವರ್ಷಗಳ: "y",
    ವರ್ಷಗಳಲ್ಲಿ: "y",
    ವರ್ಷಗಳು: "y",
    ವರ್ಷದ: "y",
    ವರ್ಷದಲ್ಲಿ: "y",
    ವಾ: "w",
    ವಾರ: "w",
    ವಾರಗಳ: "w",
    ವಾರಗಳಲ್ಲಿ: "w",
    ವಾರಗಳು: "w",
    ವಾರದ: "w",
    ವಾರದಲ್ಲಿ: "w",
    ಸೆ: "s",
    ಸೆಕೆಂಡುಗಳ: "s",
    ಸೆಕೆಂಡುಗಳು: "s",
    ಸೆಕೆಂಡ್: "s",
    ಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ: "s",
    ಸೆಕೆಂಡ್‌ನಲ್ಲಿ: "s",
} as const;

type Forms = readonly [singular: string, plural: string];

const getKannadaForm = (counter: number): number => (counter === 1 ? 0 : 1);

// The future fuses the locative onto the noun ("2 ದಿನಗಳಲ್ಲಿ", "in 2 days"), so its template is a bare "%s";
// "ಹಿಂದೆ" takes the genitive ("2 ದಿನಗಳ ಹಿಂದೆ"), except that CLDR keeps a single hour or second in the nominative
const unit = (nominative: Forms, locative: Forms, genitive: Forms) =>
    inflect((counter) => nominative[getKannadaForm(counter)] as string, getKannadaForm, { future: locative, past: genitive });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["ವರ್ಷ", "ವರ್ಷಗಳು"], ["ವರ್ಷದಲ್ಲಿ", "ವರ್ಷಗಳಲ್ಲಿ"], ["ವರ್ಷದ", "ವರ್ಷಗಳ"]),
    unit(["ತಿಂಗಳು", "ತಿಂಗಳುಗಳು"], ["ತಿಂಗಳಲ್ಲಿ", "ತಿಂಗಳುಗಳಲ್ಲಿ"], ["ತಿಂಗಳ", "ತಿಂಗಳುಗಳ"]),
    unit(["ವಾರ", "ವಾರಗಳು"], ["ವಾರದಲ್ಲಿ", "ವಾರಗಳಲ್ಲಿ"], ["ವಾರದ", "ವಾರಗಳ"]),
    unit(["ದಿನ", "ದಿನಗಳು"], ["ದಿನದಲ್ಲಿ", "ದಿನಗಳಲ್ಲಿ"], ["ದಿನದ", "ದಿನಗಳ"]),
    unit(["ಗಂಟೆ", "ಗಂಟೆಗಳು"], ["ಗಂಟೆಯಲ್ಲಿ", "ಗಂಟೆಗಳಲ್ಲಿ"], ["ಗಂಟೆ", "ಗಂಟೆಗಳ"]),
    unit(["ನಿಮಿಷ", "ನಿಮಿಷಗಳು"], ["ನಿಮಿಷದಲ್ಲಿ", "ನಿಮಿಷಗಳಲ್ಲಿ"], ["ನಿಮಿಷದ", "ನಿಮಿಷಗಳ"]),
    // "\u200C" (zero-width non-joiner) keeps the virama of "ಸೆಕೆಂಡ್" visible before the suffix, as CLDR writes it
    unit(["ಸೆಕೆಂಡ್", "ಸೆಕೆಂಡುಗಳು"], ["ಸೆಕೆಂಡ್\u200Cನಲ್ಲಿ", "ಸೆಕೆಂಡ್\u200Cಗಳಲ್ಲಿ"], ["ಸೆಕೆಂಡ್", "ಸೆಕೆಂಡುಗಳ"]),
    unit(["ಮಿಲಿಸೆಕೆಂಡ್", "ಮಿಲಿಸೆಕೆಂಡುಗಳು"], ["ಮಿಲಿಸೆಕೆಂಡ್\u200Cನಲ್ಲಿ", "ಮಿಲಿಸೆಕೆಂಡ್\u200Cಗಳಲ್ಲಿ"], ["ಮಿಲಿಸೆಕೆಂಡ್", "ಮಿಲಿಸೆಕೆಂಡುಗಳ"]),
    "%s",
    "%s ಹಿಂದೆ",
    ".", // decimal separator
    knUnitMap,
    ",", // group separator
    "_", // placeholder separator
);
