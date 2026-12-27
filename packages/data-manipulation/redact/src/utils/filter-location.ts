import { AWS_ID_PATTERN, CREDIT_CARD_PATTERN, EMAIL_PATTERN, JWT_PATTERN, SLACK_TOKEN_PATTERN } from "../rules";
import type { LocatedMatch } from "../string-anonymizer";
import { maskMatches } from "../string-anonymizer";
import type { InternalAnonymize } from "../types";

/** Finds the secrets of one kind in a line that holds a code location. */
type Finder = (line: string) => { start: number; text: string }[];

/** Whether `text`, which starts at `start` of `line`, is a secret. */
type Check = (text: string, start: number, line: string) => boolean;

const createFinder
    = (regex: RegExp, isSecret: Check = () => true): Finder =>
        (line) =>
            [...line.matchAll(regex)]
            // An expression with a group finds overlapping candidates: it matches in front of them.
                .map((match) => {
                    return { start: match.index, text: match[1] ?? match[0] };
                })
                .filter(({ start, text }) => isSecret(text, start, line));

// How the name of a file ends, as in `icons@2x.min.js`. None is a top-level domain.
const FILE_SUFFIXES = new Set(
    (
        "astro bundle chunk cjs css cts d ejs gts hbs html js jsbundle json jsx less mdx min mjs module mts node png "
        + "pug scss spec stories svelte svg test ts tsx vue wasm"
    ).split(" "),
);
// What can be in front of that, as in `Button@mobile.native.tsx`. No top-level domains either, except for `.page`.
const NAME_PARTS = new Set(
    (
        "action actions async client common component config controller debug development e2e entry esm fixture helper helpers "
        + "hook hooks iife index integration ios layout lazy legacy macos main middleware mock mocks model modern native page "
        + "polyfill production route routes runtime schema server service setup shared snap stub styles type types umd unit util "
        + "utils vendor worker"
    ).split(" "),
);
const DIGIT_REGEX = /\d/;
const VERSION_REGEX = /^v?\d+\.\d+[.-]/;
/** The end of `name@1.0.0_`, behind which pnpm writes the packages that a version was installed with. */
const PEER_REGEX = /^\d+\.\d+\.\d.*_$/;
/** In a folder of pnpm, also `a@file+packages+a_` and `a@1.0.0_patch_hash=0abc_`. */
const PNPM_FOLDER_REGEX = /[/\\]\.pnpm[/\\][^/\\]*$/;
/** No name of a folder is longer. */
const MAX_FOLDER_LENGTH = 255;

/** Also with a hash, as in `page@home.svelte-DwpK2x.js` and `icons@2x.3f2a1b.js`. */
const isFileType = (suffix: string): boolean => {
    const name = suffix.split("-", 1)[0] as string;

    return DIGIT_REGEX.test(name) || FILE_SUFFIXES.has(name);
};

const isFileSuffix = (suffix: string, index: number, suffixes: string[]): boolean =>
    isFileType(suffix)
    || (index < suffixes.length - 1 && NAME_PARTS.has(suffix))
    // The source map of a file. Otherwise, `.map` is a top-level domain.
    || (suffix === "map" && index > 0 && isFileType(suffixes[index - 1] as string));

/** Paths also hold `name@1.0.0-rc.next`, `icons@2x.js`, and pnpm writes a slash as "+", in front of it `git@` or `1.0.0_@`. */
const isEmailAddress: Check = (text, start, line) => {
    const [name = "", domain = ""] = text.split("@");
    const [, ...suffixes] = domain.toLowerCase().split(".");
    const isPeer = (): boolean => PEER_REGEX.test(name) || PNPM_FOLDER_REGEX.test(line.slice(Math.max(0, start - MAX_FOLDER_LENGTH - 7), start));
    const isPackage = line[start + text.length] === "+" && (name === "git" || name.endsWith("+git") || (name.endsWith("_") && isPeer()));

    return !isPackage && !VERSION_REGEX.test(domain) && !suffixes.every((suffix, index) => isFileSuffix(suffix, index, suffixes));
};

