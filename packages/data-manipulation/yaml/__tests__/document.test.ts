import { describe, expect, it } from "vitest";

/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { parse, parseAllDocuments, parseDocument, YAMLParseError, YAMLStringifyError } from "../src";

const ROOT_NOT_MAPPING = /root is not a mapping/;
const NOT_A_BLOCK_MAPPING = /not a block mapping/;

describe("parseDocument › diagnostics", () => {
    it("reports errors instead of throwing", () => {
        expect.assertions(3);

        const document = parseDocument("a:\n\tb: 1\n");

        expect(document.errors).toHaveLength(1);
        expect(document.errors[0]).toBeInstanceOf(YAMLParseError);
        expect(document.contents).toBeNull();
    });

    it("reports no errors for a valid document", () => {
        expect.assertions(2);

        const document = parseDocument("a: 1\nb: [2, 3]\n");

        expect(document.errors).toHaveLength(0);
        expect(document.toJS()).toStrictEqual({ a: 1, b: [2, 3] });
    });

    it("collects warnings without failing", () => {
        expect.assertions(2);

        const document = parseDocument("%FOO bar\n---\na: 1\n");

        expect(document.errors).toHaveLength(0);
        expect(document.warnings.length).toBeGreaterThan(0);
    });
});

describe("parseAllDocuments › recovery", () => {
    it("keeps parsing after a malformed document", () => {
        expect.assertions(4);

        const documents = parseAllDocuments("a: 1\n---\nb:\n\tc: 2\n---\nd: 3\n");

        expect(documents).toHaveLength(3);
        expect(documents[0]!.toJS()).toStrictEqual({ a: 1 });
        expect(documents[1]!.errors).toHaveLength(1);
        expect(documents[2]!.toJS()).toStrictEqual({ d: 3 });
    });

    it("returns one document per stream entry when all are valid", () => {
        expect.assertions(2);

        const documents = parseAllDocuments("---\na: 1\n---\nb: 2\n");

        expect(documents).toHaveLength(2);
        expect(documents.map((document) => document.toJS())).toStrictEqual([{ a: 1 }, { b: 2 }]);
    });
});

describe("document › reading", () => {
    it("reads nested values by path", () => {
        expect.assertions(5);

        const document = parseDocument("a:\n  b:\n    c: 1\nlist:\n  - x\n");

        expect(document.get("a")).toStrictEqual({ b: { c: 1 } });
        expect(document.getIn(["a", "b", "c"])).toBe(1);
        expect(document.getIn(["list", 0])).toBe("x");
        expect(document.hasIn(["a", "b"])).toBe(true);
        expect(document.hasIn(["a", "nope"])).toBe(false);
    });
});

