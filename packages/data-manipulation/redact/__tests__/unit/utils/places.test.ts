import { describe, expect, it } from "vitest";

import type { InternalAnonymize } from "../../../src/types";
import { Places } from "../../../src/utils/places";
import wildcard from "../../../src/utils/wildcard";

const toRule = (key: string): InternalAnonymize => {
    return { key, wildcard: key.includes("*") };
};

const KEYS = ["a", "b", "ab", "a.b", "b.a", ""];
const PATHS = KEYS.flatMap((first) => KEYS.flatMap((second) => KEYS.map((third) => [first, second, third])));

describe("places", () => {
    it.each(["*", "a*", "*b", "a*b", "*a.b*", "**a", "a.*.b", "*.a", "b.*", "*b.a", "a.b*a"])("matches the same paths as the wildcard key %s", (key) => {
        expect.assertions(1);

        const rule = toRule(key);
        const all = new Places([toRule("other"), rule]);
        const matches = PATHS.filter((path) => {
            let current = all.start();

            for (const part of path) {
                current = all.advance(current, part);
            }

            return current.states[0]?.isPattern;
        });

        // Nothing is in front of the first key that is not empty.
        const join = (path: string[]): string => {
            let joined = "";

            for (const part of path) {
                joined = joined ? `${joined}.${part}` : part;
            }

            return joined;
        };

        expect(matches).toStrictEqual(PATHS.filter((path) => join(path) !== "" && wildcard(join(path), key)));
    });

    it("knows the whole path of a dotted key", () => {
        expect.assertions(3);

        const rule = toRule("a.b");
        const all = new Places([rule]);
        const isAt = (path: string[]): boolean => {
            let place = all.start();

            for (const key of path) {
                place = all.advance(place, key);
            }

            return Boolean(place.states[0]?.isText);
        };

        expect(isAt(["a", "b"])).toBe(true);
        expect(isAt(["x", "b"])).toBe(false);
        expect(isAt(["a.b"])).toBe(true);
    });

    it("has few states for long paths and many keys", () => {
        expect.assertions(2);

        const rules = [toRule("a"), toRule("*a.b"), toRule("*token*")];
        const all = new Places(rules);
        const found = new Set<unknown>();
        let place = all.without(all.start(), new Set([rules[0] as InternalAnonymize]));

        expect(place.ruleSet.rules).toStrictEqual(rules.slice(1));

        for (let depth = 0; depth < 3000; depth += 1) {
            place = all.advance(place, ["a", "b", `token${String(depth)}`][depth % 3] as string);

            for (const state of place.states) {
                found.add(state);
            }
        }

        expect(found.size).toBeLessThan(10);
    });

    it("finds the rules of a key in their order", () => {
        expect.assertions(3);

        const rules = ["x*", "0", "a.0", "x", "x", "0*"].map((key) => toRule(key));
        const all = new Places(rules);

        expect(all.matching(all.advance(all.start(), "x"), "x", false)).toStrictEqual([rules[0], rules[3], rules[4]]);
        expect(all.matching(all.advance(all.advance(all.start(), "a"), "0"), "0", true)).toStrictEqual([rules[1], rules[2]]);
        expect(all.matching(all.union([all.advance(all.start(), "0"), all.advance(all.start(), "y")]), "0", false)).toStrictEqual([rules[1], rules[5]]);
    });
});
