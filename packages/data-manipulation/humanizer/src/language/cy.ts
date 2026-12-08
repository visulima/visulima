import type { DurationLanguage, DurationUnit, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";

// Map Welsh aliases to standard keys
const cyUnitMap: Record<string, keyof DurationUnitMeasures> = {
    a: "h",
    awr: "h",
    bl: "y",
    blwyddyn: "y",
    blynedd: "y",
    blynyddoedd: "y",
    d: "d",
    ddiwrnod: "d",
    diwrnod: "d",
    dyddiau: "d",
    eil: "s",
    eiliad: "s",
    eiliadau: "s",
    filieiliad: "ms",
    fis: "mo",
    flwyddyn: "y",
    flynedd: "y",
    funud: "m",
    m: "mo",
    milieiliad: "ms",
    milieiliadau: "ms",
    mis: "mo",
    misoedd: "mo",
    mlynedd: "y",
    ms: "ms",
    mun: "m",
    munud: "m",
    munudau: "m",
    oriau: "h",
    s: "s", // Often used internationally
    w: "w",
    wythnos: "w",
    wythnosau: "w",
} as const;

// Numerals mutate the unit word that follows. CLDR picks the form by plural category:
// 2 takes the soft mutation ("2 flynedd", "2 fis", "2 ddiwrnod", "2 funud"), and "blwyddyn"
// also turns into "flwyddyn" after 1, stays "blynedd" after 3 and 6 and takes the nasal
// mutation "mlynedd" after any other count. Words starting with a vowel or "w" do not mutate.
const unit
    = (plain: string, afterTwo: string): DurationUnit =>
        (counter) =>
            (counter === 2 ? afterTwo : plain);

export const durationLanguage: DurationLanguage = createDurationLanguage(
    (counter) => {
        if (counter === 1) {
            return "flwyddyn";
        }

        if (counter === 2) {
            return "flynedd";
        }

        return counter === 3 || counter === 6 ? "blynedd" : "mlynedd";
    },
    unit("mis", "fis"),
    "wythnos",
    unit("diwrnod", "ddiwrnod"),
    "awr",
    unit("munud", "funud"),
    "eiliad",
    unit("milieiliad", "filieiliad"),
    "mewn %s",
    "%s yn ôl",
    ".", // decimal separator
    cyUnitMap,
    ",", // group separator
    "_", // placeholder separator
);