// The first digits of the card networks and the lengths of their numbers. Dates and timestamps start with others.
const CARD_NETWORKS: [start: RegExp, lengths: number[]][] = [
    [/^4/, [13, 16, 19]], // Visa
    [/^(?:5[1-5]|2[2-7])/, [16]], // Mastercard
    [/^3[47]/, [15]], // American Express
    [/^(?:6011|64[4-9]|65)/, [16, 17, 18, 19]], // Discover
    [/^62/, [16, 17, 18, 19]], // UnionPay
    [/^35/, [16]], // JCB
    [/^3(?:0[0-5]|[68])/, [14]], // Diners Club
];

/** Whether a number is one of a card: its start, its length, and the check digit at its end (Luhn). */
const isCardNumber = (text: string): boolean => {
    const digits = text.replaceAll(/[ -]/g, "");

    if (!CARD_NETWORKS.some(([start, lengths]) => lengths.includes(digits.length) && start.test(digits))) {
        return false;
    }

    let sum = 0;

    for (let index = 0; index < digits.length; index += 1) {
        const digit = Number(digits[digits.length - 1 - index]);
        const weighted = index % 2 === 0 ? digit : digit * 2;

        sum += weighted > 9 ? weighted - 9 : weighted;
    }

    return sum % 10 === 0;
};

const DIGITS_REGEX = /\d+/g;
const GROUP_SEPARATOR_REGEX = /^[ -]\d/;
const MAX_CARD_LENGTH = 19;

/** Finds card numbers in one piece and in groups, as in `4111 1111 1111 1111`, `3782-822463-10005` or `4222 2222 2222 2`. */
const findCards: Finder = (line) => {
    const cards: { start: number; text: string }[] = [];
    const groups = [...line.matchAll(DIGITS_REGEX)];

    for (const [index, { index: start }] of groups.entries()) {
        let length = 0;

        for (let last = index; last < groups.length; last += 1) {
            const { 0: digits, index: position } = groups[last] as RegExpExecArray;

            length += digits.length;

            const text = line.slice(start, position + digits.length);

            if (length <= MAX_CARD_LENGTH && isCardNumber(text)) {
                cards.push({ start, text });
            }

            // Only the last group is shorter than four digits, and one space or hyphen is between them.
            if (length >= MAX_CARD_LENGTH || digits.length < 4 || !GROUP_SEPARATOR_REGEX.test(line.slice(position + digits.length, position + digits.length + 2))) {
                break;
            }
        }
    }

    return cards;
};

/**
 * The built-in patterns that are clear enough for a code location. The others also match paths and hashes: 32 letters
 * and digits are an API key or the name of a chunk. Without the `i` flag of the rules, `eyjafjord.config.ts` is no token.
 */
const FINDERS = new Map<string, Finder>([
    [AWS_ID_PATTERN, createFinder(new RegExp(AWS_ID_PATTERN, "g"))],
    [CREDIT_CARD_PATTERN, findCards],
    [EMAIL_PATTERN, createFinder(new RegExp(EMAIL_PATTERN.replaceAll(/\((?!\?)/g, "(?:"), "g"), isEmailAddress)],
    [JWT_PATTERN, createFinder(new RegExp(JWT_PATTERN, "g"))],
    // Here a slash is one of the path.
    [SLACK_TOKEN_PATTERN, createFinder(new RegExp(SLACK_TOKEN_PATTERN.replaceAll("%+/=", "%+="), "g"))],
]);

const patternSource = (pattern: InternalAnonymize["pattern"]): string => {
    if (pattern instanceof RegExp) {
        return pattern.source;
    }

    return pattern ?? "";
};

/**
 * Masks the secrets in a line of a stack that holds a code location, and keeps the rest of it. Only rules that cannot be
 * mistaken for code apply.
 * @param line A line that has the shape of a frame.
 * @param rules All rules, without the excluded ones.
 */
const filterLocation = (line: string, rules: InternalAnonymize[]): string => {
    const matches: LocatedMatch[] = [];

    for (const rule of rules) {
        for (const match of FINDERS.get(patternSource(rule.pattern))?.(line) ?? []) {
            matches.push({ ...match, rule });
        }
    }

    return matches.length > 0 ? maskMatches(line, matches) : line;
};

export default filterLocation;
