import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// Map Icelandic aliases to standard keys
const isUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ár: "y",
    ári: "y",
    árið: "y",
    árin: "y",
    árum: "y",
    d: "d",
    dag: "d",
    daga: "d",
    dagar: "d",
    dagur: "d",
    degi: "d",
    dögum: "d",
    klst: "h",
    klukkutíma: "h",
    klukkutímar: "h",
    klukkutími: "h",
    klukkutímum: "h",
    mán: "mo",
    mánuð: "mo",
    mánuði: "mo",
    mánuðir: "mo",
    mánuðum: "mo",
    mánuður: "mo",
    millisekúnda: "ms",
    millisekúndu: "ms",
    millisekúndum: "ms",
    millisekúndur: "ms",
    mín: "m",
    mínúta: "m",
    mínútu: "m",
    mínútum: "m",
    mínútur: "m",
    ms: "ms",
    s: "s",
    sek: "s",
    sekúnda: "s",
    sekúndu: "s",
    sekúndum: "s",
    sekúndur: "s",
    tímar: "h",
    tími: "h",
    v: "w",
    vika: "w",
    viku: "w",
    vikum: "w",
    vikur: "w",
} as const;

// CLDR "one": counts whose integer digits, or fraction digits, end in 1 but not in 11 (1, 21, 31, 101; not 11, 111; 1,1 and 2,21; not 1,11)
const isSingular = (counter: number): boolean => {
    const digits = Number.isInteger(counter) ? counter : Number(String(counter).split(".")[1]);

    return digits % 10 === 1 && digits % 100 !== 11;
};

type Forms = readonly [singular: string, plural: string];

const getIcelandicForm = (counter: number): number => (isSingular(counter) ? 0 : 1);

// "eftir" takes the accusative ("eftir 2 daga") and "fyrir … síðan" the dative ("fyrir 2 dögum síðan")
const unit = (nominative: Forms, accusative: Forms, dative: Forms) =>
    inflect((counter) => nominative[getIcelandicForm(counter)] as string, getIcelandicForm, { future: accusative, past: dative });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["ár", "ár"], ["ár", "ár"], ["ári", "árum"]),
    unit(["mánuður", "mánuðir"], ["mánuð", "mánuði"], ["mánuði", "mánuðum"]),
    unit(["vika", "vikur"], ["viku", "vikur"], ["viku", "vikum"]),
    unit(["dagur", "dagar"], ["dag", "daga"], ["degi", "dögum"]),
    unit(["klukkutími", "klukkutímar"], ["klukkutíma", "klukkutíma"], ["klukkutíma", "klukkutímum"]),
    unit(["mínúta", "mínútur"], ["mínútu", "mínútur"], ["mínútu", "mínútum"]),
    unit(["sekúnda", "sekúndur"], ["sekúndu", "sekúndur"], ["sekúndu", "sekúndum"]),
    unit(["millisekúnda", "millisekúndur"], ["millisekúndu", "millisekúndur"], ["millisekúndu", "millisekúndum"]),
    "eftir %s",
    "fyrir %s síðan",
    ",", // decimal separator
    isUnitMap,
    ".", // group separator
    "_", // placeholder separator
);
