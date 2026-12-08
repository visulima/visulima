import type { InspectType, Options } from "../types";
import truncate from "../utils/truncate";
import wrapQuotes from "../utils/wrap-quotes";

// These are specific Unicode control/format characters that need escaping in string output.
// The combined character class is intentional - each code point is matched individually.
const otherEscapeChars = String.raw`\u007f-\u009f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff`;

// Only the quote that wraps the output needs escaping: `'` under `quoteStyle: "single"`,
// `"` under `"double"`. Escaping the other one too would be noise, and leaving the
// wrapping one alone would make `"` print as an ambiguous `"""`.
// The double variant also escapes `\` like `util.inspect`, so a literal backslash before a
// quote cannot cancel that quote's escape. The single variant keeps its historical output.
const quoteChars = { double: String.raw`"\\`, single: "'" } as const;

// `multilineStrings` keeps `\n` (`\u000a`) out of the class so it prints as a real line
// break. Every other control character, `\r` included, is still escaped.
const controlChars = String.raw`\0-\u001f`;
const controlCharsExceptNewline = String.raw`\0-\u0009\u000b-\u001f`;

const buildEscapeRegex = (quote: string, multiline: boolean): RegExp =>
    new RegExp(String.raw`[${quote}${multiline ? controlCharsExceptNewline : controlChars}${otherEscapeChars}]`, "g");

// Indexed by `Number(options.multilineStrings)`.
const stringEscapeChars = {
    double: [buildEscapeRegex(quoteChars.double, false), buildEscapeRegex(quoteChars.double, true)],
    single: [buildEscapeRegex(quoteChars.single, false), buildEscapeRegex(quoteChars.single, true)],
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
    const escapeRegex = stringEscapeChars[options.quoteStyle === "double" ? "double" : "single"][options.multilineStrings ? 1 : 0];

    if (escapeRegex.test(string_)) {
        // eslint-disable-next-line no-param-reassign
        string_ = string_.replaceAll(escapeRegex, escape);
    }

    return options.stylize(wrapQuotes(truncate(string_, options.truncate - 2), options), "string");
};

export default inspectString;
