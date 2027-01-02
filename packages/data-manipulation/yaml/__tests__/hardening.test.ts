import { describe, expect, it } from "vitest";

import { parse, parseAll, parseAllDocuments, parseDocument, stringify, YAMLParseError, YAMLStringifyError } from "../src";

const NESTING_DEPTH_ERROR = /nesting depth/;
const ALIAS_LIMIT_ERROR = /alias reference count/;
const EXPANSION_LIMIT_ERROR = /alias expansion limit/;
const FIRST_LINE = /^.*\n/;
const UPPER_CASE = /^A+$/;
const ANCHORED_LINE = /^(l\d+): &.*\n/gm;
const MERGE_LIMIT_ERROR = /merge key count/;

/**
 * Regression tests for the hardening pass. Every case here reproduced a real
 * defect: an input that hung the process, a guard that could be bypassed, or an
 * option that produced output which did not round-trip.
 */
describe("parser hardening", () => {
    it("rejects an unterminated verbatim tag instead of hanging", () => {
        expect.assertions(4);

        // The scan used to accept the EOF sentinel as a terminator and step the
        // cursor past the end, where `charCodeAt` returns NaN — which every
        // `ch !== 0` loop treats as content, spinning forever.
        for (const input of ["!<foo", "a: !<foo", "[!<foo", "!<"]) {
            expect(() => parse(input)).toThrow(YAMLParseError);
        }
    });

    it("still parses a terminated verbatim tag", () => {
        expect.assertions(1);

        expect(parse("!<foo> bar")).toBe("bar");
    });

    it("does not let a merge key bypass the prototype-pollution guard", () => {
        expect.assertions(3);

        const document = parse("defaults: &d\n  __proto__:\n    isAdmin: true\nuser:\n  <<: *d\n  name: bob\n") as {
            user: Record<string, unknown>;
        };

        // `__proto__` survives as plain data...
        expect(Object.keys(document.user)).toStrictEqual(["__proto__", "name"]);
        // ...but never reaches the prototype chain.
        expect(document.user.isAdmin).toBeUndefined();
        expect(({} as Record<string, unknown>).isAdmin).toBeUndefined();
    });

    it("keeps security defaults when an option is present but undefined", () => {
        expect.assertions(4);

        // `parse(src, { maxAliasCount: config.maxAliasCount })` must not disable
        // the guard just because the config field was absent.
        expect(() => parse("a: 1\na: 2", { duplicateKeys: undefined })).toThrow(YAMLParseError);
        expect(() => parse("--- a: b", { strict: undefined })).toThrow(YAMLParseError);
        expect(() => parse("[".repeat(5000), { maxDepth: undefined })).toThrow(NESTING_DEPTH_ERROR);

        const bomb = `a: &a [x]\n${Array.from({ length: 200 }, (_, index) => `b${String(index)}: *a`).join("\n")}\n`;

        expect(() => parse(bomb, { maxAliasCount: undefined })).toThrow(ALIAS_LIMIT_ERROR);
    });

    // Reading twice per level takes far longer than the test timeout at these depths.
    const FLOW_DEPTH = 24;
    const BLOCK_DEPTH = 18;

    it("reads a flow list once when its anchor and tag are on two lines", { timeout: 5000 }, () => {
        expect.assertions(1);

        const levels = Array.from({ length: FLOW_DEPTH }, (_, index) => `[&x\n${" ".repeat(index + 2)}!!seq `);
        const flow = `a: ${levels.join("")}[]${"]".repeat(FLOW_DEPTH)}\n`;

        expect(JSON.stringify(parse(flow))).toBe(`{"a":${"[".repeat(FLOW_DEPTH + 1)}${"]".repeat(FLOW_DEPTH + 1)}}`);
    });

    it("reports an error in a nested mapping once when its anchor and tag are on two lines", { timeout: 5000 }, () => {
        expect.assertions(1);

        const levels = Array.from({ length: BLOCK_DEPTH }, (_, index) => ` &x\n${" ".repeat(index + 1)}!!str k:`);

        expect(() => parse(`k:${levels.join("")} [\n`)).toThrow(YAMLParseError);
    });

    it("does not copy all anchors for every attempt", { timeout: 5000 }, () => {
        expect.assertions(2);

        const count = 30_000;
        const anchors = Array.from({ length: count }, (_, index) => `- &a${String(index)} x`).join("\n");

        expect(parse(`${anchors}\n`)).toHaveLength(count);
        // The list is tried, undone and read again: `*b` must name the first `&b` in the second read too.
        expect(parse("- &b first\n- &a\n  !!seq [*b, &b x]\n- *b\n")).toStrictEqual(["first", ["first", "x"], "x"]);
    });

    it("limits merge keys, which copy all keys of their source at every level", () => {
        expect.assertions(9);

        const nested = (depth: number): string => `${"{<<: ".repeat(depth)}{a: 1}${"}".repeat(depth)}`;

        expect(parse(nested(100))).toStrictEqual({ a: 1 });
        expect(() => parse(nested(101))).toThrow(MERGE_LIMIT_ERROR);
        expect(() => parse(nested(101), { mapAsMap: true })).toThrow(MERGE_LIMIT_ERROR);
        expect(parseDocument(nested(101)).errors[0]?.message).toMatch(MERGE_LIMIT_ERROR);
        // Not a merge, or one per alias: neither is held back before the alias limit is.
        expect(() => parse(nested(101), { merge: false })).not.toThrow();
        expect(parse(`- &a {a: 1}\n${"- <<: *a\n".repeat(100)}`)).toHaveLength(101);
        expect(parseDocument("- '<<': text\n".repeat(101)).errors).toStrictEqual([]);
        // Forbidding aliases does not forbid inline merges, and raising the limit raises both.
        expect(parse("<<: {a: 1}", { maxAliasCount: 0 })).toStrictEqual({ a: 1 });
        expect(parse(nested(101), { maxAliasCount: 101 })).toStrictEqual({ a: 1 });
    });

    describe("size that aliases expand to", () => {
        const doubling = (levels: number, leaf = "[x]"): string =>
            `l0: &l0 ${leaf}\n${Array.from({ length: levels }, (_, index) => `l${String(index + 1)}: &l${String(index + 1)} [*l${String(index)}, *l${String(index)}]`).join("\n")}\n`;

        it("refuses few aliases that stand for a lot of text", () => {
            expect.assertions(5);

            // 40 aliases, but a million copies of `[x]`.
            expect(() => parse(doubling(20))).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(`${doubling(20)}? *l20\n: 1\n`)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(parseDocument(doubling(20)).errors[0]?.message).toMatch(EXPANSION_LIMIT_ERROR);
            // A long scalar needs fewer copies.
            expect(() => parse(doubling(8, "a".repeat(10_000)))).toThrow(EXPANSION_LIMIT_ERROR);
            expect(parse(doubling(20), { maxAliasCount: 1_000_000 })).toHaveProperty("l20");
        });

        it("adds up different aliases in one value", () => {
            expect.assertions(1);

            const levels = Array.from({ length: 11 }, (_, index) => {
                const [from, to] = [String(index), String(index + 1)];

                return `x${to}: &x${to} [*z${from}]\ny${to}: &y${to} [*z${from}]\nz${to}: &z${to} [*x${to}, *x${to}, *y${to}]\n`;
            });

            expect(() => parse(`z0: &z0 [${"a".repeat(100)}]\n${levels.join("")}`)).toThrow(EXPANSION_LIMIT_ERROR);
        });

        it("refuses a key that doubles with each alias of its own mapping", () => {
            expect.assertions(2);

            expect(() => parse(`&a\n${"? *a\n: 1\n".repeat(28)}`)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(`&a [x${", {? *a : 1}".repeat(28)}]`)).toThrow(EXPANSION_LIMIT_ERROR);
        });

        it("counts numbers and empty texts, and reads very wide documents", () => {
            expect.assertions(4);

            const numbers = `&a\nn: [${"1,".repeat(10_000)}]\n${"? *a\n: 1\n".repeat(28)}`;
            const wide = `a: &a 1\nb: *a\nc: [${"[],".repeat(150_000)}]\n`;

            expect(() => parse(numbers)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(numbers.replaceAll("1,", "'',"))).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(doubling(12, `[${"'',".repeat(1000)}]`))).toThrow(EXPANSION_LIMIT_ERROR);
            expect(parse(wide)).toHaveProperty("c.length", 150_000);
        }, 30_000);

        it("counts the text of such keys for the mapping that holds them", () => {
            expect.assertions(1);

            const text = `l0: &l0\n${"  ? *l0\n  : 1\n".repeat(14)}${doubling(8).replace(FIRST_LINE, "")}`;

            expect(() => parse(text)).toThrow(EXPANSION_LIMIT_ERROR);
        });

        it("refuses a mapping that doubles with each merge into its own values", () => {
            expect.assertions(4);

            const merges = `&a\nk: 1\n${Array.from({ length: 30 }, (_, index) => `x${String(index)}: { <<: *a }\n`).join("")}`;
            const lists = merges.replaceAll("*a", "[*a]");

            expect(() => parse(merges)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(lists)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(merges, { mapAsMap: true })).toThrow(EXPANSION_LIMIT_ERROR);
            expect(parseDocument(merges).errors[0]?.message).toMatch(EXPANSION_LIMIT_ERROR);
        });

        it.each([
            ["in a key", "  ? &t [*a, *a]\n  : 1\n"],
            ["behind a merge", "  t: 0\n  <<: { t: &t [*a, *a] }\n"],
        ])("counts a mapping for a value that named it %s before it was complete", (_, holder) => {
            expect.assertions(2);

            const text = `a: &a\n${holder}  big: ${"A".repeat(1000)}\nl0: &l0 [*t]\n${doubling(14).replace(FIRST_LINE, "")}`;

            expect(() => parse(text)).toThrow(EXPANSION_LIMIT_ERROR);
            expect(() => parse(text, { mapAsMap: true })).toThrow(EXPANSION_LIMIT_ERROR);
        });

        it("measures a tree as it is converted", () => {
            expect.assertions(2);

            // A merge of a list, and an anchor on a key, which the conversion does not see.
            const merges = `&a\nk: ${"A".repeat(1000)}\nl: 0\n<<: { l: &l [*a] }\n${Array.from({ length: 20 }, (_, index) => `x${String(index)}: { <<: *l }\n`).join("")}`;
            const keys = doubling(20).replaceAll(ANCHORED_LINE, "$&&$1 x$1: 1\n");

            expect(parseDocument(merges).errors[0]?.message).toMatch(EXPANSION_LIMIT_ERROR);
            expect(parseDocument(keys).errors[0]?.message).toMatch(EXPANSION_LIMIT_ERROR);
        });

        it("reads the documents behind one that is refused", () => {
            expect.assertions(1);

            const documents = parseAllDocuments(`${doubling(20)}---\na: &a [1]\nb: *a\n---\nc: 1\n`);

            expect(documents.map(({ errors }) => errors.length)).toStrictEqual([1, 0, 0]);
        });

        it("counts a scalar of a custom tag", () => {
            expect.assertions(1);

            const upper = { default: true, identify: () => false, resolve: (text: string) => text, tag: "!upper", test: UPPER_CASE };

            expect(() => parse(doubling(8, "A".repeat(10_000)), { customTags: [upper] })).toThrow(EXPANSION_LIMIT_ERROR);
        });

        it("accepts many values that hold the whole document", () => {
            expect.assertions(1);

            const circular = `&root\n${Array.from({ length: 90 }, (_, index) => `c${String(index)}: { parent: *root }`).join("\n")}\n`;

            expect(Object.keys(parse(circular) as object)).toHaveLength(90);
        });

        it("counts for the whole stream", () => {
            expect.assertions(1);

            // 320 kB of text for each document.
            expect(() => parseAll(`---\n${doubling(5, "a".repeat(5000))}`.repeat(200))).not.toThrow();
        });

        it("accepts many aliases, in any order, and with a low limit", () => {
            expect.assertions(6);

            const flat = `a: &a ${"x".repeat(50_000)}\n${Array.from({ length: 100 }, (_, index) => `b${String(index)}: *a`).join("\n")}\n`;
            const chain = `m0: &m0 { k: 1 }\n${Array.from({ length: 100 }, (_, index) => `m${String(index + 1)}: &m${String(index + 1)} { <<: *m${String(index)} }`).join("\n")}\n`;
            const services = Array.from({ length: 60 }, (_, index) => `s${String(index)}: { env: *env }\n`).join("");
            const base = `base: &base { env: *env }\n${Array.from({ length: 30 }, (_, index) => `t${String(index)}: { <<: *base }\n`).join("")}`;
            const env = "env: &env { A: 1 }\n";

            expect(Object.keys(parse(flat) as object)).toHaveLength(101);
            expect((parse(chain) as Record<string, unknown>).m100).toStrictEqual({ k: 1 });
            expect(parse(env + services + base)).toStrictEqual(parse(env + base + services));
            expect(parseDocument(env + services + base).errors).toHaveLength(0);
            expect(parse(`a: &a [x]\nb: *a\n`, { maxAliasCount: 1 })).toStrictEqual({ a: ["x"], b: ["x"] });
            expect(Object.keys(parse(`? [${"k".repeat(1_100_000)}]\n: 1\n`, { maxAliasCount: 0 }) as object)).toHaveLength(1);
        });

        it("does not count an attempt that is read again", () => {
            expect.assertions(1);

            // Each value is first tried as the key of a mapping.
            const retried = `a: &a [${"x".repeat(9000)}]\nb: &b [*a]\n${Array.from({ length: 98 }, (_, index) => `c${String(index)}: &c${String(index)}\n  !!seq [*b]`).join("\n")}\n`;

            expect(Object.keys(parse(retried) as object)).toHaveLength(100);
        });
    });

    it("bounds recursion depth with a YAMLParseError, not a RangeError", () => {
        expect.assertions(2);

        expect(() => parse("[".repeat(5000))).toThrow(YAMLParseError);
        expect(parse("[".repeat(20) + "]".repeat(20))).toBeDefined();
    });

    it("rejects non-string input at the trust boundary", () => {
        expect.assertions(3);

        expect(() => parse(null as unknown as string)).toThrow(YAMLParseError);
        expect(() => parse(42 as unknown as string)).toThrow(YAMLParseError);
        expect(() => parseAll({} as unknown as string)).toThrow(YAMLParseError);
    });

    it("rejects a core-schema tag whose content is outside its value space", () => {
        expect.assertions(4);

        // `!!bool no` used to resolve to `true` via `Boolean("no")`, inverting
        // the author's intent; `!!int zzz` used to yield NaN.
        expect(() => parse("a: !!bool no")).toThrow(YAMLParseError);
        expect(() => parse("a: !!int zzz")).toThrow(YAMLParseError);
        expect(parse("a: !!bool true")).toStrictEqual({ a: true });
        expect(parse("a: !!int 42")).toStrictEqual({ a: 42 });
    });

    it("rejects an out-of-range unicode escape as a parse error", () => {
        expect.assertions(4);

        // `String.fromCodePoint` raises a RangeError above 0x10FFFF, which would
        // escape the YAMLError hierarchy — and slip past the speculative-parse
        // boundary, which deliberately only swallows YAMLParseError.
        expect(() => parse(String.raw`a: "\U0011FFFF"`)).toThrow(YAMLParseError);
        // Eight `\U` digits overflowed the sign bit of a 32-bit `<< 4`, giving a
        // negative code point.
        expect(() => parse(String.raw`a: "\U80000000"`)).toThrow(YAMLParseError);
        expect(parse(String.raw`a: "\U0001F600"`)).toStrictEqual({ a: "\u{1F600}" });
        expect(parse(String.raw`a: "\u00e9"`)).toStrictEqual({ a: "\u00E9" });
    });

    it("rejects malformed !!float content instead of truncating it", () => {
        expect.assertions(4);

        // `Number.parseFloat` read the leading digits and silently resolved
        // `!!float 12abc` to 12.
        expect(() => parse("a: !!float 12abc")).toThrow(YAMLParseError);
        expect(() => parse("a: !!float 1.5x")).toThrow(YAMLParseError);
        expect(parse("a: !!float 1.5")).toStrictEqual({ a: 1.5 });
        expect(parse("a: !!float .inf")).toStrictEqual({ a: Number.POSITIVE_INFINITY });
    });

    it("keeps distinct complex keys distinct", () => {
        expect.assertions(2);

        // Every mapping key used to flatten to `[object Object]`, so two
        // different keys silently merged into one entry.
        expect(Object.keys(parse("? {x: 1}\n: first\n? {y: 2}\n: second\n") as object)).toHaveLength(2);
        // A sequence key must not collide with the plain string `a,b`.
        expect(Object.keys(parse("? [a, b]\n: 1\n\u0022a,b\u0022: 2\n") as object)).toHaveLength(2);
    });

    it("exposes the source snippet on the error mark", () => {
        expect.assertions(1);

        const thrown = (() => {
            try {
                parse("a:\n\tb: 1");
            } catch (error) {
                return error as YAMLParseError;
            }

            return undefined;
        })();

        expect(thrown?.mark?.snippet).toBeDefined();
    });
});

