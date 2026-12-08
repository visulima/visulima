import type { InspectType, Options } from "../types";
import truncate from "../utils/truncate";
import wrapQuotes from "../utils/wrap-quotes";

// These are specific Unicode control/format characters that need escaping in string output.
// The combined character class is intentional - each code point is matched individually.
const otherEscapeChars = String.raw`\u007f-\u009f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff`;

// Only the quote that wraps the output needs escaping: `'` under `quoteStyle: "single"`,
// `"` under `"double"`. Escaping the other one too would be noise, and leaving the
// wrapping one alone would make `"` print as an ambiguous `"""`.
const quoteChars = { double: "\"", single: "'" } as const;

const buildEscapeRegex = (quote: string): RegExp => new RegExp(String.raw`[${quote}\0-\u001f${otherEscapeChars}]`, "g");

const stringEscapeChars = {
    double: buildEscapeRegex(quoteChars.double),
    single: buildEscapeRegex(quoteChars.single),
} as const;

const escapeCharacters = {
    "\t": String.raw`\t`,
    "\n": String.raw`\n`,
    "\f": String.raw`\f`,
    "\r": String.raw`\r`,
    "\b": String.raw`\b`,
    "\"": String.raw`\"`,
    "'": String.raw`\'`,
    "\\": "\\\\",
} as const;

const hex = 16;
const unicodeLength = 4;

const escape = (char: string): string =>

    escapeCharacters[char as keyof typeof escapeCharacters] || String.raw`\u${`0000${(char.codePointAt(0) as number).toString(hex)}`.slice(-unicodeLength)}`;

const inspectString: InspectType<string> = (string_: string, options: Options): string => {
    const escapeRegex = stringEscapeChars[options.quoteStyle === "double" ? "double" : "single"];

    if (escapeRegex.test(string_)) {
        // eslint-disable-next-line no-param-reassign
        string_ = string_.replaceAll(escapeRegex, escape);
    }

    return options.stylize(wrapQuotes(truncate(string_, options.truncate - 2), options), "string");
};

export default inspectString;
