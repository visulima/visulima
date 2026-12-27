// eslint-disable-next-line import/no-extraneous-dependencies,e18e/ban-dependencies
import { deleteProperty, getProperty, setProperty } from "dot-prop";

import { URL_PASSWORD_PATTERN } from "./rules";
import type { TextPiece } from "./string-anonymizer";
import stringAnonymize, { stringAnonymizePieces } from "./string-anonymizer";
import type { Censor, InternalAnonymize, RedactOptions, Rules } from "./types";
import { isConstant, toConstant } from "./utils/constant-rule";
import copyError, { coerceMessage } from "./utils/copy-error";
import filterLocation, { getPatternSource } from "./utils/filter-location";
import filterStack from "./utils/filter-stack";
import findPlaces from "./utils/find-places";
import hasPath, { appliesDirectly } from "./utils/has-path";
import parseUrlParameters from "./utils/parse-url-parameters";
import type { Place, Places } from "./utils/places";
import { isPathRule, isSamePlace } from "./utils/places";
import wildcard from "./utils/wildcard";

/** The copy of an object, and the place at which it was filtered. */
type Visit = { copy: unknown; identifier: string | undefined; rules: InternalAnonymize[] };

type Walk = {
    /** Whether an object was found again at a place where other rules apply. Its copy lacks their masks then. */
    hasOtherPlace: boolean;
    /** The places of all objects. Only known in a second walk, which filters an object for all of them. */
    known?: ReturnType<typeof findPlaces>;

    /**
     * What is done once all copies are complete, in this order. A rule for a path can lead back to an object that is still
     * being filtered: its mask would be overwritten, or written to the input.
     */
    later: (() => void)[];
    visits: WeakMap<object, Visit>;
};

const urlProtocolRegex = /(?:http|https):\/\/?/;

/**
 * Resolve a rule's replacement against the matched value. A function replacement
 * (a {@link Censor}) is invoked with the original value and dot-path; a static
 * replacement is returned as-is.
 */
const resolveReplacement = (modifier: InternalAnonymize, value: unknown, path: string | undefined): unknown => {
    if (typeof modifier.replacement === "function") {
        return (modifier.replacement as Censor)(value, path);
    }

    return modifier.replacement;
};

// Does `modifier` target the immediate key `lowerKey` (or its dot-path `currentIdentifier`)?
const modifierMatchesKey = (modifier: InternalAnonymize, lowerKey: string, currentIdentifier: string): boolean => {
    if (modifier.wildcard) {
        return wildcard(lowerKey, modifier.key) || wildcard(currentIdentifier, modifier.key);
    }

    // `currentIdentifier` is the lowercased dot-path, so comparing it here lets a dotted rule
    // (e.g. "user.pass") match mixed-case inputs ({ User: { Pass } }) that the case-sensitive
    // `hasProperty` fast path in `recursivelyFilterAttributes` skips.
    return lowerKey === modifier.key || currentIdentifier === modifier.key;
};

const applyMatch = (copy: Record<string, unknown>, key: string, modifier: InternalAnonymize, currentIdentifier: string): void => {
    if (modifier.remove) {
        // eslint-disable-next-line no-param-reassign,@typescript-eslint/no-dynamic-delete
        delete copy[key];
    } else {
        // eslint-disable-next-line no-param-reassign
        copy[key] = resolveReplacement(modifier, copy[key], currentIdentifier);
    }
};

const toDifferent = (places: Place[]): Place[] => places.filter((place, index) => places.findIndex((other) => isSamePlace(place, other)) === index);

const advanceAll = (all: Places, places: Place[], key: string): Place[] => {
    const [first, ...others] = places as [Place, ...Place[]];

    return others.length === 0 ? [all.advance(first, key)] : toDifferent(places.map((place) => all.advance(place, key)));
};

type Kind = "index" | "key" | "stack";

const pick = (matching: InternalAnonymize[], kind: Kind): InternalAnonymize | undefined => {
    if (kind === "index") {
        return matching[0];
    }

    if (kind === "key") {
        return matching.at(-1);
    }

    const direct = matching.findLast((modifier) => !modifier.deep && !modifier.wildcard && modifier.key === "stack");

    // A censor can return the stack as it is.
    if (direct && !isConstant(direct)) {
        return matching.findLast((modifier) => isConstant(modifier)) ?? direct;
    }

    return direct ?? matching.at(-1);
};

