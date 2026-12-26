import { durationLanguage, englishUnitMap } from "./language/en";
import validateDurationLanguage from "./language/util/validate-duration-language";
import type { DurationLanguage, DurationUnitMeasures, ParseDurationOptions } from "./types";

// Standard unit measures used for default unit lookups
const STANDARD_UNIT_MEASURES: DurationUnitMeasures = {
    d: 86_400_000,
    h: 3_600_000,
    m: 60_000,
    mo: 2_629_746_000,
    ms: 1,
    s: 1000,
    w: 604_800_000,
    y: 31_556_952_000,
};

const ESCAPE_REGEX = /[-/\\^$*+?.()|[\]{}]/g;

const UNIT_REGEX_CACHE = new WeakMap<DurationUnitMeasures | Record<string, string>, RegExp>();

interface SeparatorRegexes {
    decimalRewrite: RegExp | undefined;
    groupedNumber: RegExp | undefined;
    groupedRun: RegExp | undefined;
    groupSeparator: RegExp | undefined;
    placeholderStrip: RegExp | undefined;
}

// The two separator-normalization regexes depend only on the effective
// decimal/group/placeholder separators, so they are compiled once per
// combination. Keyed on the separators rather than the language object because
// the `decimal` option overrides the language's own. Bounded like the
// conjunction cache, since `decimal` is caller input.
const SEPARATOR_REGEX_CACHE = new Map<string, SeparatorRegexes>();

const SEPARATOR_REGEX_CACHE_LIMIT = 64;

const getSeparatorRegexes = (decimalSeparator: string, groupSeparator: string, placeholderSeparator: string): SeparatorRegexes => {
    const cacheKey = `${decimalSeparator}\u0000${groupSeparator}\u0000${placeholderSeparator}`;

    let regexes = SEPARATOR_REGEX_CACHE.get(cacheKey);

    if (regexes === undefined) {
        if (SEPARATOR_REGEX_CACHE.size >= SEPARATOR_REGEX_CACHE_LIMIT) {
            SEPARATOR_REGEX_CACHE.clear();
        }

        // A decimal override can collide with the language's group separator
        // (en groups with "," and `decimal: ","` makes it the decimal mark);
        // the decimal mark wins and is never stripped as grouping.
        const escape = (separator: string): string => separator.replaceAll(ESCAPE_REGEX, String.raw`\$&`);
        const hasPlaceholder = placeholderSeparator !== "" && placeholderSeparator !== decimalSeparator;
        const hasGroup = groupSeparator !== "" && groupSeparator !== decimalSeparator;
        const group = escape(groupSeparator);

        regexes = {
            // An empty decimal mark cannot be told apart from adjacent digits;
            // rewriting it would turn "15 hours" into 1.5 hours.
            decimalRewrite:
                decimalSeparator === "." || decimalSeparator === "" ? undefined : new RegExp(String.raw`(\d)${escape(decimalSeparator)}(\d)`, "g"),
            // A group mark is stripped only from a number that is grouped as a
            // whole: the last group has three digits and earlier ones two or
            // three, so Indian "1,00,000" and de "1.500.000" strip while de
            // "1.5" is left alone instead of being read as 15.
            groupedNumber: hasGroup ? new RegExp(String.raw`^\d{1,3}(?:${group}\d{2,3})*${group}\d{3}$`) : undefined,
            // Each maximal run of digits and group marks is matched once and
            // checked as a whole, so a malformed run is never rescanned.
            groupedRun: hasGroup ? new RegExp(String.raw`\d+(?:${group}\d+)*`, "g") : undefined,
            groupSeparator: hasGroup ? new RegExp(group, "g") : undefined,
            placeholderStrip: hasPlaceholder ? new RegExp(String.raw`(\d)${escape(placeholderSeparator)}(?=\d)`, "g") : undefined,
        };

        SEPARATOR_REGEX_CACHE.set(cacheKey, regexes);
    }

    return regexes;
};
// Full ISO 8601 duration: optional date part (Y/M/W/D) and optional time part
// (H/M/S with fractional seconds). Either part may be empty but at least one
// component must be present (validated after matching). The week form (P2W) is
// mutually exclusive with the other date designators per the spec, but we accept
// it alongside them leniently. Fractional values are allowed on every field.
//
// Built from a single fragment per designator to keep it readable; the pattern
// is linear (each `\d+(?:[.,]\d+)?` requires a designator letter to repeat), so
// it is not subject to catastrophic backtracking.
const isoNumber = (designator: string): string => String.raw`(?:(\d+(?:[.,]\d+)?)${designator})?`;
const ISO_FORMAT = new RegExp(
    `^P${isoNumber("Y")}${isoNumber("M")}${isoNumber("W")}${isoNumber("D")}(?:T${isoNumber("H")}${isoNumber("M")}${isoNumber("S")})?$`,
    "i",
);
// Text allowed between two matched pieces. `duration()` joins its pieces with
// ", " by default, so a single comma surrounded by whitespace is part of the
// grammar rather than noise.
//
// A comma here can never be a decimal or grouping mark: the gap always begins
// after a unit word and ends before the next number, and in-number separators
// have already been rewritten by `decimalRewrite`/`groupedNumber`/`placeholderStrip` (which only fire
// between two digits) before this check runs. Anything else in the gap still
// invalidates the whole input.
const PIECE_DELIMITER_REGEX = /^(?:\s*,)?\s*$/;

