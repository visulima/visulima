import type { Censor, InternalAnonymize, NlpMatch, RedactOptions, Rules, StringAnonymize } from "./types";

// Extends NlpMatch rather than restating it: a scanner's matches are spread straight into this
// array, so the compiler — not a comment — is what keeps the two shapes compatible.
interface IDocumentTerm extends NlpMatch {
    /** Optional explicit replacement (static string or {@link Censor}) from the matching rule. */
    replacement?: Censor | string;
}

/** The masks given out so far: by tag, then by text. A tag can have any name, also `constructor`. */
type MaskMaps = Map<string, Map<string, string>>;

const maskText = (maskMaps: MaskMaps, text: string, tag: string): string => {
    const lowerCaseTag = tag.toLowerCase();
    const masks = maskMaps.get(lowerCaseTag) ?? new Map<string, string>();

    maskMaps.set(lowerCaseTag, masks);

    // Reuse the mask already assigned to this value so repeated occurrences of the same
    // entity share one label and later distinct values do not collide with it.
    const existing = masks.get(text);

    if (existing !== undefined) {
        return existing;
    }

    const maskedValue = `<${tag.toUpperCase()}${masks.size > 0 ? String(masks.size) : ""}>`;

    masks.set(text, maskedValue);

    return maskedValue;
};

/**
 * The text to put in place of a match: an explicit user replacement if the rule carried one,
 * otherwise the numbered `&lt;TAG>` mask. Resolved lazily by the caller, because allocating a
 * numbered mask for a term that is then dropped would burn a number and shift every later one.
 */
const resolveMask = (maskMaps: MaskMaps, documentTerm: IDocumentTerm): string => {
    const { replacement, tag, text } = documentTerm;

    if (typeof replacement === "function") {
        return String(replacement(text, undefined));
    }

    if (typeof replacement === "string") {
        return replacement;
    }

    return maskText(maskMaps, text, tag);
};

const replaceWithMasks = (documentTerms: IDocumentTerm[], output: string, from: number): string => {
    const maskMaps: MaskMaps = new Map();

    let result = "";
    let cursor = from;

    // Terms arrive sorted by start (longest first on ties). Masking is applied AT each recorded
    // offset by slicing, rather than by `String.replace(text, mask)`: a string needle rewrites
    // the FIRST occurrence of the text, which is not necessarily the one that was matched. With
    // "Doe met John Doe", the surname match would rewrite the leading "Doe" and leave the real
    // one exposed. Slicing also means a mask containing `$&` or `` $` `` is inserted literally
    // instead of being re-expanded as a replacement pattern.
    for (const documentTerm of documentTerms) {
        const { start, text } = documentTerm;

        // Nothing to mask, and an empty needle would make the rescan below loop forever.
        if (text === "") {
            continue;
        }

        // Does the reported span actually point at the text it claims? Pattern rules always
        // produce one that does; an `nlp` scanner is caller-supplied, so this is checked before
        // the span is trusted for anything — including the overlap test below, which would
        // otherwise silently drop a match carrying a negative offset.
        if (Number.isInteger(start) && start >= 0 && output.slice(start, start + text.length) === text) {
            // A span beginning inside text already masked overlaps an earlier match (e.g. `email`
            // and `url` both matching an address). The first one wins — which is why rule order
            // decides — and the later one never gets a mask of its own, so numbering is
            // unchanged. If it sticks out past the earlier span, the masked region is extended
            // over the rest: the first mask swallows it, so no matched character stays in clear.
            if (start < cursor) {
                cursor = Math.max(cursor, start + text.length);

                continue;
            }

            result += output.slice(cursor, start) + resolveMask(maskMaps, documentTerm);
            cursor = start + text.length;

            continue;
        }

        // The span is unusable, so there is no way to know WHICH occurrence was meant. Masking
        // the first would leave a later one — possibly the intended one — in the clear, and
        // skipping would leave them all. Mask every remaining occurrence instead: over-masking
        // is the only safe direction for a redaction library.
        // An occurrence that starts in front of the cursor and ends behind it only extends the masked region.
        let at = output.indexOf(text, Math.max(0, cursor - text.length + 1));
        let mask: string | undefined;

        while (at !== -1) {
            if (at >= cursor) {
                mask ??= resolveMask(maskMaps, documentTerm);
                result += output.slice(cursor, at) + mask;
            }

            cursor = at + text.length;
            at = output.indexOf(text, cursor);
        }
    }

    return result + output.slice(cursor);
};

const createUniqueAndSortedTerms = (processedTerms: IDocumentTerm[]): IDocumentTerm[] => {
    const uniqueProcessedTerms: IDocumentTerm[] = [
        // eslint-disable-next-line unicorn/no-array-reduce
        ...processedTerms.reduce((map, term) => map.set(`${String(term.start)}:${term.tag}:${term.text}`, term), new Map<string, IDocumentTerm>()).values(),
    ];

    return uniqueProcessedTerms.toSorted((a, b) => {
        const startDiff = a.start - b.start;

        if (startDiff !== 0) {
            return startDiff;
        }

        return b.text.length - a.text.length;
    });
};

