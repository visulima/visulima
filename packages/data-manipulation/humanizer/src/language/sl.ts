import type { DurationLanguage, DurationUnitMeasures, DurationUnitName } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// Map Slovenian aliases to standard keys
const slUnitMap: Record<string, keyof DurationUnitMeasures> = {
    d: "d",
    dan: "d",
    dneva: "d",
    dnevi: "d",
    dnevom: "d",
    dnevoma: "d",
    dni: "d",
    l: "y",
    let: "y",
    leta: "y",
    leti: "y",
    leto: "y",
    letom: "y",
    letoma: "y",
    m: "mo",
    mesec: "mo",
    meseca: "mo",
    mesece: "mo",
    mesecem: "mo",
    mesecema: "mo",
    mesecev: "mo",
    meseci: "mo",
    milisekund: "ms",
    milisekunda: "ms",
    milisekundama: "ms",
    milisekundami: "ms",
    milisekunde: "ms",
    milisekundi: "ms",
    milisekundo: "ms",
    min: "m",
    minut: "m",
    minuta: "m",
    minutama: "m",
    minutami: "m",
    minute: "m",
    minuti: "m",
    minuto: "m",
    ms: "ms",
    s: "s",
    sek: "s",
    sekund: "s",
    sekunda: "s",
    sekundama: "s",
    sekundami: "s",
    sekunde: "s",
    sekundi: "s",
    sekundo: "s",
    t: "w",
    teden: "w",
    tedna: "w",
    tedne: "w",
    tedni: "w",
    tednom: "w",
    tednoma: "w",
    tednov: "w",
    u: "h",
    ur: "h",
    ura: "h",
    urama: "h",
    urami: "h",
    ure: "h",
    uri: "h",
    uro: "h",
} as const;

// CLDR plural category index: 0 = one, 1 = two, 2 = few (3, 4 and every decimal count), 3 = other
const getSlovenianForm = (counter: number): number => {
    if (!Number.isInteger(counter)) {
        return 2;
    }

    const lastTwoDigits = counter % 100;

    if (lastTwoDigits === 1) {
        return 0;
    }

    if (lastTwoDigits === 2) {
        return 1;
    }

    return lastTwoDigits === 3 || lastTwoDigits === 4 ? 2 : 3;
};

type Forms = readonly [one: string, two: string, few: string, other: string];

// "čez" takes the accusative: "čez 1 uro", "čez 3 mesece"
const ACCUSATIVE: Record<DurationUnitName, Forms> = {
    d: ["dan", "dneva", "dni", "dni"],
    h: ["uro", "uri", "ure", "ur"],
    m: ["minuto", "minuti", "minute", "minut"],
    mo: ["mesec", "meseca", "mesece", "mesecev"],
    ms: ["milisekundo", "milisekundi", "milisekunde", "milisekund"],
    s: ["sekundo", "sekundi", "sekunde", "sekund"],
    w: ["teden", "tedna", "tedne", "tednov"],
    y: ["leto", "leti", "leta", "let"],
};

// "pred" takes the instrumental: "pred 1 letom", "pred 2 urama", "pred 5 dnevi"
const INSTRUMENTAL: Record<DurationUnitName, Forms> = {
    d: ["dnevom", "dnevoma", "dnevi", "dnevi"],
    h: ["uro", "urama", "urami", "urami"],
    m: ["minuto", "minutama", "minutami", "minutami"],
    mo: ["mesecem", "mesecema", "meseci", "meseci"],
    ms: ["milisekundo", "milisekundama", "milisekundami", "milisekundami"],
    s: ["sekundo", "sekundama", "sekundami", "sekundami"],
    w: ["tednom", "tednoma", "tedni", "tedni"],
    y: ["letom", "letoma", "leti", "leti"],
};

export const durationLanguage: DurationLanguage = createDurationLanguage(
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "leto";
            }

            if (counter % 100 === 2) {
                return "leti";
            }

            if (counter % 100 === 3 || counter % 100 === 4 || (Math.floor(counter) !== counter && counter % 100 <= 5)) {
                return "leta";
            }

            return "let";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.y, past: INSTRUMENTAL.y },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "mesec";
            }

            if (counter % 100 === 2 || (Math.floor(counter) !== counter && counter % 100 <= 5)) {
                return "meseca";
            }

            if (counter % 100 === 3 || counter % 100 === 4) {
                return "mesece";
            }

            return "mesecev";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.mo, past: INSTRUMENTAL.mo },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "teden";
            }

            if (counter % 100 === 2 || (Math.floor(counter) !== counter && counter % 100 <= 4)) {
                return "tedna";
            }

            if (counter % 100 === 3 || counter % 100 === 4) {
                return "tedne";
            }

            return "tednov";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.w, past: INSTRUMENTAL.w },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "dan";
            }

            if (counter % 100 === 2) {
                return "dneva";
            }

            return "dni";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.d, past: INSTRUMENTAL.d },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "ura";
            }

            if (counter % 100 === 2) {
                return "uri";
            }

            if (counter % 100 === 3 || counter % 100 === 4 || Math.floor(counter) !== counter) {
                return "ure";
            }

            return "ur";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.h, past: INSTRUMENTAL.h },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "minuta";
            }

            if (counter % 100 === 2) {
                return "minuti";
            }

            if (counter % 100 === 3 || counter % 100 === 4 || (Math.floor(counter) !== counter && counter % 100 <= 4)) {
                return "minute";
            }

            return "minut";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.m, past: INSTRUMENTAL.m },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "sekunda";
            }

            if (counter % 100 === 2) {
                return "sekundi";
            }

            if (counter % 100 === 3 || counter % 100 === 4 || Math.floor(counter) !== counter) {
                return "sekunde";
            }

            return "sekund";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.s, past: INSTRUMENTAL.s },
    ),
    inflect(
        (counter) => {
            if (counter % 100 === 1) {
                return "milisekunda";
            }

            if (counter % 100 === 2) {
                return "milisekundi";
            }

            if (counter % 100 === 3 || counter % 100 === 4 || Math.floor(counter) !== counter) {
                return "milisekunde";
            }

            return "milisekund";
        },
        getSlovenianForm,
        { future: ACCUSATIVE.ms, past: INSTRUMENTAL.ms },
    ),
    "čez %s",
    "pred %s",
    ",",
    slUnitMap,
    ".",
    "_",
);