// `duration()`'s `conjunction` ("2 days and 5 hours") is caller-supplied and
// arbitrary — no language pack carries a word for "and"/"et"/"und", `duration()`
// only ever inserts the string the caller handed it — so the parser cannot know
// it in advance. It is therefore accepted as a `parseDuration` option: pass the
// same `conjunction` you formatted with and the output round-trips.
//
// Given one, the gap between two pieces may additionally be that conjunction,
// optionally preceded by the comma `serialComma: true` prepends before the final
// piece ("a, b, and c"). The conjunction is matched on its trimmed form with
// `\s*` on either side, so " and ", "and " and "and" all describe the same gap.
// Everything else in the gap still invalidates the input: passing a conjunction
// widens the grammar by exactly one known word, never by "any word".
// The case-insensitive unit regex never equates "İ" (U+0130) with "i", and
// toLowerCase() turns it into "i" + U+0307, so Turkish units written in
// capitals ("DAKİKA") never matched their unitMap key.
// Compose a decomposed I + U+0307 first, then fold the letter to plain "i".
// The conjunction gets the same folding so " İLE " still matches the input.
const foldDottedCapitalI = (text: string): string => text.normalize("NFC").replaceAll("\u0130", "i");

const CONJUNCTION_DELIMITER_REGEX_CACHE = new Map<string, RegExp>();

// The cache key is caller input, so it is bounded rather than unbounded; real
// callers reuse one or two conjunctions and never come close to the limit.
const CONJUNCTION_DELIMITER_REGEX_CACHE_LIMIT = 64;

const getPieceDelimiterRegex = (conjunction: string | undefined): RegExp => {
    const trimmedConjunction = conjunction === undefined ? "" : conjunction.trim();

    if (trimmedConjunction.length === 0) {
        return PIECE_DELIMITER_REGEX;
    }

    let regex = CONJUNCTION_DELIMITER_REGEX_CACHE.get(trimmedConjunction);

    if (regex === undefined) {
        if (CONJUNCTION_DELIMITER_REGEX_CACHE.size >= CONJUNCTION_DELIMITER_REGEX_CACHE_LIMIT) {
            CONJUNCTION_DELIMITER_REGEX_CACHE.clear();
        }

        const escapedConjunction = foldDottedCapitalI(trimmedConjunction).replaceAll(ESCAPE_REGEX, String.raw`\$&`);

        regex = new RegExp(String.raw`^(?:\s*,)?\s*(?:${escapedConjunction}\s*)?$`, "i");

        CONJUNCTION_DELIMITER_REGEX_CACHE.set(trimmedConjunction, regex);
    }

    return regex;
};

