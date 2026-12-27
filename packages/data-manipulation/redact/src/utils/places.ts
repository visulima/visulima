import type { InternalAnonymize } from "../types";
import { isConstant, toConstant } from "./constant-rule";
import type { KeyState } from "./key-reader";
import KeyReader from "./key-reader";
import matchesWildcard from "./wildcard";

/** Rules that are active together, in their order. */
type RuleSet = {
    /** The rules of a key, to find them without a look at each rule. */
    byKey: Map<string, InternalAnonymize[]>;
    id: number;
    /** The rules that are compared with whole paths. */
    pathRules: { reader: KeyReader; rule: InternalAnonymize }[];
    /** The rules that can apply to an object directly. */
    plainRules: InternalAnonymize[];
    rules: InternalAnonymize[];
};

/**
 * What the place of a value means for the rules: which ones are active, and how far the path to it has got in the keys that
 * are compared with whole paths.
 */
type Place = {
    hasEmptyPath: boolean;
    /** Several places in one. A rule that matches may not match at all of them. */
    isUnion: boolean;
    ruleSet: RuleSet;
    /** One for each of the path rules. */
    states: KeyState[];
};

/** Whether a rule is compared with the whole path and not only with the last key. */
const isPathRule = ({ key, wildcard }: InternalAnonymize): boolean => Boolean(wildcard) || key.includes(".");

const isSamePlace = (one: Place, other: Place): boolean =>
    one === other
    || (one.ruleSet === other.ruleSet
        && one.hasEmptyPath === other.hasEmptyPath
        && one.isUnion === other.isUnion
        && one.states.every((state, index) => state === other.states[index]));

/** Creates the places of one input, see {@link Place}. */
class Places {
    private readonly indexes: ReadonlyMap<InternalAnonymize, number>;

    /** The rules of values with several places, by the rule sets of these. */
    private readonly merged = new Map<string, { rules: InternalAnonymize[]; textRules: InternalAnonymize[] }>();

    private readonly readers: ReadonlyMap<InternalAnonymize, KeyReader>;

    private readonly ruleSets = new Map<string, RuleSet>();

    public constructor(private readonly rules: InternalAnonymize[]) {
        this.indexes = new Map(rules.map((rule, index) => [rule, index]));
        this.readers = new Map(rules.filter((rule) => isPathRule(rule)).map((rule) => [rule, new KeyReader(rule)]));
    }

    /** All rules are active, and the path is empty. */
    public start(): Place {
        return this.withoutPath(this.toRuleSet(this.rules), false);
    }

    /** The same rules without a path, as for the key of a `Map` that is an object. */
    public reset({ isUnion, ruleSet }: Place): Place {
        return this.withoutPath(ruleSet, isUnion);
    }

    /** The same path, with fewer rules. */
    public without(place: Place, dropped: ReadonlySet<InternalAnonymize>): Place {
        if (dropped.size === 0) {
            return place;
        }

        const { hasEmptyPath, isUnion, ruleSet, states } = place;

        return {
            hasEmptyPath,
            isUnion,
            ruleSet: this.toRuleSet(ruleSet.rules.filter((rule) => !dropped.has(rule))),
            states: states.filter((_, index) => !dropped.has((ruleSet.pathRules[index] as { rule: InternalAnonymize }).rule)),
        };
    }

    /** The place of the value with this key (in lower case) in an object. */
    // eslint-disable-next-line class-methods-use-this
    public advance(place: Place, key: string): Place {
        const { hasEmptyPath, isUnion, ruleSet, states } = place;

        if (!hasEmptyPath && states.length === 0) {
            return place;
        }

        // Nothing is in front of the first key, also if that is empty.
        const isEmpty = hasEmptyPath && key === "";
        const isFirst = hasEmptyPath && !isEmpty;
        const next = ruleSet.pathRules.map(({ reader }, index) => {
            const state = reader.read(states[index] as KeyState, `.${key}`);

            return isFirst ? reader.join([state, reader.read(reader.start, key)]) : state;
        });

        return isEmpty === hasEmptyPath && next.every((state, index) => state === states[index]) ? place : { hasEmptyPath: isEmpty, isUnion, ruleSet, states: next };
    }

