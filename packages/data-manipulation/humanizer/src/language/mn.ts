import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Mongolian aliases to standard keys
const mnUnitMap: Record<string, keyof DurationUnitMeasures> = {
    "долоо хоног": "w",
    долоохоног: "w",
    "долоо хоногийн": "w",
    дх: "w",
    ж: "y",
    жил: "y",
    жилийн: "y",
    м: "m",
    миллисекунд: "ms",
    миллисекундын: "ms",
    мин: "m",
    минут: "m",
    минутын: "m",
    мс: "ms",
    мсек: "ms",
    он: "y",
    ө: "d",
    өд: "d",
    өдөр: "d",
    өдрийн: "d",
    с: "s",
    сар: "mo",
    сарын: "mo",
    сек: "s",
    секунд: "s",
    секундын: "s",
    ц: "h",
    цаг: "h",
    цагийн: "h",
} as const;

// Mongolian doesn't use plural forms for time units. "дараа" and "өмнө" take the genitive: "2 өдрийн дараа"
const unit
    = (nominative: string, genitive: string): DurationUnit =>
        (_counter, timeAdverb) =>
            (timeAdverb === undefined ? nominative : genitive);

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit("жил", "жилийн"),
    unit("сар", "сарын"),
    unit("долоо хоног", "долоо хоногийн"),
    unit("өдөр", "өдрийн"),
    unit("цаг", "цагийн"),
    unit("минут", "минутын"),
    unit("секунд", "секундын"),
    unit("миллисекунд", "миллисекундын"),
    "%s дараа",
    "%s өмнө",
    ".", // decimal separator in Mongolian
    mnUnitMap,
    ",", // group separator in Mongolian
    "_", // placeholder separator
);
