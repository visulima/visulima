import type { InternalAnonymize } from "../types";

/** How far a path, or several ones, have got in the key of a rule. */
type KeyState = {
    /** The path is a match for the key as a pattern. */
    isPattern: boolean;
    /** The path is the key. */
    isText: boolean;
    /** Where one more character leads to. */
    next: Map<string, KeyState>;
    positions: number[];
};

/**
 * Reads paths and compares them with the key of a rule. There is one state for each set of positions, so the number of
 * states depends on the key and not on the paths.
 */
class KeyReader {
    public readonly start: KeyState;

    /** The characters of the key. All others lead to the same state. */
    private readonly alphabet: ReadonlySet<string>;

    private readonly key: string;

    private readonly states = new Map<string, KeyState>();

    /** @param rule A rule that is compared with whole paths. */
    public constructor(rule: InternalAnonymize) {
        this.key = rule.key;
        this.alphabet = new Set([".", ...Array.from({ length: rule.key.length }, (_, at) => rule.key.charAt(at))]);
        this.start = this.toState(rule.wildcard ? [0, ...this.skipWildcards(rule.key.length + 1)] : [0]);
    }

    /** The state of no path at all. */
    public get none(): KeyState {
        return this.toState([]);
    }

    public read(from: KeyState, text: string): KeyState {
        let state = from;

        // Units and not whole characters, as `wildcard` compares them.
        for (let at = 0; at < text.length && state.positions.length > 0; at += 1) {
            const unit = this.alphabet.has(text.charAt(at)) ? text.charAt(at) : "";
            let next = state.next.get(unit);

            if (next === undefined) {
                next = this.toState(state.positions.flatMap((position) => this.readUnit(position, unit)));
                state.next.set(unit, next);
            }

            state = next;
        }

        return state;
    }

    public join(states: KeyState[]): KeyState {
        return this.toState(states.flatMap(({ positions }) => positions));
    }

    // The positions of the key as a text come first, then the ones of the key as a pattern. Each has one more than there
    // are characters, for the end.
    private toState(unsorted: number[]): KeyState {
        const positions = [...new Set(unsorted)].toSorted((a, b) => a - b);
        const name = positions.join(",");
        const known = this.states.get(name);

        if (known) {
            return known;
        }

        const { length } = this.key;
        const state = { isPattern: positions.includes(2 * length + 1), isText: positions.includes(length), next: new Map<string, KeyState>(), positions };

        this.states.set(name, state);

        return state;
    }

    private readUnit(position: number, unit: string): number[] {
        const { length } = this.key;
        const isPattern = position > length;
        const expected = this.key.charAt(isPattern ? position - length - 1 : position);

        if (isPattern && expected === "*") {
            return this.skipWildcards(position);
        }

        if (expected === "" || expected !== unit) {
            return [];
        }

        return isPattern ? this.skipWildcards(position + 1) : [position + 1];
    }

    /** A wildcard can also stand for nothing. */
    private skipWildcards(position: number): number[] {
        const skipped = [position];

        for (let at = position - this.key.length - 1; this.key.charAt(at) === "*"; at += 1) {
            skipped.push(at + this.key.length + 2);
        }

        return skipped;
    }
}

export type { KeyState };

export default KeyReader;
