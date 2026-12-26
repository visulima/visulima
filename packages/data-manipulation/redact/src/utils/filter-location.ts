import { AWS_ID_PATTERN, CREDIT_CARD_PATTERN, EMAIL_PATTERN, JWT_PATTERN, SLACK_TOKEN_PATTERN } from "../rules";
import type { LocatedMatch } from "../string-anonymizer";
import { maskMatches } from "../string-anonymizer";
import type { InternalAnonymize } from "../types";

/** Finds the secrets of one kind in a line that holds a code location. */
type Finder = (line: string) => { start: number; text: string }[];

const createFinder
    = (regex: RegExp, isSecret: (text: string, next: string | undefined) => boolean = () => true): Finder =>
        (line) =>
            [...line.matchAll(regex)]
            // An expression with a group finds overlapping candidates: it matches in front of them.
                .map((match) => {
                    return { start: match.index, text: match[1] ?? match[0] };
                })
                .filter(({ start, text }) => isSecret(text, line[start + text.length]));

// What can follow the "@" in the name of a file, as in `icons@2x.min.js`. None is a top-level domain.
const FILE_SUFFIXES = new Set(
    (
        "astro bundle chunk cjs css cts d ejs gts hbs html js jsbundle json jsx less map mdx min mjs module mts node png "
        + "pug scss spec stories svelte svg test ts tsx vue wasm"
    ).split(" "),
);
const DIGIT_REGEX = /\d/;
const VERSION_REGEX = /^v?\d+\.\d+[.-]/;

/** Also with a hash, as in `page@home.svelte-DwpK2x.js` and `icons@2x.3f2a1b.js`. */
const isFileSuffix = (suffix: string, index: number, suffixes: string[]): boolean => {
    const name = suffix.split("-", 1)[0] as string;

    // `.page` is a top-level domain, and in `shop@modal.page.tsx` part of a file name.
    return DIGIT_REGEX.test(name) || FILE_SUFFIXES.has(name) || (suffix === "page" && index < suffixes.length - 1);
};

/** Paths also hold `name@1.0.0-rc.next`, `icons@2x.js`, and pnpm writes a slash as "+", in front of it `git@` or `1.0.0_@`. */
const isEmailAddress = (text: string, next: string | undefined): boolean => {
    const [name = "", domain = ""] = text.split("@");
    const [, ...suffixes] = domain.toLowerCase().split(".");
    const isPackage = next === "+" && (name === "git" || name.endsWith("+git") || name.endsWith("_"));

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

const CARD_FINDERS = [
    /(?<!\d)\d{13,19}(?!\d)/g,
    // In the groups people write: 4-4-4-4, 4-4-4-4-3, 4-6-5 and 4-6-4.
    /(?<!\d)(?=(\d{4}([ -])\d{4}\2\d{4}\2\d{4}(?!\d)))/g,
    /(?<!\d)(?=(\d{4}([ -])\d{4}\2\d{4}\2\d{4}\2\d{3}(?!\d)))/g,
    /(?<!\d)(?=(\d{4}([ -])\d{6}\2\d{4,5}(?!\d)))/g,
].map((regex) => createFinder(regex, isCardNumber));

/**
 * The built-in patterns that are clear enough for a code location. The others also match paths and hashes: 32 letters
 * and digits are an API key or the name of a chunk. Without the `i` flag of the rules, `eyjafjord.config.ts` is no token.
 */
const FINDERS = new Map<string, Finder>([
    [AWS_ID_PATTERN, createFinder(new RegExp(AWS_ID_PATTERN, "g"))],
    [CREDIT_CARD_PATTERN, (line) => CARD_FINDERS.flatMap((find) => find(line))],
    [EMAIL_PATTERN, createFinder(new RegExp(EMAIL_PATTERN.replaceAll(/\((?!\?)/g, "(?:"), "g"), isEmailAddress)],
    [JWT_PATTERN, createFinder(new RegExp(JWT_PATTERN, "g"))],
    [SLACK_TOKEN_PATTERN, createFinder(new RegExp(SLACK_TOKEN_PATTERN, "g"))],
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