    /**
     * The rules that apply to a value, in their order.
     * @param place Place of the value.
     * @param key Its key, in lower case.
     * @param isIndex An index is only compared as a text, also with the key of a wildcard rule.
     */
    public matching(place: Place, key: string, isIndex: boolean): InternalAnonymize[] {
        const { ruleSet, states } = place;
        const exact = ruleSet.byKey.get(key) ?? [];

        if (states.length === 0) {
            return exact;
        }

        const others = ruleSet.pathRules
            .filter(({ rule }, index) => {
                const { isPattern, isText } = states[index] as KeyState;

                return isIndex || !rule.wildcard ? isText : isPattern || matchesWildcard(key, rule.key);
            })
            .map(({ rule }) => rule);

        return others.length === 0 ? exact : this.sort([...exact, ...others]);
    }

    /**
     * All rules that are active at one of the places.
     * @param places Places of a value.
     * @returns The rules, and the ones for its texts. There, a censor that is not active at all places is a constant, because it
     * can show what another rule hides.
     */
    public rulesAt(places: Place[]): { rules: InternalAnonymize[]; textRules: InternalAnonymize[] } {
        const [first, ...others] = places as [Place, ...Place[]];

        if (others.length === 0 && !first.isUnion) {
            return { rules: first.ruleSet.rules, textRules: first.ruleSet.rules };
        }

        const name = places.map(({ isUnion, ruleSet }) => `${isUnion ? "+" : ""}${String(ruleSet.id)}`).join(",");
        const known = this.merged.get(name);

        if (known) {
            return known;
        }

        const rules = this.sort(places.flatMap(({ ruleSet }) => ruleSet.rules));
        const isEverywhere = (rule: InternalAnonymize): boolean => places.every(({ isUnion, ruleSet }) => !isUnion && ruleSet.rules.includes(rule));
        const textRules = rules.map((rule) => {
            if (isConstant(rule) || isEverywhere(rule)) {
                return rule;
            }

            return toConstant(rule);
        });
        const result = { rules, textRules };

        this.merged.set(name, result);

        return result;
    }

    public union(places: Place[]): Place {
        const ruleSet = this.toRuleSet(this.sort(places.flatMap((place) => place.ruleSet.rules)));

        return {
            hasEmptyPath: places.some(({ hasEmptyPath }) => hasEmptyPath),
            isUnion: true,
            ruleSet,
            states: ruleSet.pathRules.map(({ reader, rule }) =>
                reader.join(places.flatMap((place) => place.states.filter((_, index) => place.ruleSet.pathRules[index]?.rule === rule))),
            ),
        };
    }

    public sort(rules: InternalAnonymize[]): InternalAnonymize[] {
        return [...new Set(rules)].toSorted((a, b) => (this.indexes.get(a) as number) - (this.indexes.get(b) as number));
    }

    // eslint-disable-next-line class-methods-use-this
    private withoutPath(ruleSet: RuleSet, isUnion: boolean): Place {
        return { hasEmptyPath: true, isUnion, ruleSet, states: ruleSet.pathRules.map(({ reader }) => reader.none) };
    }

    private toRuleSet(rules: InternalAnonymize[]): RuleSet {
        const name = rules.map((rule) => this.indexes.get(rule)).join(",");
        const known = this.ruleSets.get(name);

        if (known) {
            return known;
        }

        const byKey = new Map<string, InternalAnonymize[]>();

        for (const rule of rules) {
            byKey.set(rule.key, [...byKey.get(rule.key) ?? [], rule]);
        }

        const pathRules = rules.flatMap((rule) => {
            const reader = this.readers.get(rule);

            return reader ? [{ reader, rule }] : [];
        });
        const ruleSet = { byKey, id: this.ruleSets.size, pathRules, plainRules: rules.filter(({ deep, wildcard }) => !deep && !wildcard), rules };

        this.ruleSets.set(name, ruleSet);

        return ruleSet;
    }
}

export type { Place };

export { isPathRule, isSamePlace, Places };