/**
 * Decides about a value whose object has several places. It is masked if a rule applies at one of them. A censor can show
 * what is hidden at another place, so it is only applied if it is the rule at all of them. Otherwise, a constant is put in.
 * @param all All places.
 * @param parents Places of the object, without the rules that are not passed on.
 * @param key Key of the value, in lower case.
 * @param kind Whether the key is an index of an array, where the first rule that matches at a place is applied and not the last
 * one, or the stack of an error, where a rule that applies to the error directly comes first.
 * @returns The rule to apply, and the places of the value.
 */
const decide = (all: Places, parents: Place[], key: string, kind: Kind = "key"): { modifier?: InternalAnonymize; places: Place[] } => {
    const places = advanceAll(all, parents, key);
    const candidates = new Set<InternalAnonymize>();
    let isEverywhere = true;

    for (const place of places) {
        const matching = all.matching(place, key, kind === "index");
        const picked = pick(matching, kind);

        for (const modifier of place.isUnion ? matching : [picked]) {
            if (modifier) {
                candidates.add(modifier);
            }
        }

        isEverywhere &&= picked !== undefined && !place.isUnion;
    }

    const sorted = all.sort([...candidates]);
    const [first] = sorted;

    if (first === undefined || (sorted.length === 1 && isEverywhere)) {
        return { modifier: first, places };
    }

    return { modifier: sorted.findLast((modifier) => isConstant(modifier)) ?? toConstant(first), places };
};

const hasSeveral = (places: Place[] | undefined): places is Place[] => {
    const [first, ...others] = places ?? [];

    return others.length > 0 || Boolean(first?.isUnion);
};

const filterAtPlaces = (
    copy: Record<string, unknown>,
    key: string,
    walk: Walk,
    all: Places,
    places: Place[],
    options: RedactOptions | undefined,
    identifier: string,
): void => {
    const { modifier, places: childPlaces } = decide(all, places, key.toLowerCase());

    if (modifier) {
        applyMatch(copy, key, modifier, identifier);
    } else {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define,no-param-reassign
        copy[key] = recursiveFilter(copy[key], walk, all.rulesAt(childPlaces).rules, options, identifier, childPlaces);
    }
};

// The error that a path with this last part leads to.
const findError = (copy: Record<string, unknown>, path: string, last: string): Error | undefined => {
    const error: unknown = path.endsWith(last) ? getProperty(copy, path.slice(0, -last.length)) : undefined;

    return error instanceof Error ? error : undefined;
};

// Apply direct (top-level or dotted) path rules after the per-key/recursion pass so a more
// specific dotted rule (e.g. "user.password") still wins over a broad rule applied while
// recursing — preserving the original "more specific dotted rule wins" behaviour.
const applyDirectly = (
    copy: Record<string, unknown>,
    modifiers: InternalAnonymize[],
    options: RedactOptions | undefined,
    identifier: string | undefined,
    places: Place[] | undefined,
): void => {
    for (const modifier of modifiers) {
        // `filterError` decides about the stack of an error with several places, once that is filtered.
        const isDecidedLater = modifier.key === "stack" && copy instanceof Error && hasSeveral(places);

        if (isDecidedLater || !hasPath(copy, modifier.key)) {
            continue;
        }

        // For `error.message`: the error, whose stack repeats the message.
        const parent = findError(copy, modifier.key, ".message");
        // In a circle, the stack is not filtered yet, and a censor must not get the raw one.
        const stackParent = findError(copy, modifier.key, ".stack");

        if (stackParent) {
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            rebuildStack(stackParent, false, options);
        }

        if (modifier.remove) {
            deleteProperty(copy, modifier.key);
        } else {
            // The censor receives the WALKED dot-path, not the bare rule key: a rule keyed
            // "card" that resolves on the `user` node must report "user.card". `identifier`
            // is the (already lowercased) path of this node and `modifier.key` is the
            // lowercased key/dotted sub-path it resolved at, so joining them yields the same
            // path shape the per-key and wildcard branches pass via `currentIdentifier`.
            const modifierIdentifier = identifier ? `${identifier}.${modifier.key}` : modifier.key;

            setProperty(copy, modifier.key, resolveReplacement(modifier, getProperty(copy, modifier.key), modifierIdentifier));
        }

        if (parent) {
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            rebuildStack(parent, true, options);
        }
    }
};

