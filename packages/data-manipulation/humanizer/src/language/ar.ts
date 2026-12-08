import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Arabic aliases to standard keys
const arUnitMap: Record<string, keyof DurationUnitMeasures> = {
    "أجزاء من الثانية": "ms",
    أسابيع: "w",
    أسبوع: "w",
    أسبوعين: "w",
    أشهر: "mo",
    "أشهر طويلة": "mo",
    أعوام: "y",
    أيام: "d",
    ثانية: "s",
    ثانيتان: "s",
    ثواني: "s",
    "جزء من الثانية": "ms",
    "جزآن من الثانية": "ms",
    دقائق: "m",
    دقيقة: "m",
    دقيقتان: "m",
    ساعات: "h",
    ساعة: "h",
    ساعتين: "h",
    سنة: "y",
    سنتان: "y",
    سنوات: "y",
    شهر: "mo",
    شهران: "mo",
    "شهر طويل": "mo",
    عام: "y",
    يوم: "d",
    يومين: "d",
};

const getArabicForm = (counter: number): number => {
    if (counter === 2) {
        return 1;
    }

    const lastTwoDigits = counter % 100;

    // CLDR "few" covers integers only; a fraction such as 103.5 is "other"
    if (Number.isInteger(counter) && lastTwoDigits > 2 && lastTwoDigits < 11) {
        return 2;
    }

    return 0;
};

export const durationLanguage: DurationLanguage = {
    ...createDurationLanguage(
        (counter) => ["سنة", "سنتان", "سنوات"][getArabicForm(counter)] as string,
        (counter) => ["شهر", "شهران", "أشهر"][getArabicForm(counter)] as string,
        (counter) => ["أسبوع", "أسبوعين", "أسابيع"][getArabicForm(counter)] as string,
        (counter) => ["يوم", "يومين", "أيام"][getArabicForm(counter)] as string,
        (counter) => ["ساعة", "ساعتين", "ساعات"][getArabicForm(counter)] as string,
        (counter) => ["دقيقة", "دقيقتان", "دقائق"][getArabicForm(counter)] as string,
        (counter) => ["ثانية", "ثانيتان", "ثواني"][getArabicForm(counter)] as string,
        (counter) => ["جزء من الثانية", "جزآن من الثانية", "أجزاء من الثانية"][getArabicForm(counter)] as string,
        "بعد %s",
        "منذ %s",
        "٫", // decimal - Arabic uses U+066B
        arUnitMap,
        "٬", // groupSeparator - Arabic uses U+066C
        "_", // placeholderSeparator
    ),
    _digitReplacements: ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"],
    _hideCountIf2: true,
    delimiter: " ﻭ ",
};
