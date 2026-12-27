// eslint-disable-next-line import/no-extraneous-dependencies,e18e/ban-dependencies
import { deleteProperty, getProperty, hasProperty, setProperty } from "dot-prop";

import type { TextPiece } from "./string-anonymizer";
import stringAnonymize, { stringAnonymizePieces } from "./string-anonymizer";
import type { Censor, InternalAnonymize, RedactOptions, Rules } from "./types";
import filterLocation from "./utils/filter-location";
import filterStack from "./utils/filter-stack";
import parseUrlParameters from "./utils/parse-url-parameters";
import wildcard from "./utils/wildcard";

type SaveCopy = (original: object, copy: unknown) => void;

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

// A key such as `user[password]`, which names a URL parameter, is not a path. It resolves nowhere.
const hasPath = (value: Record<string, unknown>, path: string): boolean => {
    try {
        return hasProperty(value, path);
    } catch {
        return false;
    }
};

const recursivelyFilterAttributes = (
    copy: Record<string, unknown>,
    examinedObjects: WeakMap<object, unknown>,
    saveCopy: SaveCopy,
    rules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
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
        if (!modifier.wildcard && !modifier.deep && hasPath(copy, modifier.key)) {
            // Resolves on this node (a top-level key or a dotted path) — apply here, do not recurse.
            directPathModifiers.push(modifier);
        } else {
            childRules.push(modifier);
        }
    }

    const keys = Object.keys(copy);

    for (const key of keys) {
        if (!Object.hasOwn(copy, key)) {
            continue;
        }

        const lowerKey = key.toLowerCase();
        const currentIdentifier = identifier ? `${identifier}.${lowerKey}` : lowerKey;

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
            copy[key] = recursiveFilter(copy[key], examinedObjects, saveCopy, childRules, options, currentIdentifier);
        }
    }

    // Apply direct (top-level or dotted) path rules after the per-key/recursion pass so a more
    // specific dotted rule (e.g. "user.password") still wins over a broad rule applied while
    // recursing — preserving the original "more specific dotted rule wins" behaviour.
    for (const modifier of directPathModifiers) {
        if (!hasPath(copy, modifier.key)) {
            continue;
        }

        // For `error.message`: the error, whose stack repeats the message.
        const parent: unknown = modifier.key.endsWith(".message") ? getProperty(copy, modifier.key.slice(0, -".message".length)) : undefined;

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

        if (parent instanceof Error) {
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            rebuildStack(parent, true, options);
        }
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

const filterUrl = (input: string, rules: InternalAnonymize[], options?: RedactOptions): string => {
    const segments = parseUrlParameters(input);
    let output = "";

    for (let index = 0; index < segments.length; index += 1) {
        const { key, value } = segments[index] as { key: string | undefined; value: string };

        if (key === undefined) {
            // Non-parameter segments are the prose/text surrounding the query string. Run them
            // through the string anonymizer so pattern/NLP rules (credit cards, SSNs, tokens, ...)
            // still redact secrets that merely happen to sit next to a URL, instead of the whole
            // string being routed away from `stringAnonymize` by the presence of "http://".
            output += filterUrlText(value, findUrlModifier(rules, value), rules, options);
        } else {
            const next = segments[index + 1]?.value ?? "";
            const delimiter = index + 2 < segments.length ? next.slice(-1) : "";

            output += `${key}=${filterUrlValue(value, next, delimiter, findUrlModifier(rules, key), rules, options)}`;
            index += 1;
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

const isPlainObjectOrArray = (value: unknown): boolean => Array.isArray(value) || (value as { constructor?: unknown } | undefined)?.constructor === Object;

// What `new Error(message)` makes of it.
const coerceMessage = (message: unknown): string => {
    if (message === undefined) {
        return "";
    }

    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- same conversion as the Error constructor
    return String(message);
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

const recursiveFilter = (
    input: unknown,
    examinedObjects: WeakMap<object, unknown>,
    saveCopy: SaveCopy,
    rules: InternalAnonymize[],
    options?: RedactOptions,
    identifier?: string,
    // eslint-disable-next-line sonarjs/cognitive-complexity
): unknown => {
    if (input === undefined || input === null) {
        return input;
    }

    // A boxed `String` object is coerced to its primitive here and re-run, so it is
    // anonymized as a string (regex/JSON/URL) rather than shallow-copied into an
    // index-keyed character object by the generic object branch below.
    if (typeof input === "object" && input.constructor === String) {
        return recursiveFilter(String(input), examinedObjects, saveCopy, rules, options, identifier);
    }

    // Circular-reference tracking via a WeakMap keyed on the original object — this never
    // mutates caller inputs (so frozen/sealed objects are safe and nothing leaks on throw).
    if (typeof input === "object" && examinedObjects.has(input)) {
        return examinedObjects.get(input);
    }

    if (typeof input === "object" && !Array.isArray(input)) {
        if (input instanceof Error) {
            const { message: inputMessage } = input as { message?: unknown };
            const rawMessage = coerceMessage(inputMessage);
            const copy = new Error(rawMessage);

            Object.defineProperties(copy, {
                // Enumerable for the walk below, so that it is filtered like any other property.
                message: {
                    configurable: true,
                    enumerable: true,
                    value: Object.prototype.propertyIsEnumerable.call(input, "message") && isPlainObjectOrArray(inputMessage) ? inputMessage : rawMessage,
                    writable: true,
                },
                name: {
                    configurable: true,
                    enumerable: false,
                    value: input.name,
                    writable: true,
                },
                stack: {
                    configurable: true,
                    enumerable: false,
                    value: input.stack,
                    writable: true,
                },
            });

            // @ts-expect-error we handle specific errors that have codes

            if (input.code !== undefined) {
                // @ts-expect-error we handle specific errors that have codes
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                copy.code = input.code;
            }

            // `message` and `stack` are on the copy already.
            const errorKeys = Object.keys(input).filter((key) => key !== "message" && key !== "stack");

            for (const key of errorKeys) {
                // @ts-expect-error we're literally iterating through attributes, these will exist
                // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
                copy[key] = input[key];
            }

            saveCopy(input, copy);

            const messagePath = identifier ? `${identifier}.message` : "message";
            const stackPath = identifier ? `${identifier}.stack` : "stack";

            if (typeof input.stack === "string") {
                errorSources.set(copy, { builtStack: input.stack, hasMessageRule: false, message: rawMessage, rules, stack: input.stack });
            } else {
                copy.stack = recursiveFilter(input.stack, examinedObjects, saveCopy, rules, options, stackPath) as undefined;
            }

            const unruledStack = copy.stack;

            recursivelyFilterAttributes(copy as unknown as Record<string, unknown>, examinedObjects, saveCopy, rules, options, identifier);

            Object.defineProperty(copy, "message", { configurable: true, enumerable: false, value: copy.message, writable: true });

            // The walk applies a plain rule for `stack`. A wildcard or deep rule only reaches enumerable properties there.
            const stackRule = copy.stack !== undefined && copy.stack === unruledStack ? rules.findLast((modifier) => modifierMatchesKey(modifier, "stack", stackPath)) : undefined;

            rebuildStack(
                copy,
                rules.some((modifier) => modifierMatchesKey(modifier, "message", messagePath)),
                options,
            );

            if (stackRule) {
                applyMatch(copy as unknown as Record<string, unknown>, "stack", stackRule, stackPath);
            }

            return copy;
        }

        if (input instanceof Map) {
            const copy = new Map();

            saveCopy(input, copy);

            const iterator = input.entries();

            let result = iterator.next();

            while (!result.done) {
                const [key, value] = result.value as [unknown, unknown];

                if (typeof key === "string" || (typeof key === "object" && key !== null && key.constructor === String)) {
                    const lowerCaseKey = key.toLowerCase();
                    const currentIdentifier = identifier ? `${identifier}.${lowerCaseKey}` : lowerCaseKey;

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
                        copy.set(key, recursiveFilter(value, examinedObjects, saveCopy, rules, options, currentIdentifier));
                    }
                } else {
                    copy.set(
                        recursiveFilter(key, examinedObjects, saveCopy, rules, options),
                        recursiveFilter(value, examinedObjects, saveCopy, rules, options),
                    );
                }

                result = iterator.next();
            }

            return copy;
        }

        if (input instanceof Set) {
            const copy = new Set();

            saveCopy(input, copy);

            const iterator = input.values();

            let result = iterator.next();

            while (!result.done) {
                copy.add(recursiveFilter(result.value, examinedObjects, saveCopy, rules, options, identifier));

                result = iterator.next();
            }

            return copy;
        }

        const copy = { ...input };

        saveCopy(input, copy);
        recursivelyFilterAttributes(copy, examinedObjects, saveCopy, rules, options, identifier);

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
                return JSON.stringify(recursiveFilter(parsed, examinedObjects, saveCopy, rules, options, identifier));
            } catch {
                return "<REDACTED>";
            }
        }
        // non-object JSON scalars (number/boolean/null/string) fall through to URL/stringAnonymize below

        return filterText(stringInput, rules, options);
    }

    if (Array.isArray(input)) {
        const copy: unknown[] = [];

        saveCopy(input, copy);

        for (const [index, item] of input.entries()) {
            const indexString = index.toString().toLowerCase();
            const currentIdentifier = identifier ? `${identifier}.${indexString}`.toLowerCase() : indexString;
            const foundModifier = rules.find((modifier) => modifier.key === indexString || modifier.key === currentIdentifier);

            if (foundModifier) {
                copy.push(resolveReplacement(foundModifier, item, currentIdentifier));
            } else {
                copy.push(recursiveFilter(item, examinedObjects, saveCopy, rules, options, currentIdentifier));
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

    // WeakMap maps each visited original object to its copy. It never mutates the input and
    // is garbage-collected automatically, so no cleanup pass is required and nothing leaks if
    // a rule throws mid-walk.
    const examinedObjects = new WeakMap<object, unknown>();

    const saveCopy: SaveCopy = (original, copy) => {
        examinedObjects.set(original, copy);
    };

    return recursiveFilter(input, examinedObjects, saveCopy, preparedModifiers, options) as V;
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