// A language with `_hideCountIf2` writes a count of 2 as the unit word alone (Hebrew "יומיים",
// "two days"; Arabic "يومين"). Those words get their 2 back before the pieces are matched.
const DUAL_REGEX_CACHE = new WeakMap<DurationLanguage, RegExp>();

const DURATION_UNIT_NAMES = ["y", "mo", "w", "d", "h", "m", "s", "ms"] as const;

const getDualRegex = (language: DurationLanguage): RegExp => {
    let regex = DUAL_REGEX_CACHE.get(language);

    if (regex === undefined) {
        const duals = DURATION_UNIT_NAMES.map((unitName) => {
            const word = language[unitName];

            return typeof word === "function" ? word(2) : word;
        })
            .toSorted((a, b) => b.length - a.length)
            .map((word) => word.replaceAll(ESCAPE_REGEX, String.raw`\$&`))
            .join("|");

        // A word that a number precedes ("2 ימים") already carries its count; the replacer leaves it alone.
        // A capture, not a lookbehind, because a \s* in a lookbehind rescans a whitespace run at every position.
        regex = new RegExp(String.raw`([\d.]\s*)?(?:${duals})`, "g");

        DUAL_REGEX_CACHE.set(language, regex);
    }

    return regex;
};

const COLON_FORMAT = /^(?:(\d+):)?(?:(\d+):)?(\d+)$/;
const DOT_BEFORE_DIGIT_REGEX = /\.\d/;
const NUMERIC_STRING_REGEX = /^[+-]?\d+(?:\.\d+)?$/;
const SIGN_PREFIX_REGEX = /^[-+]/;