const recursivelyFilterAttributes = (
    copy: Record<string, unknown>,
    walk: Walk,
    rules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
    places?: Place[],
    // eslint-disable-next-line sonarjs/cognitive-complexity
): void => {
    // Single traversal: every node and every nested string is visited exactly once and is
    // evaluated against ALL surviving rules in one pass, instead of the previous
    // O(rules x nodes) re-walk (which recursed the whole subtree once per rule and so re-ran
    // the expensive string-anonymizer up to one time per rule on every leaf string).
    //
    // Per the original semantics, a plain (non-wildcard, non-deep) key rule whose key resolves
    // on THIS node via `hasProperty` is applied here and does NOT descend any further — it must
    // not also redact same-named keys nested deeper. Such "consumed" rules are excluded from the
    // rule set forwarded into child recursion. Wildcard and `deep` rules always propagate down.
    const childRules: InternalAnonymize[] = [];
    const directPathModifiers: InternalAnonymize[] = [];

    for (const modifier of rules) {
        if (appliesDirectly(modifier, copy)) {
            // Resolves on this node (a top-level key or a dotted path) — apply here, do not recurse.
            directPathModifiers.push(modifier);
        } else {
            childRules.push(modifier);
        }
    }

    const keys = Object.keys(copy);
    const directRules = places && new Set(directPathModifiers);
    const passingPlaces = directRules && places.map((place) => walk.known?.all.without(place, directRules) as Place);

    for (const key of keys) {
        if (!Object.hasOwn(copy, key)) {
            continue;
        }

        const lowerKey = key.toLowerCase();
        const currentIdentifier = identifier ? `${identifier}.${lowerKey}` : lowerKey;

        if (passingPlaces && walk.known) {
            filterAtPlaces(copy, key, walk, walk.known.all, passingPlaces, options, currentIdentifier);

            continue;
        }

        // Last matching child rule (in array order) wins for this immediate key.
        let matched: InternalAnonymize | undefined;

        for (const modifier of childRules) {
            if (modifierMatchesKey(modifier, lowerKey, currentIdentifier)) {
                matched = modifier;
            }
        }

        if (matched) {
            applyMatch(copy, key, matched, currentIdentifier);
        } else {
            // Recurse ONCE with the forwarded rule set, so each nested string hits the
            // string-anonymizer a single time evaluating all deep/pattern rules together.
            // eslint-disable-next-line @typescript-eslint/no-use-before-define,no-param-reassign
            copy[key] = recursiveFilter(copy[key], walk, childRules, options, currentIdentifier);
        }
    }

    if (directPathModifiers.length > 0) {
        walk.later.push(() => {
            applyDirectly(copy, directPathModifiers, options, identifier, places);
        });
    }
};

// Find the rule whose key matches a url segment name — honouring exact AND wildcard rules so a
// `*token*` rule that works on object keys also matches `?access_token=...` query strings.
const findUrlModifier = (rules: InternalAnonymize[], name: string): InternalAnonymize | undefined => {
    const lowerName = name.toLowerCase();

    return rules.find((modifier) => modifier.key === lowerName || (Boolean(modifier.wildcard) && wildcard(lowerName, modifier.key)));
};

