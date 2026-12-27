/**
 * Some of the rules are copied and modified from https://github.com/nitaiaharoni1/anonymize-nlp/blob/master/src/common/regexPatterns.ts
 * The MIT License (MIT)
 *
 * Copyright (c) 2023 Nitai Aharoni
 */
import type { Rules } from "./types";

/* eslint-disable no-secrets/no-secrets -- regex patterns for date/time matching intentionally have high entropy */

// The patterns that `filter-location` knows by their text.
const AWS_ID_PATTERN: string = String.raw`\bAKIA[0-9A-Z]{16}\b`;
// Read up to the first character that no token has. The secret is the last part, so a match must not end before it.
// The value of the "d" cookie (`xoxd-`) is encoded for a URL, or Base64. The minimum length is a lookahead, because
// `{10,}` overflows the stack of the engine from about 5 MB on.
const SLACK_TOKEN_PATTERN: string = String.raw`(?:xoxe\.)?(?:xox[abceprs]-|xapp-\d+-|xwfp-)(?=[0-9a-zA-Z\-]{10})[0-9a-zA-Z\-]+|xoxd-(?=[0-9a-zA-Z%+/=_\-]{10})[0-9a-zA-Z%+/=_\-]+`;
const JWT_PATTERN: string = String.raw`\beyJ(?<=(?<![0-9a-zA-Z_\-])(?:(?:(?!-eyJ)[0-9a-zA-Z_\-])*-)?eyJ)[0-9a-zA-Z_\-]*\.[0-9a-zA-Z_\-]*\.[0-9a-zA-Z_\-]*\b`;
const EMAIL_PATTERN: string = String.raw`(?:(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+|[A-Za-z0-9._%+-]{1,256})@((?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+[A-Za-z]{2,63}\b`;
const CREDIT_CARD_PATTERN: string = String.raw`\b\d(?:[ -]?\d){12,100000}\b`;

// The password in a URL or connection string, with any characters: up to the last "@" in front of the path, or, if it
// holds a slash itself, up to the first "@". That needs a user name without "@", as `ssh://git@host:org/repo#a@b` has no
// password. A port is none either, nor the drive in `file://C:/node_modules/@scope`. In JSON, a slash can be `\/`. The
// limit keeps many starts without an "@" from taking quadratic time.
const URL_PASSWORD_PATTERN: string = String.raw`:(?<=(?<!file):\\?\/\\?\/(?!\[)[^\s/?#:"\x60]*:)(?!\d+(?:\\?[/?#]|'[,;:)\]}>|\\]))(?:[^\s/?#"\x60]+|(?<!@[^\s/?#:]*:)[^\s"\x60]{1,256}?)(?=@)`;

/**
 * Credential / secret rules: API keys, AWS keys, bearer/JWT/Slack tokens, crypto wallets,
 * basic-auth strings, and the broad key-name rules (`auth`, `password`, `secret`, ...).
 *
 * These are the safest default rules — they target high-entropy or unambiguous shapes — and are
 * what most logger-scrubbing use cases need.
 */
const credentialRules: Rules = [
    { deep: true, key: "apikey", pattern: String.raw`\b[a-zA-Z0-9]{32}\b` },
    { deep: true, key: "awsid", pattern: AWS_ID_PATTERN },
    { deep: true, key: "awskey", pattern: String.raw`\b[0-9a-zA-Z/+]{40}\b` },
    // One that starts or ends with "/" or "+", where there is no word boundary.
    { deep: true, key: "awskey", pattern: String.raw`(?<![0-9a-zA-Z/+])[0-9a-zA-Z/+]{40}(?![0-9a-zA-Z/+])` },
    { deep: true, key: "basic_auth", pattern: String.raw`:\w+@\w+` },
    { deep: true, key: "basic_auth", pattern: URL_PASSWORD_PATTERN },
    { deep: true, key: "token", pattern: String.raw`Bearer\s[0-9a-zA-Z\-_.~+/]+` },
    // Some servers give out tokens with other characters, such as `12|abc`. A rule of its own, because this one can end
    // at the next "Bearer", which the rule above still finds.
    { deep: true, key: "token", pattern: String.raw`Bearer[^\S\r\n]+[^\s"'<>\\,;&(){}\[\]]+` },
    { deep: true, key: "crypto", pattern: String.raw`\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b` },
    { deep: true, key: "crypto", pattern: String.raw`\b0x[a-fA-F0-9]{40}\b` },
    // In a run of token characters only the first "eyJ" can start a match: a later one is followed by the
    // same text, so it matches only if the first one does. The lookbehind checks that, and without it a
    // string of "-eyJ" takes quadratic time.
    {
        deep: true,
        key: "token",
        pattern: JWT_PATTERN,
    },
    { deep: true, key: "token", pattern: SLACK_TOKEN_PATTERN },
    { deep: true, key: "auth" },
    { deep: true, key: "bearer" },
    { deep: true, key: "credit" },
    { deep: true, key: "CVD" },
    { deep: true, key: "CVV" },
    { deep: true, key: "encrypt" },
    { deep: true, key: "PAN" },
    { deep: true, key: "pass" },
    { deep: true, key: "password" },
    { deep: true, key: "secret" },
];

