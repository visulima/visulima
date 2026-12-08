import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Hebrew aliases to standard keys
const heUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    "ד'": "m",
    דקה: "m",
    דקות: "m",
    "ח'": "mo",
    חודש: "mo",
    חודשיים: "mo",
    חודשים: "mo",
    "י'": "d",
    יום: "d",
    יומיים: "d",
    ימים: "d",
    "מא'": "ms", // often stands for millisecond
    מילישניה: "ms",
    מילישניות: "ms",
    מילישנייה: "ms",
    "ש'": "y",
    "שב'": "w", // Final attempt at order
    שבוע: "w",
    שבועות: "w",
    שבועיים: "w",
    "שנ'": "s",
    שנה: "y",
    שניה: "s",
    שניות: "s",
    שנים: "y",
    שנתיים: "y",
    "שע'": "h",
    שעה: "h",
    שעות: "h",
    שעתיים: "h",
    "שתי דקות": "m",
    "שתי מילישניות": "ms",
    "שתי שניות": "s",
} as const;

// Hebrew has dual forms for 2 that stand without the numeral ("יומיים", "two days"); minutes
// and seconds have none, so their word for 2 spells the numeral out ("שתי דקות")
const unit
    = (singular: string, dual: string, plural: string): DurationUnit =>
        (counter) => {
            if (counter === 1) {
                return singular;
            }

            return counter === 2 ? dual : plural;
        };

export const durationLanguage: DurationLanguage = {
    ...createDurationLanguage(
        unit("שנה", "שנתיים", "שנים"),
        unit("חודש", "חודשיים", "חודשים"),
        unit("שבוע", "שבועיים", "שבועות"),
        unit("יום", "יומיים", "ימים"),
        unit("שעה", "שעתיים", "שעות"),
        unit("דקה", "שתי דקות", "דקות"),
        unit("שניה", "שתי שניות", "שניות"),
        unit("מילישנייה", "שתי מילישניות", "מילישניות"),
        "בעוד %s",
        "לפני %s",
        ".", // decimal separator (often .)
        heUnitMap,
        ",", // group separator (often ,)
        "_", // placeholder separator
    ),
    _hideCountIf2: true,
};