const URL_VALUE_END_REGEX = /[#;/?:@&=\s]/;
const EMPTY_URL_PARAMETER_REGEX = /[#;/?:@&][^#;/?:@&=\s]+=/g;

const filterUrlText = (text: string, modifier: InternalAnonymize | undefined, rules: InternalAnonymize[], options?: RedactOptions): string => {
    if (modifier) {
        return String(resolveReplacement(modifier, text, undefined));
    }

    return stringAnonymize(text, rules, options);
};

/**
 * Cuts the text behind the name of a parameter at every delimiter that can end the value, and behind each
 * parameter without a value in it. A wildcard rule masks a whole piece, as in `?next=/reset-token/x`.
 */
const cutUrlText = (text: string, rules: InternalAnonymize[]): TextPiece[] => {
    const pieces: TextPiece[] = [];
    let start = text.search(URL_VALUE_END_REGEX);

    if (start === -1) {
        return pieces;
    }

    const add = (end: number): void => {
        const piece = text.slice(start, end);
        const modifier = findUrlModifier(rules, piece);

        pieces.push({ replacement: modifier && ((value) => String(resolveReplacement(modifier, value, undefined))), start, text: piece });
    };

    EMPTY_URL_PARAMETER_REGEX.lastIndex = start;

    for (let match = EMPTY_URL_PARAMETER_REGEX.exec(text); match !== null; match = EMPTY_URL_PARAMETER_REGEX.exec(text)) {
        add(match.index + 1);
        start = match.index + match[0].length;
    }

    add(text.length);

    return pieces;
};

/**
 * Filters the value of a URL parameter and the text behind it.
 * @param value Value of the parameter.
 * @param next Text behind it.
 * @param delimiter The end of `next` that starts another parameter, or an empty string. It is kept even when a
 * match covers it.
 * @param keyModifier Rule for the name of the parameter.
 * @param rules All rules.
 * @param options Options of `redact`.
 */
const filterUrlValue = (
    value: string,
    next: string,
    delimiter: string,
    keyModifier: InternalAnonymize | undefined,
    rules: InternalAnonymize[],
    options?: RedactOptions,
): string => {
    const maskedValue = keyModifier ? filterUrlText(value, keyModifier, rules, options) : "";

    if (keyModifier && next === delimiter) {
        return maskedValue + next;
    }

    // The name may be harmless and the value not (`?jwt=...&card=...`), so the pattern rules still apply.
    // A match can go on in the text behind the value, as in `?card=4111 1111 1111 1111`.
    const text = value + next;
    const rest = stringAnonymizePieces(text, cutUrlText(text, rules), keyModifier ? value.length : 0, rules, options);

    return maskedValue + rest + (rest.endsWith(delimiter) ? "" : delimiter);
};

/** A URL parameter and the text behind it, up to the start of the next one. The first part of a text has no parameter. */
type UrlPart = { key: string | undefined; next: string; start: number; value: string };

const cutUrl = (input: string): UrlPart[] => {
    const parts: UrlPart[] = [];
    let start = 0;

    for (const { key, value } of parseUrlParameters(input)) {
        const last = parts.at(-1);

        if (key !== undefined) {
            start += key.length + 1;
            parts.push({ key, next: "", start, value });
        } else if (last) {
            last.next = value;
        } else {
            parts.push({ key, next: value, start, value: "" });
        }

        start += value.length;
    }

    return parts;
};

const endOfPart = ({ next, start, value }: UrlPart): number => start + value.length + next.length;

const URL_PASSWORD_REGEX = new RegExp(URL_PASSWORD_PATTERN, "giu");

/**
 * Finds the passwords in URLs, from the slash in front of the user name to the `@`. An `=` in one starts a
 * parameter, and in the parts of the text nothing looks like a password any more.
 */
const findUrlPasswords = (input: string, rules: InternalAnonymize[]): { end: number; start: number }[] => {
    if (!rules.some(({ pattern }) => getPatternSource(pattern) === URL_PASSWORD_PATTERN)) {
        return [];
    }

    return [...input.matchAll(URL_PASSWORD_REGEX)].map(({ 0: password, index }) => {
        return { end: index + password.length, start: input.lastIndexOf("/", index) };
    });
};

/** Filters parts that a password goes across. They are searched as one text, and each on its own as well. */
const filterJoinedUrlParts = (input: string, parts: UrlPart[], delimiter: string, rules: InternalAnonymize[], options?: RedactOptions): string => {
    const { start: from } = parts[0] as UrlPart;
    const pieces: TextPiece[] = [];

    const add = (start: number, text: string, name: string): void => {
        const modifier = findUrlModifier(rules, name);

        pieces.push({ replacement: modifier && ((value) => String(resolveReplacement(modifier, value, undefined))), start: start - from, text });
    };

    for (const { key, next, start, value } of parts) {
        const text = value + next;

        if (key === undefined) {
            add(start, text, text);
        } else {
            add(start, value, key);
            pieces.push({ start: start - from, text });

            for (const piece of cutUrlText(text, rules)) {
                pieces.push({ ...piece, start: piece.start + start - from });
            }
        }
    }

    const output = stringAnonymizePieces(input.slice(from, endOfPart(parts.at(-1) as UrlPart)), pieces, 0, rules, options);

    return output + (output.endsWith(delimiter) ? "" : delimiter);
};

const filterUrl = (input: string, rules: InternalAnonymize[], options?: RedactOptions): string => {
    const parts = cutUrl(input);
    const passwords = findUrlPasswords(input, rules);
    let output = "";
    let nextPassword = 0;

    for (let index = 0; index < parts.length; index += 1) {
        const first = index;
        const { key, next, value } = parts[first] as UrlPart;

        let password = passwords[nextPassword];

        while (password && password.start < endOfPart(parts[index] as UrlPart)) {
            while (endOfPart(parts[index] as UrlPart) <= password.end) {
                index += 1;
            }

            nextPassword += 1;
            password = passwords[nextPassword];
        }

        const delimiter = index + 1 < parts.length ? (parts[index] as UrlPart).next.slice(-1) : "";

        if (key !== undefined) {
            output += `${key}=`;
        }

        if (index > first) {
            output += filterJoinedUrlParts(input, parts.slice(first, index + 1), delimiter, rules, options);
        } else if (key === undefined) {
            // Non-parameter segments are the prose/text surrounding the query string. Run them
            // through the string anonymizer so pattern/NLP rules (credit cards, SSNs, tokens, ...)
            // still redact secrets that merely happen to sit next to a URL, instead of the whole
            // string being routed away from `stringAnonymize` by the presence of "http://".
            output += filterUrlText(next, findUrlModifier(rules, next), rules, options);
        } else {
            output += filterUrlValue(value, next, delimiter, findUrlModifier(rules, key), rules, options);
        }
    }

    return output;
};

// A string outside JSON: a URL goes through the parameter-aware path, anything else through the
// pattern rules.
const filterText = (input: string, rules: InternalAnonymize[], options?: RedactOptions): string => {
    if (urlProtocolRegex.test(input)) {
        return filterUrl(input, rules, options);
    }

    // `options` is forwarded whole rather than field-by-field, so a new option never has to be
    // remembered at two call sites. `rules` here is already `prepareModifiers`-filtered, so
    // stringAnonymize re-applying `options.exclude` to it is a no-op.
    return stringAnonymize(input, rules, options);
};

// What each copied error had before filtering, the rules of the place it was found at first, and the stack
// last built from it.
const errorSources = new WeakMap<
    Error,
    { builtMessage?: string; builtStack: string; hasMessageRule: boolean; message: string; rules: InternalAnonymize[]; stack: string }
>();

// The stack repeats the message, so it is built from the original again whenever a rule changed the message.
// A stack that is not the last built one was masked or removed by a rule of its own, and stays that way.
const rebuildStack = (copy: Error, hasMessageRule: boolean, options?: RedactOptions): void => {
    const source = errorSources.get(copy);

    if (!source || source.builtStack !== copy.stack) {
        return;
    }

    const message = coerceMessage(copy.message);

    if (source.builtMessage === message && (source.hasMessageRule || !hasMessageRule)) {
        return;
    }

    source.builtMessage = message;
    source.hasMessageRule ||= hasMessageRule;
    source.builtStack = filterStack(
        source.stack,
        source.message,
        message,
        (text) => filterText(text, source.rules, options),
        (line) => filterLocation(line, options?.exclude ? source.rules.filter((rule) => !options.exclude?.includes(rule.key)) : source.rules),
        source.hasMessageRule,
    );
    // eslint-disable-next-line no-param-reassign
    copy.stack = source.builtStack;
};

// Can the object get other masks here than at the place where it was filtered? Either by a rule that did not apply there, or
// because one that did is a censor, which can show what another rule masks here.
const isOtherPlace = (visit: Visit, rules: InternalAnonymize[], identifier: string | undefined): boolean =>
    rules.some((rule) => !visit.rules.includes(rule) || (isPathRule(rule) && identifier !== visit.identifier))
    || visit.rules.some((rule) => !isConstant(rule) && !rules.includes(rule));

const finish = (later: Walk["later"]): void => {
    for (const task of later) {
        task();
    }
};

const filterError = (
    input: Error,
    walk: Walk,
    rules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
    places?: Place[],
): Error => {
    const { copy, message: rawMessage } = copyError((walk.known?.contents.get(input) as Error | undefined) ?? input);
    const rawStack: unknown = copy.stack;

    walk.visits.set(input, { copy, identifier, rules });

    const messagePath = identifier ? `${identifier}.message` : "message";
    const stackPath = identifier ? `${identifier}.stack` : "stack";
    const stackPlaces = places && walk.known && advanceAll(walk.known.all, places, "stack");

    if (typeof rawStack === "string") {
        errorSources.set(copy, { builtStack: rawStack, hasMessageRule: false, message: rawMessage, rules: places && walk.known ? walk.known.all.rulesAt(places).textRules : rules, stack: rawStack });
    } else {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        copy.stack = recursiveFilter(rawStack, walk, rules, options, stackPath, stackPlaces) as undefined;
    }

    const unruledStack = copy.stack;

    recursivelyFilterAttributes(copy as unknown as Record<string, unknown>, walk, rules, options, identifier, places);

    walk.later.push(() => {
        Object.defineProperty(copy, "message", { configurable: true, enumerable: false, value: copy.message, writable: true });

        // The walk applies a plain rule for `stack`. A wildcard or deep rule only reaches enumerable properties there.
        const isUntouched = copy.stack === (errorSources.get(copy)?.builtStack ?? unruledStack);
        let stackRule: InternalAnonymize | undefined;

        if (copy.stack === undefined) {
            stackRule = undefined;
        } else if (walk.known && hasSeveral(places)) {
            const { modifier } = decide(walk.known.all, places, "stack", "stack");

            // A censor of another rule can have changed the stack already, in a circle.
            stackRule = modifier && !isUntouched && !isConstant(modifier) ? toConstant(modifier) : modifier;
        } else if (isUntouched) {
            stackRule
                = places && walk.known
                    ? decide(walk.known.all, places, "stack").modifier
                    : rules.findLast((modifier) => modifierMatchesKey(modifier, "stack", stackPath));
        }

        rebuildStack(
            copy,
            places && walk.known
                ? decide(walk.known.all, places, "message").modifier !== undefined
                : rules.some((modifier) => modifierMatchesKey(modifier, "message", messagePath)),
            options,
        );

        if (stackRule) {
            applyMatch(copy as unknown as Record<string, unknown>, "stack", stackRule, stackPath);
        }
    });

    return copy;
};

const filterMap = (
    input: Map<unknown, unknown>,
    walk: Walk,
    rules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
    places?: Place[],
    // eslint-disable-next-line sonarjs/cognitive-complexity
): Map<unknown, unknown> => {
    const copy = new Map();

    walk.visits.set(input, { copy, identifier, rules });

    const iterator = input.entries();

    let result = iterator.next();

    while (!result.done) {
        const [key, value] = result.value;

        if (typeof key === "string" || (typeof key === "object" && key !== null && key.constructor === String)) {
            const lowerCaseKey = key.toLowerCase();
            const currentIdentifier = identifier ? `${identifier}.${lowerCaseKey}` : lowerCaseKey;

            if (places && walk.known) {
                const { all } = walk.known;
                const { modifier, places: childPlaces } = decide(all, places, lowerCaseKey);

                if (modifier === undefined) {
                    // eslint-disable-next-line @typescript-eslint/no-use-before-define
                    copy.set(key, recursiveFilter(value, walk, all.rulesAt(childPlaces).rules, options, currentIdentifier, childPlaces));
                } else if (!modifier.remove) {
                    copy.set(key, resolveReplacement(modifier, value, currentIdentifier));
                }

                result = iterator.next();

                continue;
            }

            // Last matching rule (in array order) wins, mirroring the object branch, so
            // appending a more specific rule overrides an earlier one for Map entries too.
            let matchedModifier: InternalAnonymize | undefined;

            for (const modifier of rules) {
                if (modifierMatchesKey(modifier, lowerCaseKey, currentIdentifier)) {
                    matchedModifier = modifier;
                }
            }

            if (matchedModifier) {
                if (!matchedModifier.remove) {
                    copy.set(key, resolveReplacement(matchedModifier, value, currentIdentifier));
                }
            } else {
                // eslint-disable-next-line @typescript-eslint/no-use-before-define
                copy.set(key, recursiveFilter(value, walk, rules, options, currentIdentifier));
            }
        } else {
            const withoutPath = places && toDifferent(places.map((place) => walk.known?.all.reset(place) as Place));

            copy.set(
                // eslint-disable-next-line @typescript-eslint/no-use-before-define
                recursiveFilter(key, walk, rules, options, undefined, withoutPath),
                // eslint-disable-next-line @typescript-eslint/no-use-before-define
                recursiveFilter(value, walk, rules, options, undefined, withoutPath),
            );
        }

        result = iterator.next();
    }

    return copy;
};

const recursiveFilter = (
    input: unknown,
    walk: Walk,
    givenRules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
    givenPlaces?: Place[],
    // eslint-disable-next-line sonarjs/cognitive-complexity
): unknown => {
    if (input === undefined || input === null) {
        return input;
    }

    // A boxed `String` object is coerced to its primitive here and re-run, so it is
    // anonymized as a string (regex/JSON/URL) rather than shallow-copied into an
    // index-keyed character object by the generic object branch below.
    if (typeof input === "object" && input.constructor === String) {
        return recursiveFilter(String(input), walk, givenRules, options, identifier, givenPlaces);
    }

    // Circular-reference tracking via a WeakMap keyed on the original object — this never
    // mutates caller inputs (so frozen/sealed objects are safe and nothing leaks on throw).
    const visit = typeof input === "object" ? walk.visits.get(input) : undefined;

    if (visit) {
        // eslint-disable-next-line no-param-reassign
        walk.hasOtherPlace ||= !walk.known && isOtherPlace(visit, givenRules, identifier);

        return visit.copy;
    }

    const allPlaces = typeof input === "object" ? walk.known?.placesOf.get(input) : undefined;
    const places = allPlaces ?? givenPlaces;
    const rules = allPlaces && walk.known ? walk.known.all.rulesAt(allPlaces).rules : givenRules;

    if (typeof input === "object" && !Array.isArray(input)) {
        if (input instanceof Error) {
            return filterError(input, walk, rules, options, identifier, places);
        }

        if (input instanceof Map) {
            return filterMap(input, walk, rules, options, identifier, places);
        }

        if (input instanceof Set) {
            const copy = new Set();

            walk.visits.set(input, { copy, identifier, rules });

            const iterator = input.values();

            let result = iterator.next();

            while (!result.done) {
                copy.add(recursiveFilter(result.value, walk, rules, options, identifier, places));

                result = iterator.next();
            }

            return copy;
        }

        const copy = { ...walk.known?.contents.get(input) ?? input };

        walk.visits.set(input, { copy, identifier, rules });
        recursivelyFilterAttributes(copy, walk, rules, options, identifier, places);

        return copy;
    }

    if (typeof input === "string") {
        // Boxed `String` objects were already coerced to a primitive above, so this branch
        // only ever sees a real string.
        const stringInput = input;

        let parsed: unknown;

        try {
            parsed = JSON.parse(stringInput);
        } catch {
            // not JSON — fall through to URL/stringAnonymize
        }

        if (typeof parsed === "object" && parsed !== null) {
            // An error while filtering must not hand back the raw string. A logger must not crash on such a
            // payload either, for example when it is nested too deeply or a censor cannot handle a value.
            try {
                const later: Walk["later"] = [];
                const filtered = recursiveFilter(parsed, { ...walk, later }, rules, options, identifier, places);

                finish(later);

                return JSON.stringify(filtered);
            } catch {
                return "<REDACTED>";
            }
        }
        // non-object JSON scalars (number/boolean/null/string) fall through to URL/stringAnonymize below

        return filterText(stringInput, places && walk.known ? walk.known.all.rulesAt(places).textRules : rules, options);
    }

    if (Array.isArray(input)) {
        const copy: unknown[] = [];

        walk.visits.set(input, { copy, identifier, rules });

        for (const [index, item] of input.entries()) {
            const indexString = index.toString().toLowerCase();
            const currentIdentifier = identifier ? `${identifier}.${indexString}`.toLowerCase() : indexString;

            if (places && walk.known) {
                const { all } = walk.known;
                const { modifier, places: childPlaces } = decide(all, places, indexString, "index");

                copy.push(
                    modifier
                        ? resolveReplacement(modifier, item, currentIdentifier)
                        : recursiveFilter(item, walk, all.rulesAt(childPlaces).rules, options, currentIdentifier, childPlaces),
                );

                continue;
            }

            const foundModifier = rules.find((modifier) => modifier.key === indexString || modifier.key === currentIdentifier);

            if (foundModifier) {
                copy.push(resolveReplacement(foundModifier, item, currentIdentifier));
            } else {
                copy.push(recursiveFilter(item, walk, rules, options, currentIdentifier));
            }
        }

        return copy;
    }

    return input;
};

/**
 * Pre-compile a rule set into the internal modifier representation: keys are lowercased,
 * default `&lt;KEY&gt;` replacements are filled in, wildcards are detected, and string
 * `pattern`s are compiled to `RegExp` once. Done a single time per {@link createRedactor}
 * (or per {@link redact} call) instead of on every traversal.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity
const prepareModifiers = (rules: Rules, options?: RedactOptions): InternalAnonymize[] => {
    const preparedModifiers: InternalAnonymize[] = [];

    for (const modifier of rules) {
        if (
            options?.exclude
            && ((typeof modifier === "string" && options.exclude.includes(modifier))
                || (typeof modifier === "number" && options.exclude.includes(modifier))
                || (typeof modifier === "object" && options.exclude.includes(modifier.key)))
        ) {
            continue;
        }

        if (typeof modifier === "string") {
            const hasWildcard = modifier.includes("*");

            preparedModifiers.push({
                deep: false,
                key: modifier.toLowerCase(),
                replacement: `<${modifier.toUpperCase()}>`,
                userReplacement: false,
                wildcard: hasWildcard,
            });
        } else if (typeof modifier === "number") {
            preparedModifiers.push({ deep: false, key: modifier.toString(), replacement: "<REDACTED>" });
        } else {
            const lowerKey = modifier.key.toLowerCase();

            const prepared: InternalAnonymize = {
                ...modifier,
                key: lowerKey,
                // A function replacement (censor) is kept as-is; only fill the default for nullish.
                replacement: modifier.replacement ?? `<${lowerKey.toUpperCase()}>`,
                // Track whether the user supplied an explicit replacement so the string-anonymizer
                // can keep its numbered "TAG"/"TAG1" masks for default (auto-filled) rules.
                userReplacement: modifier.replacement !== undefined,
                wildcard: lowerKey.includes("*") ? true : (modifier as InternalAnonymize).wildcard,
            };

            if (prepared.pattern !== undefined) {
                // Always compile to a FRESH global/case-insensitive/unicode regex.
                // The string-anonymizer drives the pattern with a `while (rx.exec())`
                // loop that requires the global flag — a non-global regex re-matches
                // index 0 forever and hangs the process (OOM). Building a new RegExp
                // (instead of reusing a user-supplied one) also avoids mutating the
                // caller's regex `lastIndex`, and restores the long-standing
                // case-insensitive matching that string patterns already get.
                const patternSource = prepared.pattern instanceof RegExp ? prepared.pattern.source : prepared.pattern;

                prepared.compiledPattern = new RegExp(patternSource, "giu");
            }

            preparedModifiers.push(prepared);
        }
    }

    return preparedModifiers;
};

const runRedact = <V>(input: V, preparedModifiers: InternalAnonymize[], options?: RedactOptions): V => {
    // eslint-disable-next-line sonarjs/different-types-comparison -- input can be any value at runtime
    if (input === undefined || input === null || typeof input === "number" || typeof input === "boolean") {
        return input;
    }

    // The visits map each original object to its copy. A WeakMap never mutates the input and
    // is garbage-collected automatically, so no cleanup pass is required and nothing leaks if
    // a rule throws mid-walk.
    const walk: Walk = { hasOtherPlace: false, later: [], visits: new WeakMap() };
    const output = recursiveFilter(input, walk, preparedModifiers, options) as V;

    if (!walk.hasOtherPlace) {
        finish(walk.later);

        return output;
    }

    // An object has one copy, so what is masked at one of its places is masked at all of them.
    const known = findPlaces(input, preparedModifiers);
    const secondWalk: Walk = { hasOtherPlace: false, known, later: [], visits: new WeakMap() };
    const secondOutput = recursiveFilter(input, secondWalk, preparedModifiers, options, undefined, [known.all.start()]) as V;

    finish(secondWalk.later);

    return secondOutput;
};

/**
 * Deep-copies the input and masks sensitive values according to `rules`. Objects, arrays,
 * `Error`s, `Map`s, `Set`s, JSON strings and URL query strings are all traversed. The input
 * is never mutated, and circular references are handled.
 * @example
 * ```ts
 * import { redact, standardRules } from "@visulima/redact";
 *
 * redact({ password: "hunter2", user: "alice" }, ["password"]);
 * // => { password: "<PASSWORD>", user: "alice" }
 *
 * // partial masking with a censor function:
 * redact({ card: "4111111111111111" }, [
 *     { key: "card", replacement: (value) => `****${String(value).slice(-4)}` },
 * ]);
 * // => { card: "****1111" }
 *
 * // remove a key entirely:
 * redact({ secret: "x", keep: 1 }, [{ key: "secret", remove: true }]);
 * // => { keep: 1 }
 * ```
 * @template V The type of the input value; the return type mirrors it.
 * @param input The value to redact. Returned unchanged for `null`/`undefined`/`number`/`boolean`.
 * @param rules An array of rules: key names (`string`), array indices (`number`), wildcard
 * patterns (`"*token*"`), or `Anonymize`/`StringAnonymize` objects with
 * `pattern`/`replacement`/`remove`.
 * @param options Optional settings — `exclude` to drop rules by key, and `logger.debug` for tracing.
 * @returns A redacted deep copy of `input`.
 */
export const redact = <V>(input: V, rules: Rules, options?: RedactOptions): V => {
    const preparedModifiers = prepareModifiers(rules, options);

    return runRedact(input, preparedModifiers, options);
};

/**
 * Compiles `rules` once and returns a reusable redactor function. Prefer this over calling
 * {@link redact} repeatedly with the same rule set (e.g. in a logger), since it avoids
 * re-lowercasing keys and re-compiling patterns on every call.
 * @example
 * ```ts
 * import { createRedactor, standardRules } from "@visulima/redact";
 *
 * const scrub = createRedactor(standardRules);
 * logger.info(scrub(payload));
 * ```
 * @param rules The rule set to compile.
 * @param options Optional settings applied at compile time (`exclude`) and per call (`logger`).
 * @returns A function `(input) => redactedCopy`.
 */
export const createRedactor = (rules: Rules, options?: RedactOptions): <V>(input: V) => V => {
    const preparedModifiers = prepareModifiers(rules, options);

    return <V>(input: V): V => runRedact(input, preparedModifiers, options);
};

export { credentialRules, dateTimeRules, piiRules, default as standardRules } from "./rules";
export { default as stringAnonymize } from "./string-anonymizer";
export type { Anonymize, Censor, NlpMatch, NlpScanner, RedactOptions, Rules, StringAnonymize } from "./types";