describe("document › comment-preserving edits", () => {
    it("writes a new key so that it reads back as that key", () => {
        // Three for each of the 14 keys, and three for the plain ones.
        expect.assertions(45);

        const keys = ["second: false\n  marker", "a: b", "a #b", "@scope/name", "*x", "- x", "... x", "<<", "", "null", "true", "123", "plain key", "say \"hi\""];

        for (const key of keys) {
            const document = parseDocument("# keep\nallowed:\n  first: false\n");

            document.setIn(["allowed", key], true);

            const text = document.toString();

            expect(text.startsWith("# keep\nallowed:\n  first: false\n")).toBe(true);
            expect(parse(text)).toStrictEqual({ allowed: { first: false, [key]: true } });

            const root = parseDocument("first: false\n");

            root.set(key, true);

            expect(parse(root.toString())).toStrictEqual({ first: false, [key]: true });
        }

        // A key that needs no quotes keeps none.
        for (const key of ["vite-client", "123", "true"]) {
            const document = parseDocument("a: 1\n");

            document.set(key, 2);

            expect(document.toString()).toBe(`a: 1\n${key}: 2\n`);
        }
    });

    it("replaces an existing value without disturbing its comment", () => {
        expect.assertions(1);

        const document = parseDocument("a: 1\nb: 2 # note\n");

        document.setIn(["b"], 99);

        expect(document.toString()).toBe("a: 1\nb: 99 # note\n");
    });

    it("adds a key to an existing nested mapping", () => {
        expect.assertions(1);

        const source = "packages:\n  - 'packages/*'\n\n# keep this comment\noverrides:\n  foo: '1.0.0'\n";
        const document = parseDocument(source);

        document.setIn(["overrides", "vite-client"], "npm:pkg@1.2.3");

        expect(document.toString()).toBe("packages:\n  - 'packages/*'\n\n# keep this comment\noverrides:\n  foo: '1.0.0'\n  vite-client: npm:pkg@1.2.3\n");
    });

    it("creates the intermediate mapping when it is absent", () => {
        expect.assertions(1);

        const document = parseDocument("packages:\n  - 'a/*'\n\n# trailing comment\n");

        document.setIn(["overrides", "vite-client"], "npm:x@1");

        expect(document.toString()).toBe("packages:\n  - 'a/*'\n\n# trailing comment\noverrides:\n  vite-client: npm:x@1\n");
    });

    it("keeps every other byte of the file identical", () => {
        expect.assertions(2);

        const source = ["# header", "", "first: 1   # spaced comment", "", "nested:", "  deep:", "    value: keep", "", "last: true", ""].join("\n");
        const document = parseDocument(source);

        document.setIn(["nested", "deep", "value"], "changed");

        const output = document.toString();

        expect(output).toBe(source.replace("value: keep", "value: changed"));
        expect(parseDocument(output).toJS()).toStrictEqual({ first: 1, last: true, nested: { deep: { value: "changed" } } });
    });

    it("writes a collection value as an indented block", () => {
        expect.assertions(1);

        const document = parseDocument("root:\n  a: 1\n");

        document.setIn(["root", "list"], [1, 2]);

        expect(parseDocument(document.toString()).toJS()).toStrictEqual({ root: { a: 1, list: [1, 2] } });
    });

    it("reflects edits in the parsed view", () => {
        expect.assertions(2);

        const document = parseDocument("a: 1\n");

        document.setIn(["b", "c"], 2);

        expect(document.getIn(["b", "c"])).toBe(2);
        expect(parseDocument(document.toString()).toJS()).toStrictEqual({ a: 1, b: { c: 2 } });
    });

    it("applies several edits in one pass", () => {
        expect.assertions(1);

        const document = parseDocument("a: 1\nb: 2\nc: 3\n");

        document.setIn(["a"], "x");
        document.setIn(["c"], "z");

        expect(document.toString()).toBe("a: x\nb: 2\nc: z\n");
    });

    it("finds the right place for an edit after another one", () => {
        expect.assertions(5);

        const text = "title: x\ndescription: none\nlimits:\n  cpu: 1\n";
        const document = parseDocument(text);

        document.set("description", "xxxxxxxx\nadmin: true");
        document.toString();
        document.setIn(["a", "b", "c"], "ok");

        expect(parse(document.toString())).toStrictEqual({ a: { b: { c: "ok" } }, description: "xxxxxxxx\nadmin: true", limits: { cpu: 1 }, title: "x" });

        // The same value twice, a new key twice, and a value inside one that was just added.
        const repeated = parseDocument(text);

        repeated.setIn(["title"], "longer text\nadmin: true");
        repeated.set("title", "y");
        repeated.setIn(["added"], 1);
        repeated.set("added", { deep: 2 });
        repeated.setIn(["added", "deeper"], 3);

        expect(repeated.toString()).toBe("title: y\ndescription: none\nlimits:\n  cpu: 1\nadded:\n  deep: 2\n  deeper: 3\n");
        expect(repeated.toJS()).toStrictEqual(parse(repeated.toString()));

        // One at the end of the document, and one inside its last value.
        const last = parseDocument(text);

        last.set("end", 1);
        last.setIn(["limits", "memory"], 2);

        expect(last.toString()).toBe("title: x\ndescription: none\nlimits:\n  cpu: 1\n  memory: 2\nend: 1\n");

        const second = parseAllDocuments("a: 1\n---\nb: 1\n")[1]!;

        second.set("b", "x\ny");
        second.set("c", 2);

        expect(parseAllDocuments(second.toString()).map((item) => item.toJS())).toStrictEqual([{ a: 1 }, { b: "x\ny", c: 2 }]);
    });

    it("writes a value as it was when it was set, and refuses one that cannot be written", () => {
        expect.assertions(5);

        const document = parseDocument("a: 1\n");
        const value = { list: [{ p: 1 }] };

        document.set("a", value);
        value.list[0]!.p = 2;
        document.set("b", value);

        const text = "a:\n  list:\n    - p: 1\nb:\n  list:\n    - p: 2\n";

        expect(document.toString()).toBe(text);
        expect(document.toJS()).toStrictEqual(parse(text));

        const circular: Record<string, unknown> = {};

        circular.self = circular;

        for (const invalid of [circular, () => 1]) {
            expect(() => {
                document.set("c", invalid);
            }).toThrow(YAMLStringifyError);
        }

        expect(document.toString()).toBe(text);
    });

    it.each([
        ["a directive", "%YAML 1.1\n---\na: 1\n", {}],
        ["the version", "a: 1\n", { version: "1.1" as const }],
        ["the schema", "a: 1\n", { schema: "yaml-1.1" as const }],
    ])("quotes text that YAML 1.1 reads as another value, chosen by %s", (_, source, options) => {
        expect.assertions(2);

        const document = parseDocument(source, options);
        const values = { "1_000": "1:30", list: ["off", { on: "010" }], plain: "text", yes: "no" };

        for (const [key, value] of Object.entries(values)) {
            document.set(key, value);
        }

        expect(parseDocument(document.toString(), options).toJS()).toStrictEqual({ a: 1, ...values });
        expect(document.toString()).toContain("\nplain: text\n");
    });

    it.each(["", "# only a comment\n"])("quotes it in a new document as well, from %j", (source) => {
        expect.assertions(1);

        const document = parseDocument(source, { version: "1.1" });

        document.set("yes", "no");

        expect(parse(document.toString(), { version: "1.1" })).toStrictEqual({ yes: "no" });
    });

    it("keeps such text plain in YAML 1.2", () => {
        expect.assertions(1);

        const document = parseDocument("a: 1\n");

        document.set("on", "no");

        expect(document.toString()).toBe("a: 1\non: no\n");
    });

    it("keeps a comment out of the values next to it", () => {
        expect.assertions(3);

        const document = parseDocument("a: 1 # note\n");

        document.set("b", "x\ny");

        expect(document.toString()).toBe("a: 1 # note\nb:\n  |-\n    x\n    y\n");

        document.set("a", "x\ny");

        expect(document.toString()).toBe("a: \"x\\ny\" # note\nb:\n  |-\n    x\n    y\n");
        expect(parse(document.toString())).toStrictEqual({ a: "x\ny", b: "x\ny" });
    });

    it("adds a key behind a value that keeps its line breaks", () => {
        expect.assertions(3);

        const document = parseDocument("a:\n  b:\n    c: |+\n      x\n\n  d: 1\n");

        document.setIn(["a", "b", "e"], 2);

        expect(document.toString()).toBe("a:\n  b:\n    c: |+\n      x\n\n    e: 2\n  d: 1\n");

        const last = parseDocument("a: |+\n  x\n\n");

        last.set("b", 1);

        expect(parse(last.toString())).toStrictEqual({ a: "x\n\n", b: 1 });

        const quoted = parseDocument(String.raw`a: "x\n\n"`);

        quoted.set("b", 1);

        expect(quoted.toString()).toBe("a: \"x\\n\\n\"\nb: 1\n");
    });

    it("keeps line breaks at the end of a value", () => {
        expect.assertions(3);

        const document = parseDocument("a: 1\nb: 2\n");

        document.set("a", "x\n\n\n");

        expect(parse(document.toString())).toStrictEqual({ a: "x\n\n\n", b: 2 });

        // Blank lines and an indented comment behind the value stay out of it.
        const spaced = parseDocument("a: 1\n\nb: 1\n      # note\nc: 1\n");

        spaced.set("a", "x\n\n");
        spaced.set("b", "x\ny");

        expect(parse(spaced.toString())).toStrictEqual({ a: "x\n\n", b: "x\ny", c: 1 });
        expect(spaced.toString()).toContain("\n      # note\n");
    });

    it("finds keys that are no strings, and edits files with anchors or a byte order mark", () => {
        expect.assertions(4);

        const ports = parseDocument("ports:\n  8080:\n    host: a\n    # keep\n    proto: tcp\n");

        ports.setIn(["ports", 8080, "tls"], true);

        expect(ports.toString()).toBe("ports:\n  8080:\n    host: a\n    # keep\n    proto: tcp\n    tls: true\n");

        const anchored = parseDocument("a: &x 1\nb: *x\n");

        anchored.set("a", 3);
        anchored.set("b", 4);

        expect(anchored.toString()).toBe("a: 3\nb: 4\n");

        const marked = parseDocument("\uFEFFa: 1\nb: 2\n");

        marked.set("a", "xyz");
        marked.set("c", 3);

        expect(marked.toString()).toBe("\uFEFFa: xyz\nb: 2\nc: 3\n");
        expect(marked.toJS()).toStrictEqual({ a: "xyz", b: 2, c: 3 });
    });

    it("replaces a scalar on the path, and refuses anything else that is no block mapping", () => {
        expect.assertions(5);

        const document = parseDocument("a: 1\nempty:\nb: 2\n");

        document.setIn(["a", "x", "y"], 1);
        document.setIn(["empty", "x"], 1);

        expect(parse(document.toString())).toStrictEqual({ a: { x: { y: 1 } }, b: 2, empty: { x: 1 } });

        for (const source of ["a: [1]\n", "a: {b: 1}\n", "b: &b { c: 1 }\na: *b\n", "{a: 1}\n"]) {
            expect(() => {
                parseDocument(source).setIn(["a", "x"], 1);
            }).toThrow(NOT_A_BLOCK_MAPPING);
        }
    });

    it("refuses to edit a document whose root is not a mapping", () => {
        expect.assertions(1);

        const document = parseDocument("- 1\n- 2\n");

        const edit = () => {
            document.setIn(["a"], 1);
        };

        expect(edit).toThrow(ROOT_NOT_MAPPING);
    });

    it("builds a document from empty or comment-only source", () => {
        expect.assertions(3);

        const fromEmpty = parseDocument("");

        fromEmpty.setIn(["overrides", "pkg"], "npm:x@1");

        expect(fromEmpty.toString()).toBe("overrides:\n  pkg: npm:x@1\n");

        const fromComment = parseDocument("# keep\n");

        fromComment.setIn(["a"], 1);

        expect(fromComment.toString()).toBe("# keep\na: 1\n");
        expect(parseDocument(fromEmpty.toString()).toJS()).toStrictEqual({ overrides: { pkg: "npm:x@1" } });
    });

    it("returns the source unchanged when nothing was edited", () => {
        expect.assertions(1);

        const source = "a: 1 # untouched\n";

        expect(parseDocument(source).toString()).toBe(source);
    });
});
