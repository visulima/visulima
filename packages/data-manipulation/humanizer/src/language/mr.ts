import type { DurationLanguage, DurationUnitMeasures } from "../types";
import createDurationLanguage from "./util/create-duration-language";
import inflect from "./util/duration/inflect";

// Map Marathi aliases to standard keys
const mrUnitMap: Record<string, keyof DurationUnitMeasures> = {
    ms: "ms",
    आ: "w",
    आठवडा: "w",
    आठवडे: "w",
    आठवड्यापूर्वी: "w",
    आठवड्यांपूर्वी: "w",
    आठवड्यामध्ये: "w",
    आठवड्यांमध्ये: "w",
    ता: "h",
    तास: "h",
    तासापूर्वी: "h",
    तासांपूर्वी: "h",
    तासामध्ये: "h",
    तासांमध्ये: "h",
    दि: "d",
    दिवस: "d",
    दिवसापूर्वी: "d",
    दिवसांपूर्वी: "d",
    दिवसामध्ये: "d",
    दिवसांमध्ये: "d",
    म: "mo",
    महिना: "mo",
    महिने: "mo",
    महिन्यापूर्वी: "mo",
    महिन्यांपूर्वी: "mo",
    महिन्यामध्ये: "mo",
    महिन्यांमध्ये: "mo",
    मि: "m",
    मिनिट: "m",
    मिनिटापूर्वी: "m",
    मिनिटांपूर्वी: "m",
    मिनिटामध्ये: "m",
    मिनिटांमध्ये: "m",
    मिनिटे: "m",
    मिलिसे: "ms",
    मिलिसेकंद: "ms",
    मिलिसेकंदापूर्वी: "ms",
    मिलिसेकंदांपूर्वी: "ms",
    मिलिसेकंदामध्ये: "ms",
    मिलिसेकंदांमध्ये: "ms",
    व: "y",
    वर्ष: "y",
    वर्षापूर्वी: "y",
    वर्षांपूर्वी: "y",
    वर्षामध्ये: "y",
    वर्षांमध्ये: "y",
    वर्षे: "y",
    से: "s",
    सेकंद: "s",
    सेकंदापूर्वी: "s",
    सेकंदांपूर्वी: "s",
    सेकंदामध्ये: "s",
    सेकंदांमध्ये: "s",
} as const;

type Forms = readonly [singular: string, plural: string];

const getMarathiForm = (counter: number): number => (counter === 1 ? 0 : 1);

// "मध्ये" ("in") and "पूर्वी" ("ago") are written joined to the oblique noun ("2 दिवसांपूर्वी"),
// so the unit words carry them and both templates are a bare "%s"
const unit = (nominative: Forms, oblique: Forms) =>
    inflect((counter) => nominative[getMarathiForm(counter)] as string, getMarathiForm, {
        future: oblique.map((word) => `${word}मध्ये`),
        past: oblique.map((word) => `${word}पूर्वी`),
    });

export const durationLanguage: DurationLanguage = createDurationLanguage(
    unit(["वर्ष", "वर्षे"], ["वर्षा", "वर्षां"]),
    unit(["महिना", "महिने"], ["महिन्या", "महिन्यां"]),
    unit(["आठवडा", "आठवडे"], ["आठवड्या", "आठवड्यां"]),
    unit(["दिवस", "दिवस"], ["दिवसा", "दिवसां"]),
    unit(["तास", "तास"], ["तासा", "तासां"]),
    unit(["मिनिट", "मिनिटे"], ["मिनिटा", "मिनिटां"]),
    unit(["सेकंद", "सेकंद"], ["सेकंदा", "सेकंदां"]),
    unit(["मिलिसेकंद", "मिलिसेकंद"], ["मिलिसेकंदा", "मिलिसेकंदां"]),
    "%s",
    "%s",
    ".",
    mrUnitMap,
    ",",
    "_",
);