/**
 * Personally-identifiable-information rules: bank accounts, credit cards, IDs/UUIDs,
 * IPs, MACs, phone numbers, SSNs, NINs, ISBNs, zip codes, URLs/domains, emails, plus the
 * name/organization/money rules, which have no regex shape and are only found in prose when an
 * `nlp` scanner is supplied (see `RedactOptions.nlp`).
 *
 * WARNING: several of these intentionally match plain numeric data and will overmatch on
 * ordinary values. For example `bankacc` (`\b\d{10,12}\b`), `id`/`routing` (`\b\d{9}\b`) and
 * `zip_code` (`\b[0-9]{5}\b`) will redact innocent 5/9/10-12 digit numbers. Use
 * the `exclude` option (e.g. `{ exclude: ["bankacc", "zip_code"] }`) to drop the
 * groups you do not need, or compose only the subsets you want.
 */
const piiRules: Rules = [
    { deep: true, key: "bankacc", pattern: String.raw`\b\d{10,12}\b` },
    // Declared ahead of `domain`/`url` on purpose: all three match an address at the same
    // offset with the same length, and equal matches are resolved by rule order, so this must
    // come first for an address to be masked `<EMAIL>` rather than `<URL>`.
    // The host part reuses the `domain` shape, whose per-label class excludes `.` so it cannot
    // overlap the literal separator — no nested-quantifier backtracking (ReDoS).
    {
        deep: true,
        key: "email",
        // The terminal label allows the full 63-character DNS limit, not the 6 that `domain` and
        // `url` use: a long TLD (`.technology`, `.international`) would otherwise leave the whole
        // address unredacted for callers who dropped those two rules.
        // The local part is read in full from its first character. From any later one, which only counts
        // right after another match, it is limited to 256, well above the 64 an address allows, because an
        // address can follow other text without a break. Without the
        // limit a long string without an "@" takes quadratic time.
        pattern: EMAIL_PATTERN,
    },
    { deep: true, key: "id", pattern: String.raw`\b\d{3}-\d{3}-\d{3}\b` },
    // Linearized credit-card pattern: the original `(?:\d[ -]*?){13,16}` combined a counted group
    // with an unbounded lazy inner quantifier, a polynomial-backtracking shape (ReDoS) on
    // attacker-influenced input. This one has no nested quantifier. The limit is far above any real
    // text; without one the engine throws a RangeError from a few million digits. A date, another
    // number or another card in front of a card becomes part of the match, so it must not be low.
    { deep: true, key: "creditcard", pattern: CREDIT_CARD_PATTERN },
    { deep: true, key: "dl", pattern: String.raw`\b([A-Za-z]{1,2}\s{0,1})?\d{5,6}\b` },
    // A chain of labels is read in full when it starts at its beginning. From a start after a "." or
    // "-", which only counts when an earlier start failed, it is limited to the 127 labels a name
    // allows. Without the limit a long chain without a valid end takes quadratic time.
    {
        deep: true,
        key: "domain",
        pattern: String.raw`\b(?:(?<![.-])(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.)+|(?<=[.-])(?:(?!-)[A-Za-z0-9-]{1,63}(?<!-)\.){1,127})[A-Za-z]{2,6}\b`,
    },
    { deep: true, key: "id", pattern: String.raw`\b[A-Fa-f0-9]{8}-[A-Fa-f0-9]{4}-4[A-Fa-f0-9]{3}-[89ABab][A-Fa-f0-9]{3}-[A-Fa-f0-9]{12}\b` },
    { deep: true, key: "ip", pattern: String.raw`\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b` },
    { deep: true, key: "ip", pattern: String.raw`\b(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}\b` },
    { deep: true, key: "mac_address", pattern: String.raw`\b([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})\b` },
    { deep: true, key: "id", pattern: String.raw`\b\d{9}\b` },
    { deep: true, key: "phonenumber", pattern: String.raw`\+\d+\s\(\d{3}\)\s\d{3}-\d{4}` },
    { deep: true, key: "routing", pattern: String.raw`\b\d{9}\b` },
    { deep: true, key: "ssn", pattern: String.raw`\b\d{3}-\d{2}-\d{4}\b` },
    { deep: true, key: "uk_nin", pattern: String.raw`\b[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]\b` },
    // Linearized url pattern: the original pre-TLD class `[-a-zA-Z0-9@:%._+~#=]{2,256}` included
    // `.`, which overlapped the following literal `\.` and produced classic polynomial backtracking.
    // Dropping `.` from that class removes the ambiguity while still matching host labels.
    {
        deep: true,
        key: "url",
        pattern: String.raw`\b((http|https):\/\/)?[-a-zA-Z0-9@:%_\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)`,
    },
    { deep: true, key: "phonenumber", pattern: String.raw`\b\(?[2-9][0-8][0-9]\)?[-. ]?[2-9][0-9]{2}[-. ]?[0-9]{4}\b` },
    { deep: true, key: "us_social_security", pattern: String.raw`\b\d{3}-\d{2}-\d{4}\b` },
    {
        deep: true,
        key: "isbn",
        pattern: String.raw`\b(?:ISBN(?:-13)?:? )?(?=[0-9]{13}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)97[89][- ]?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9]\b`,
    },
    { deep: true, key: "zip_code", pattern: String.raw`\b[0-9]{5}(?:-[0-9]{4})?\b` },
    { deep: true, key: "firstname" },
    { deep: true, key: "lastname" },
    { deep: true, key: "organization" },
    { deep: true, key: "money" },
    { deep: true, key: "bankcc" },
    { deep: true, key: "passport" },
    { deep: true, key: "username" },
];