/**
 * Only an explicit, user-supplied replacement counts; default (`&lt;KEY>`-filled) rules
 * keep the numbered-mask behaviour produced by maskText. When `userReplacement`
 * was never stamped (rules passed straight to the exported `stringAnonymize`),
 * fall back to the mere presence of an explicit `replacement`.
 */
const explicitReplacement = (modifier: { replacement?: unknown; userReplacement?: boolean }): Censor | string | undefined => {
    if (modifier.userReplacement ?? modifier.replacement !== undefined) {
        return modifier.replacement as Censor | string;
    }

    return undefined;
};

const processWithRegex = (stringAnonymizeModifiers: StringAnonymize[], input: string): IDocumentTerm[] => {
    const processedTerms: IDocumentTerm[] = [];

    for (const modifier of stringAnonymizeModifiers) {
        const { key, pattern } = modifier;

        const rx = (modifier as { compiledPattern?: RegExp }).compiledPattern ?? new RegExp(pattern, "giu");

        rx.lastIndex = 0;

        let match;

        // eslint-disable-next-line no-cond-assign
        while ((match = rx.exec(input)) !== null) {
            processedTerms.push({
                replacement: explicitReplacement(modifier),
                start: match.index,
                tag: key,
                text: match[0],
            });

            // Guard against zero-width matches (e.g. a user pattern like `\d*`): without
            // advancing lastIndex, rx.exec would match the empty string forever and hang.
            if (match.index === rx.lastIndex) {
                rx.lastIndex += 1;
            }
        }
    }

    return processedTerms;
};

const processDocument = (input: string, typesToAnonymize: string[], stringAnonymizeModifiers: StringAnonymize[], options?: RedactOptions): IDocumentTerm[] =>
    // No scanner injected means no NLP pass — and no natural-language library in the bundle.
    // NLP matches are collected before the regex ones so that, where both find the same span,
    // the sort (stable, start-ascending) keeps the entity label.
    [...options?.nlp?.(input, typesToAnonymize, options.logger) ?? [], ...processWithRegex(stringAnonymizeModifiers, input)];

const splitModifiers = (modifiers: Rules, options?: RedactOptions): { patternModifiers: StringAnonymize[]; typesToAnonymize: string[] } => {
    const patternModifiers: StringAnonymize[] = [];
    const typesToAnonymize: string[] = [];

    for (const modifier of modifiers) {
        if (
            options?.exclude
            && ((typeof modifier === "string" && options.exclude.includes(modifier))
                || (typeof modifier === "number" && options.exclude.includes(modifier))
                || (typeof modifier === "object" && options.exclude.includes(modifier.key)))
        ) {
            continue;
        }

        if (typeof modifier === "object" && modifier.pattern) {
            patternModifiers.push(modifier as StringAnonymize);
        }

        // Lowercased here, once, so every scanner receives the casing its contract promises and
        // none of them has to normalise defensively.
        typesToAnonymize.push((typeof modifier === "object" ? modifier.key : String(modifier)).toLowerCase());
    }

    return { patternModifiers, typesToAnonymize };
};

/** A part of a text that is searched on its own as well, or masked as a whole when it has a `replacement`. */
type TextPiece = { replacement?: Censor; start: number; text: string };

/**
 * Masks a text that consists of pieces, such as a URL parameter and the text behind it. The text is searched as
 * a whole, for a match that crosses the end of a piece, and each piece on its own, because the text around a
 * piece can change what is found in it. All matches count, so a wider search never uncovers anything.
 * @param input Text to mask.
 * @param pieces Pieces of the text.
 * @param from Index the result starts at. The caller masks the text in front of it by itself, and the part
 * behind it that a match from there covers is left out.
 * @param modifiers Rules to apply.
 * @param options Options of `redact`.
 */
const stringAnonymizePieces = (input: string, pieces: TextPiece[], from: number, modifiers: Rules, options?: RedactOptions): string => {
    const { patternModifiers, typesToAnonymize } = splitModifiers(modifiers, options);
    const terms = processDocument(input, typesToAnonymize, patternModifiers, options);

    for (const { replacement, start, text } of pieces) {
        if (replacement) {
            terms.push({ replacement, start, tag: "", text });
        } else {
            for (const term of processDocument(text, typesToAnonymize, patternModifiers, options)) {
                terms.push({ ...term, start: term.start + start });
            }
        }
    }

    return replaceWithMasks(createUniqueAndSortedTerms(terms), input, from);
};

const stringAnonymize = (input: string, modifiers: Rules, options?: RedactOptions): string => {
    const { patternModifiers, typesToAnonymize } = splitModifiers(modifiers, options);

    return replaceWithMasks(createUniqueAndSortedTerms(processDocument(input, typesToAnonymize, patternModifiers, options)), input, 0);
};

/** A match at a known place, and the rule that masks it. */
type LocatedMatch = { rule: InternalAnonymize; start: number; text: string };

const maskMatches = (input: string, matches: LocatedMatch[]): string => {
    const terms = matches.map(({ rule, start, text }) => {
        return { replacement: explicitReplacement(rule), start, tag: rule.key, text };
    });

    return replaceWithMasks(createUniqueAndSortedTerms(terms), input, 0);
};

export type { LocatedMatch, TextPiece };

export { maskMatches, stringAnonymizePieces };

export default stringAnonymize;