/**
 * Parses a human-readable duration string into milliseconds using specified language units.
 *
 * Supported input formats: localized unit strings (`"1h 20min"`, `"2 days"`, `"-3 hafta"`),
 * plain numbers (interpreted as `options.defaultUnit`, default `"ms"`), colon time
 * (`"hh:mm:ss"` / `"mm:ss"`), and ISO 8601 durations including the date part, week
 * form and fractional values (`"PT1H30M"`, `"P3DT4H"`, `"P1Y2M"`, `"P2W"`, `"PT1.5S"`).
 *
 * Pieces are separated by whitespace or the `", "` delimiter `duration()` emits by
 * default. Conjunctions ("2 days and 5 hours") are only accepted when the same
 * `conjunction` string is passed back via `options.conjunction`.
 * @param value The string to parse.
 * @param options Optional configuration including language, default unit and conjunction.
 * @returns The duration in milliseconds, or undefined if the string cannot be parsed.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
const parseDuration = (value: string, options?: ParseDurationOptions): number | undefined => {
    if (typeof value !== "string" || value.length === 0) {
        return undefined;
    }

    const { conjunction, decimal, defaultUnit = "ms", language = durationLanguage, unitMeasures = STANDARD_UNIT_MEASURES } = options ?? {};

    validateDurationLanguage(language);

    const decimalSeparator = decimal ?? language.decimal ?? ".";
    const { decimalRewrite, groupedNumber, groupedRun, groupSeparator, placeholderStrip } = getSeparatorRegexes(decimalSeparator, language.groupSeparator ?? ",", language.placeholderSeparator ?? "_");

    const currentUnitMap = language.unitMap ?? englishUnitMap; // Fallback needed if englishUnitMap is not guaranteed

    const foldedValue = foldDottedCapitalI(value);

    let processedValue = placeholderStrip === undefined ? foldedValue : foldedValue.replaceAll(placeholderStrip, "$1");

    if (groupedNumber !== undefined && groupedRun !== undefined && groupSeparator !== undefined) {
        processedValue = processedValue.replaceAll(groupedRun, (run) => {
            if (!groupedNumber.test(run)) {
                return run;
            }

            return run.replaceAll(groupSeparator, "");
        });
    }

    // With valid grouping stripped, a dot left before a digit is a decimal
    // mark the language does not use: de "1.5 Stunden" or ".5 Stunden" is a
    // typo or English input, not 1.5 or 0.5 hours. No unit word contains a
    // dot, so this never trips on a unit. ISO 8601 accepts either mark. The
    // configured mark itself may contain a dot (`decimal: ".."`), so its
    // matches are blanked out before looking.
    if (
        decimalSeparator !== "."
        && DOT_BEFORE_DIGIT_REGEX.test(decimalRewrite === undefined ? processedValue : processedValue.replaceAll(decimalRewrite, "$1 $2"))
        && !ISO_FORMAT.test(value)
    ) {
        return undefined;
    }

    if (decimalRewrite !== undefined) {
        // Replace EVERY decimal separator that sits between two digits — using a
        // plain string pattern with `.replace` would only convert the first
        // occurrence, silently mis-parsing inputs like "1,5 h 2,5 min".
        processedValue = processedValue.replaceAll(decimalRewrite, "$1.$2");
    }

    // Test the separator-normalized value, not the raw input, so localized bare
    // numbers ("1,5" with a comma decimal, "1,000"/"1_000" with grouping) reach
    // the numeric fast path instead of falling through and returning undefined.
    if (NUMERIC_STRING_REGEX.test(processedValue.trim())) {
        const numberOnly = Number.parseFloat(processedValue.trim());

        // `defaultUnit` is already a canonical key ("h", "d", …); looking it up
        // in the localized unitMap would treat it as a word of that language.
        // hasOwn keeps an unknown key from a JS caller returning NaN.
        if (!Number.isNaN(numberOnly) && Object.hasOwn(unitMeasures, defaultUnit)) {
            return numberOnly * unitMeasures[defaultUnit];
        }

        return undefined;
    }

    const isoMatch = ISO_FORMAT.exec(value);

    if (isoMatch) {
        // Capture-group index → unit measure. Groups:
        // [1]=years [2]=months [3]=weeks [4]=days [5]=hours [6]=minutes [7]=seconds
        const isoUnitMeasures: [number, number][] = [
            [1, STANDARD_UNIT_MEASURES.y],
            [2, STANDARD_UNIT_MEASURES.mo],
            [3, STANDARD_UNIT_MEASURES.w],
            [4, STANDARD_UNIT_MEASURES.d],
            [5, STANDARD_UNIT_MEASURES.h],
            [6, STANDARD_UNIT_MEASURES.m],
            [7, STANDARD_UNIT_MEASURES.s],
        ];

        let isoTotal = 0;
        let isoHasComponent = false;

        for (const [groupIndex, measure] of isoUnitMeasures) {
            const raw = isoMatch[groupIndex];

            if (raw !== undefined) {
                isoHasComponent = true;
                isoTotal += Number.parseFloat(raw.replace(",", ".")) * measure;
            }
        }

        // At least one component must be present, otherwise the bare "P"/"PT"
        // string is not a valid duration and falls through to other formats.
        if (isoHasComponent) {
            return isoTotal;
        }
    }

    const colonMatch = COLON_FORMAT.exec(value);

    if (colonMatch) {
        let hours = 0;
        let minutes = 0;

        if (colonMatch[2] !== undefined) {
            // Format: hh:mm:ss   → groups [1]=hh, [2]=mm, [3]=ss
            hours = Number.parseInt(colonMatch[1] ?? "0", 10);
            minutes = Number.parseInt(colonMatch[2], 10);
        } else if (colonMatch[1] !== undefined) {
            // Format:  mm:ss     → groups [1]=mm, [3]=ss
            minutes = Number.parseInt(colonMatch[1], 10);
        }

        const seconds = Number.parseInt(colonMatch[3] ?? "0", 10);

        // Calculate total milliseconds
        return hours * 3_600_000 + minutes * 60_000 + seconds * 1000;
    }

    let durationRegex = UNIT_REGEX_CACHE.get(currentUnitMap);

    if (durationRegex === undefined) {
        const regexKeys = Object.keys(currentUnitMap)
            .toSorted((a, b) => b.length - a.length)
            .map((k) => k.replaceAll(ESCAPE_REGEX, String.raw`\$&`)) // escape meta chars
            .join("|");

        // `duration()` renders very small or large counts in exponent notation
        // ("2.7777777777777776e-7 hours"). The exponent needs at least one digit,
        // so a bare "e" after a number stays available as a unit (eu "5e" = 5 days).
        // An unsigned exponent must be followed by whitespace: eu "5e2h" is
        // 5 days and 2 months, not 500 months. duration() always signs it.
        //
        // The dot is required between the two digit runs, so a run cannot be split in several ways, and a
        // run without a unit is skipped as a whole (last alternative) instead of being retried from each
        // of its digits. Without either, a long number takes cubic time.
        durationRegex = new RegExp(String.raw`(-?(?:\d+(?:\.\d+)?|\.\d+)(?:e(?:[+-]\d+|\d+(?=\s)))?)\s*(${regexKeys})|\d+`, "gi");

        UNIT_REGEX_CACHE.set(currentUnitMap, durationRegex);
    }

    // eslint-disable-next-line no-underscore-dangle
    if (language._hideCountIf2) {
        processedValue = processedValue.replaceAll(getDualRegex(language), (word: string, counted?: string) => `${counted === undefined ? "2 " : ""}${word}`);
    }

    const pieceDelimiterRegex = getPieceDelimiterRegex(conjunction);

    let totalMs = 0;
    let match;
    let unitsFound = false;
    let isNegative = false;
    let firstMatchIndex = -1;
    let lastMatchEndIndex = 0;

    // Reset regex lastIndex before loop
    durationRegex.lastIndex = 0;

    // Loop through matches using exec on the *fully processed* string
    // eslint-disable-next-line no-cond-assign
    while ((match = durationRegex.exec(processedValue)) !== null) {
        const numberString = match[1]; // Includes potential sign and leading/trailing spaces
        const unitString = match[2];

        if (!numberString || !unitString) {
            continue;
        }

        const trimmedNumberString = numberString.trim();
        const hasMinusSign = trimmedNumberString.startsWith("-");
        const absNumberString = trimmedNumberString.replace(SIGN_PREFIX_REGEX, ""); // Remove sign for parseFloat

        const parsedNumber = Number.parseFloat(absNumberString);
        const unitKey = currentUnitMap[unitString.toLowerCase()];

        if (unitKey === undefined) {
            // A token that matched the regex but is not a real unit (e.g. a
            // case mismatch) is left in place so the leading/trailing/inter-match
            // noise checks below reject it.
            continue;
        }

        // Only a valid, contributing match updates the bookkeeping used for the
        // noise checks. Text between the previous valid match and this one must
        // be a piece delimiter (whitespace, optionally with the "," that
        // `duration()` emits, plus `options.conjunction` when one was given);
        // anything else (an unconverted decimal value such as "2,5" in another
        // locale, or garbage between units) invalidates the whole input.
        //
        // A leading minus negates the whole duration ("-1h 30m" is -90 minutes),
        // so a sign on any later piece is ambiguous and rejected.
        if (!unitsFound) {
            firstMatchIndex = match.index;
            isNegative = hasMinusSign;
        } else if (hasMinusSign || !pieceDelimiterRegex.test(processedValue.slice(lastMatchEndIndex, match.index))) {
            return undefined;
        }

        unitsFound = true;
        lastMatchEndIndex = durationRegex.lastIndex;

        const unitValue = unitMeasures[unitKey];

        if (Number.isNaN(parsedNumber)) {
            // If any part is invalid, the whole string is invalid
            return undefined;
        }

        totalMs += parsedNumber * unitValue;
    }

    // Check for leading/trailing noise
    const leadingText = processedValue.slice(0, firstMatchIndex).trim();
    const trailingText = processedValue.slice(lastMatchEndIndex).trim();

    // If units were found BUT there was non-whitespace text before the first match or after the last match, it's invalid.
    if (unitsFound && (leadingText.length > 0 || trailingText.length > 0)) {
        return undefined;
    }

    if (!unitsFound) {
        return undefined;
    }

    // Skip negating a zero total so "-0ms" stays 0 rather than -0.
    return isNegative && totalMs !== 0 ? -totalMs : totalMs;
};

export default parseDuration;