describe("serializer hardening", () => {
    it("round-trips nested collections at every flowLevel", () => {
        expect.assertions(4);

        // The block writers gated on `level + 1` but handed `writeNode` `level`,
        // so a block collection was spliced inline: `[[1,2],[3,4]]` at
        // flowLevel 1 emitted YAML that re-parsed as `[[1],2,[3],4]`.
        const value = [
            [1, 2],
            [3, 4],
        ];

        for (const flowLevel of [0, 1, 2, -1]) {
            expect(parse(stringify(value, { flowLevel }))).toStrictEqual(value);
        }
    });

    it("round-trips a deeply nested mapping at a mid flowLevel", () => {
        expect.assertions(1);

        const value = { a: { b: { c: [1, 2] } } };

        expect(parse(stringify(value, { flowLevel: 2 }))).toStrictEqual(value);
    });

    it("rejects an indent too narrow for a sequence marker", () => {
        expect.assertions(2);

        // `indent: 1` emitted `-value` with no separating space, which re-parses
        // as a single scalar rather than a sequence.
        expect(() => stringify(["a"], { indent: 1 })).toThrow(YAMLStringifyError);
        expect(parse(stringify(["hello world", "b"], { indent: 2 }))).toStrictEqual(["hello world", "b"]);
    });

    it("emits valid YAML when skipInvalid empties a nested collection", () => {
        expect.assertions(2);

        expect(parse(stringify({ a: { b: undefined } }, { skipInvalid: true }))).toStrictEqual({ a: {} });
        expect(parse(stringify([[undefined]], { skipInvalid: true }))).toStrictEqual([[]]);
    });

    it("reports a circular structure in flow style as a YAMLStringifyError", () => {
        expect.assertions(1);

        const circular: Record<string, unknown> = {};

        circular.self = circular;

        expect(() => stringify(circular, { flowLevel: 0 })).toThrow(YAMLStringifyError);
    });

    it("quotes a merge key so the document round-trips", () => {
        expect.assertions(1);

        expect(parse(stringify({ "<<": "x", a: 1 }))).toStrictEqual({ "<<": "x", a: 1 });
    });

    it("strips many trailing newlines in linear time", () => {
        expect.assertions(1);

        // `/\n+$/` is unanchored, so it retried at every offset — quadratic, and
        // reachable from untrusted input via a block scalar of blank lines.
        const started = performance.now();

        stringify({ a: `x${"\n".repeat(200_000)}` });

        expect(performance.now() - started).toBeLessThan(2000);
    });
});