/**
 * Date and time rules.
 *
 * WARNING: these match plain weekday names (`monday`, ...), relative words (`today`,
 * `yesterday`, ...) and common date/time formats, so they will mangle ordinary prose and
 * numeric data. Most logging use cases should NOT enable these. Drop them via
 * the `exclude` option or simply compose `credentialRules`/`piiRules` instead.
 */
const dateTimeRules: Rules = [
    {
        deep: true,
        key: "date",
        pattern: String.raw`\b\d{1,2}\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{4}\b`,
    },
    { deep: true, key: "date", pattern: String.raw`\b(0[1-9]|[12][0-9]|3[01])[- /.](0[1-9]|1[012])[- /.](19|20)\d\d\b` },
    { deep: true, key: "date", pattern: String.raw`\b\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])\b` },
    { deep: true, key: "date", pattern: String.raw`\b(0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])[- /.](19|20)\d\d\b` },
    {
        deep: true,
        key: "date",
        pattern: String.raw`\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2},\s+\d{4}\b`,
    },
    { deep: true, key: "date", pattern: String.raw`\b(19|20)\d\d[- /.](0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])\b` },
    { deep: true, key: "date", pattern: String.raw`\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b` },
    { deep: true, key: "date", pattern: String.raw`\b(today|yesterday|tomorrow|last\s+night|last\s+week|next\s+week)\b` },
    {
        deep: true,
        key: "date",
        pattern: String.raw`\b(January|February|March|April|May|June|July|August|September|October|November|December)\s\d{1,2},\s\d{4}\b`,
    },
    { deep: true, key: "time", pattern: String.raw`\b(1[012]|[1-9]):[0-5][0-9](\s)?(am|pm)\b` },
    { deep: true, key: "time", pattern: String.raw`\b([01]?[0-9]|2[0-3]):[0-5][0-9]\b` },
    { deep: true, key: "time", pattern: String.raw`\b([01][0-9]|1[0-2]):[0-5][0-9]:[0-5][0-9](\s)?(am|pm)\b` },
    { deep: true, key: "time", pattern: String.raw`\b([01]?[0-9]|1[0-2])\s?(am|pm)\b` },
    { deep: true, key: "time", pattern: String.raw`\b([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]\b` },
    {
        deep: true,
        key: "time",
        pattern: String.raw`\b\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])T([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](\.\d{1,3})?(Z|[+-]([01][0-9]|2[0-3]):[0-5][0-9])\b`,
    },
];

/* eslint-enable no-secrets/no-secrets */

/**
 * The default rule set, aggregating {@link credentialRules}, {@link piiRules} and
 * {@link dateTimeRules}.
 *
 * Note: this set is intentionally aggressive and several rules overmatch ordinary numeric
 * and prose data (see the warnings on {@link piiRules} and {@link dateTimeRules}). For most
 * use cases prefer composing only the themed subsets you need, e.g.
 * `redact(input, [...credentialRules, ...piiRules])`, or use `exclude` to drop noisy groups.
 */
const standardModifierRules: Rules = [...credentialRules, ...piiRules, ...dateTimeRules];

export { AWS_ID_PATTERN, credentialRules, CREDIT_CARD_PATTERN, dateTimeRules, EMAIL_PATTERN, JWT_PATTERN, piiRules, SLACK_TOKEN_PATTERN, URL_PASSWORD_PATTERN };

export default standardModifierRules;
