/**
 * The limit on what aliases expand to.
 *
 * An alias shares its value, so a parsed document is never larger than its text.
 * But `stringify`, a reviver and everything else that walks the result see a
 * shared value once per place, and a few aliases of aliases multiply it.
 */

/* eslint-disable no-param-reassign */

import { toJS } from "../nodes/nodes";
import { isPlainObject } from "./collections";
import type { State } from "./state";
import { throwError } from "./state";

/** Aliases may always stand for this many characters, so that the limit never applies to a small document. */
const MIN_EXPANSION_LIMIT = 1_000_000;

/** And for this many times the input, so that a low alias limit does not refuse long keys without an alias. */
const MIN_EXPANSION_FACTOR = 100;

const checkLimit = (state: State, size: number): void => {
    if (size > Math.max(MIN_EXPANSION_LIMIT, Math.max(MIN_EXPANSION_FACTOR, state.options.maxAliasCount) * state.length)) {
        throwError(state, "alias expansion limit exceeded (possible resource-exhaustion attack)");
    }
};

const isContainer = (value: unknown): value is object => Array.isArray(value) || value instanceof Map || isPlainObject(value);

/** The values in a container, and the keys of a mapping. */
// eslint-disable-next-line func-style -- a generator
function* childrenOf(container: object): Generator {
    if (Array.isArray(container)) {
        yield* container;
    } else if (container instanceof Map) {
        for (const [key, value] of container) {
            yield key;
            yield value;
        }
    } else {
        for (const key of Object.keys(container)) {
            yield key;
            yield (container as Record<string, unknown>)[key];
        }
    }
}

/** How many characters a value has, with the known sizes of the objects in it. */
const sizeOf = (value: unknown, sizes: Map<object, number>): number => {
    if (isContainer(value)) {
        return sizes.get(value) ?? 0;
    }

    // One more for the separator behind a text, which can be empty. Other values are short, except for a long number.
    return typeof value === "string" || typeof value === "bigint" ? String(value).length + 1 : 1;
};

/** How many characters a container has, when the sizes of the containers in it are known. */
const sumSizes = (container: object, sizes: Map<object, number>): number => {
    // For its brackets.
    let size = 2;

    for (const child of childrenOf(container)) {
        size += sizeOf(child, sizes);
    }

    return size;
};

/**
 * All containers in a value, each one once and behind the ones in it. In a cycle,
 * the one that was reached first comes last.
 *
 * Uses its own stack, because aliases can nest deeper than `maxDepth`.
 */
const collectContainers = (root: unknown): Set<object> => {
    const seen = new Set<object>();
    const complete = new Set<object>();
    const stack = [root].filter((value) => isContainer(value));

    for (let container = stack.at(-1); container !== undefined; container = stack.at(-1)) {
        if (seen.has(container)) {
            complete.add(container);
            stack.pop();

            continue;
        }

        seen.add(container);

        for (const child of childrenOf(container)) {
            if (isContainer(child) && !seen.has(child)) {
                stack.push(child);
            }
        }
    }

    return complete;
};

/**
 * How many characters a value has with every shared value written out, without
 * writing it out. The way back to an object that holds the current one counts
 * nothing, as nothing can write out a cycle.
 */
const measure = (root: unknown): number => {
    const sizes = new Map<object, number>();

    for (const container of collectContainers(root)) {
        sizes.set(container, sumSizes(container, sizes));
    }

    return sizeOf(root, sizes);
};

/** Refuse a document whose aliases multiply its text. A tree is measured as `toJS` converts it. */
const checkExpansion = (state: State, contents: unknown): void => {
    if (state.aliasCount === 0) {
        return;
    }

    const size = state.expandedSize + measure(state.nodes ? toJS(contents) : contents);

    checkLimit(state, size);

    // After the check, so that a document that is refused does not count for the next ones.
    state.expandedSize = size;
};

/**
 * Count the text of a key that is made from a collection. It is written out while
 * the document is read, and it can hold the mapping that it belongs to, with all
 * keys before it, so it can double with each key.
 */
const countKeyText = (state: State, length: number): void => {
    state.keyTextSize += length;
    checkLimit(state, state.keyTextSize);
};

export { checkExpansion, countKeyText };
