/* eslint-disable @typescript-eslint/no-non-null-assertion */

/**
 * The document layer: parsing that reports diagnostics instead of throwing, and
 * edits that splice the original source rather than re-serializing it.
 *
 * Not re-serializing is the whole point. A round-trip through `parse` +
 * `stringify` loses every comment, blank line and key-order choice in the file;
 * splicing only the bytes an edit touches leaves the rest byte-identical, which
 * is what makes this safe to run over a hand-maintained config file.
 */

import type { YAMLParseError, YAMLWarning } from "./errors";
import { YAMLStringifyError } from "./errors";
import { createNode, isAlias, isMap, isPair, isScalar, isSeq, keyToString, Pair, toJS as nodeToJS, YAMLMap } from "./nodes/nodes";
import { dump } from "./parser/dumper";
import type { MappingEntryRange, MappingRanges } from "./parser/ranges";
import { applyReviver, loadOne } from "./parser/stream";
import type { ScalarResolver } from "./schema/schemas";
import type { StringifyOptions } from "./types";

/**
 * Walk `end` back over trailing whitespace.
 *
 * A node's recorded end runs to wherever the scanner stopped, which is past the
 * spaces before a trailing comment and past the blank lines at end of file.
 * Splicing at the raw end would eat the space in front of `# comment` and drop
 * the file's final newline; splicing at the trimmed end leaves both in place.
 */
const WHITESPACE = /\s/;

const trimTrailingSpace = (source: string, end: number): number => {
    let index = end;

    while (index > 0 && WHITESPACE.test(source[index - 1]!)) {
        index -= 1;
    }

    return index;
};

/** A comment behind a value, up to the end of its line. */
const TRAILING_COMMENT = /[ \t]+#[^\r\n]*/y;

const skipTrailingComment = (source: string, at: number): number => {
    TRAILING_COMMENT.lastIndex = at;

    return TRAILING_COMMENT.test(source) ? TRAILING_COMMENT.lastIndex : at;
};

const NEXT_COMMENT = /\s*#/y;

/** Whether a block scalar that ends at `at` would take in the comment behind it: one on its line, or one below that is indented. */
const isCommentInReach = (source: string, at: number, indent: number): boolean => {
    NEXT_COMMENT.lastIndex = at;

    if (!NEXT_COMMENT.test(source)) {
        return false;
    }

    const lineStart = source.lastIndexOf("\n", NEXT_COMMENT.lastIndex - 1) + 1;

    return lineStart <= at || NEXT_COMMENT.lastIndex - 1 - lineStart > indent;
};

/** Line breaks at the end of a text that only a block scalar with a `+` has without quotes. */
const KEPT_LINE_BREAKS = /^\n+$|\n\n$/;

/** Whether the blank lines behind a node belong to its last scalar. */
const keepsLineBreaks = (node: unknown): boolean => {
    let last = node;

    while (isMap(last) || isSeq(last)) {
        const item: unknown = last.items.at(-1);

        last = isPair(item) ? item.value : item;
    }

    return isScalar(last) && typeof last.value === "string" && Boolean(last.type?.startsWith("BLOCK_")) && KEPT_LINE_BREAKS.test(last.value);
};

const findPair = (container: YAMLMap, key: string): Pair | undefined => container.items.find((pair) => keyToString(pair.key) === key);

const throwNotEditable = (path: ReadonlyArray<number | string>): never => {
    throw new YAMLStringifyError(`cannot edit ${JSON.stringify(path)}: the target is not a block mapping`);
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Render a key as the left-hand side of a `key:` entry.
 *
 * A key that reads back as itself is written as it is, so `123` and `true` stay
 * unquoted. Every other key is quoted: a line break or `: ` in it would add
 * entries of its own.
 */
const renderKey = (key: string, options: StringifyOptions, resolveScalar?: ScalarResolver): string => {
    try {
        const parsed = loadOne(`${key}: 0\n`);
        const isSameInDocument = resolveScalar === undefined || String(resolveScalar(key)) === key;

        if (isSameInDocument && isRecord(parsed) && Object.keys(parsed).length === 1 && Object.keys(parsed)[0] === key && parsed[key] === 0) {
            return key;
        }
    } catch {
        // Not valid as a plain key, so it needs the quotes below.
    }

    return dump({ [key]: 0 }, { lineWidth: 0, singleQuote: options.singleQuote }, resolveScalar).slice(0, -": 0\n".length);
};

const WITHOUT_BLOCK_SCALARS: StringifyOptions = { blockQuote: false, lineWidth: 0 };

/**
 * Render a value as the right-hand side of a `key:` entry.
 *
 * A scalar stays inline (`key: value`); a collection moves onto following lines
 * indented under the key, which is the shape a block mapping expects.
 */
const renderValue = (value: unknown, indent: number, options: StringifyOptions, resolveScalar?: ScalarResolver): string => {
    let serialized = dump(value, options, resolveScalar);

    // A text that ends with blank lines would take in the ones behind it as well.
    if (serialized.endsWith("\n\n")) {
        serialized = dump(value, { ...options, ...WITHOUT_BLOCK_SCALARS }, resolveScalar);
    }

    serialized = serialized.slice(0, -1);

    if (!serialized.includes("\n") && !isRecord(value) && !Array.isArray(value)) {
        return ` ${serialized}`;
    }

    const pad = " ".repeat(indent + (options.indent ?? 2));

    const indented = serialized.split("\n").map((line) => {
        if (line === "") {
            return line;
        }

        return pad + line;
    });

    return `\n${indented.join("\n")}`;
};

/** An object without a class. Any other one can have a text of its own, as a `Date` or a node has. */
const isPlainRecord = (value: unknown): value is Record<string, unknown> => {
    if (!isRecord(value)) {
        return false;
    }

    const prototype: unknown = Object.getPrototypeOf(value);

    return prototype === Object.prototype || prototype === null;
};

/** A copy of a value that `dump` accepts, so that the caller can change the original. */
const copyValue = (value: unknown): unknown => {
    if (Array.isArray(value)) {
        return value.map((item) => copyValue(item));
    }

    if (isPlainRecord(value)) {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, copyValue(item)]));
    }

    return value;
};

/** `current` with `value` at a path in it. A scalar on the way is replaced by a mapping. */
const withValueAt = (current: unknown, keys: string[], value: unknown): unknown => {
    const [key, ...rest] = keys;

    if (key === undefined) {
        return value;
    }

    const record = isRecord(current) ? current : {};

    return Object.fromEntries([...Object.entries(record), [key, withValueAt(Object.hasOwn(record, key) ? record[key] : undefined, rest, value)]]);
};

/** Writes `text` in place of a part of the source. */
type Splice = (start: number, end: number, text: string) => void;

/** Whether a path can run through a value that an edit has set. */
const isPassable = (current: unknown, keys: string[]): boolean => {
    const [key, ...rest] = keys;

    if (key === undefined || typeof current !== "object" || current === null) {
        return true;
    }

    return isPlainRecord(current) && (!Object.hasOwn(current, key) || isPassable(current[key], rest));
};

/**
 * A parsed YAML document plus the diagnostics from reading it.
 *
 * Unlike `parse`, constructing a document never throws for malformed input —
 * the failure is reported in {@link YAMLDocument.errors} and `contents` is
 * `null`. That lets a caller report the problem in its own words, and lets
 * `parseAllDocuments` keep going after one bad document.
 */
class YAMLDocument {
    /** Parse errors. Empty when the document read cleanly. */
    public readonly errors: YAMLParseError[];

    /** Non-fatal notices raised while reading. */
    public readonly warnings: YAMLWarning[];

    /** The parsed value, or `null` when `errors` is non-empty. */
    public contents: unknown;

    readonly #ranges: MappingRanges;

    /** The mapping that the source holds. The positions belong to its nodes, so it stays when `contents` is replaced. */
    readonly #root: unknown;

    /** The source had no contents, so there is no entry next to which a key can be added. */
    readonly #isEmpty: boolean;

    /** New values of entries in the source. */
    readonly #replacements = new Map<MappingEntryRange, unknown>();

    /** New keys of mappings in the source, in their order. */
    readonly #additions = new Map<YAMLMap, Map<string, unknown>>();

    /** The mappings with edits in them, by the entry that holds each one. */
    readonly #edited = new Map<MappingEntryRange, YAMLMap>();

    /** The source with all edits, until the next one. */
    #output: string | undefined;

    readonly #stringifyOptions: StringifyOptions;

    readonly #resolveScalar: ScalarResolver | undefined;

    /**
     * Memoised `toJS` result backing the read accessors, boxed so that a
     * legitimately `undefined` document is still a cache hit. Cleared by every
     * edit.
     */
    #converted: { value: unknown } | undefined;

    readonly #source: string;

    /** Where the positions of the parser start in the source: it does not count a byte order mark. */
    readonly #offset: number;

    public constructor(
        source: string,
        result: { contents: unknown; errors: YAMLParseError[]; resolveScalar?: ScalarResolver; warnings: YAMLWarning[] },
        ranges: MappingRanges,
        stringifyOptions: StringifyOptions = {},
    ) {
        this.#source = source;
        this.#offset = source.startsWith("\uFEFF") ? 1 : 0;
        this.#ranges = ranges;
        this.#stringifyOptions = stringifyOptions;
        this.#resolveScalar = result.resolveScalar;
        this.contents = result.contents;
        this.#isEmpty = result.contents === null || result.contents === undefined;
        this.#root = this.#isEmpty ? new YAMLMap() : result.contents;
        this.errors = result.errors;
        this.warnings = result.warnings;
    }

    /**
     * The document's value as plain JavaScript, resolving aliases and merge
     * keys.
     *
     * `reviver` runs over the converted value the way `JSON.parse`'s does. It
     * belongs here rather than on the parse options because it rewrites plain
     * values, and the document holds a node tree until this point.
     */
    public toJS(options?: { reviver?: (key: unknown, value: unknown) => unknown }): unknown {
        const value = nodeToJS(this.contents);

        return options?.reviver ? applyReviver({ "": value }, "", value, options.reviver) : value;
    }

    /** Alias of {@link YAMLDocument.toJS}, so `JSON.stringify` works directly. */
    public toJSON(): unknown {
        return this.toJS();
    }

    /**
     * Value at `path`, or `undefined` if any segment is missing.
     *
     * This reads from the converted value rather than walking the node tree.
     * Walking nodes cannot see through an `Alias` or a merge key — both are
     * resolved by the conversion, against an anchor map that only exists when
     * the walk starts at the root — so `get("b")` on `a: &amp;x 1\nb: *x` used to
     * come back `undefined`. The conversion is memoised and dropped whenever an
     * edit changes the tree.
     */
    public getIn(path: ReadonlyArray<number | string>): unknown {
        this.#converted ??= { value: nodeToJS(this.contents) };

        let current: unknown = this.#converted.value;

        for (const segment of path) {
            if (current === null || (typeof current !== "object" && typeof current !== "string")) {
                return undefined;
            }

            current = (current as Record<string, unknown>)[segment];
        }

        return current;
    }

    /** Value of a top-level key. */
    public get(key: number | string): unknown {
        return this.getIn([key]);
    }

    /** Whether `path` resolves to something present in the document. */
    public hasIn(path: ReadonlyArray<number | string>): boolean {
        return this.getIn(path) !== undefined;
    }

    /** Whether a top-level key is present. */
    public has(key: number | string): boolean {
        return this.hasIn([key]);
    }

    /**
     * Set the value at `path`, creating any missing intermediate mappings.
     *
     * The edit is a source splice, so comments, blank lines and key order
     * elsewhere in the file survive untouched. Only block mappings can be
     * edited: a path that runs through a flow collection (`{a: 1}`) or a
     * sequence throws, because there is no unambiguous place to splice.
     */
    public setIn(path: ReadonlyArray<number | string>, value: unknown): void {
        if (path.length === 0) {
            throw new YAMLStringifyError("setIn requires a non-empty path");
        }

        const keys = path.map(String);

        // Throws now for a value that cannot be written, and not in each `toString`.
        dump(value, this.#stringifyOptions);

        this.#recordEdit(path, keys, copyValue(value));
        this.#updateContents(keys, value);
        this.#output = undefined;
    }

    /** Set a top-level key. */
    public set(key: number | string, value: unknown): void {
        this.setIn([key], value);
    }

    /** The document source with every edit applied. */
    public toString(): string {
        this.#output ??= this.#applyEdits();

        return this.#output;
    }

    /**
     * Keep an edit as data next to the source. Positions in the source stay valid
     * this way, whatever was edited before.
     */
    #recordEdit(path: ReadonlyArray<number | string>, keys: string[], value: unknown): void {
        if (!isMap(this.#root)) {
            throw new YAMLStringifyError("cannot edit a document whose root is not a mapping");
        }

        let container = this.#root;

        for (const [index, key] of keys.entries()) {
            const rest = keys.slice(index + 1);
            const entry = this.#ranges.get(container)?.find((candidate) => candidate.key === key);

            if (entry === undefined) {
                this.#addKey(container, key, rest, value, path);

                return;
            }

            const node = this.#replacements.has(entry) ? undefined : findPair(container, key)?.value;

            if (rest.length === 0 || !isMap(node)) {
                const current = this.#replacements.get(entry);

                if (rest.length > 0 && (isSeq(node) || isAlias(node) || !isPassable(current, rest))) {
                    throwNotEditable(path);
                }

                this.#replacements.set(entry, withValueAt(current, rest, value));

                return;
            }

            this.#edited.set(entry, node);
            container = node;
        }
    }

    /** Record a key that has no entry in the source, or an edit of one that was added before. */
    #addKey(container: YAMLMap, key: string, rest: string[], value: unknown, path: ReadonlyArray<number | string>): void {
        const additions = this.#additions.get(container) ?? new Map<string, unknown>();
        const current = additions.get(key);
        const isBlockMapping = this.#ranges.has(container) || this.#isEmpty;

        // A key that has no position is in a flow mapping or has the form `? key`.
        if (!isBlockMapping || (!additions.has(key) && findPair(container, key)) || !isPassable(current, rest)) {
            throwNotEditable(path);
        }

        this.#additions.set(container, additions.set(key, withValueAt(current, rest, value)));
    }

    /** Keep the parsed tree consistent with the edited text. */
    #updateContents(keys: string[], value: unknown): void {
        let cursor = isMap(this.contents) ? this.contents : new YAMLMap();

        this.contents = cursor;

        for (const [index, key] of keys.entries()) {
            const isLast = index === keys.length - 1;
            let pair = findPair(cursor, key);

            if (pair === undefined) {
                pair = new Pair(createNode(key), undefined);
                cursor.items.push(pair);
            }

            if (isLast) {
                pair.value = createNode(value);
            } else {
                const next = isMap(pair.value) ? pair.value : new YAMLMap();

                pair.value = next;
                cursor = next;
            }
        }

        this.#converted = undefined;
    }

    /** Write the source with all edits, from front to back. */
    #applyEdits(): string {
        let output = "";
        let position = 0;

        const splice: Splice = (start, end, text) => {
            output += this.#source.slice(position, start) + text;
            position = end;
        };

        const visit = (container: YAMLMap): void => {
            for (const entry of this.#ranges.get(container) ?? []) {
                const child = this.#edited.get(entry);

                if (this.#replacements.has(entry)) {
                    this.#writeReplacement(entry, splice);
                } else if (child) {
                    visit(child);
                }
            }

            const additions = this.#additions.get(container);

            if (additions) {
                this.#writeAdditions(container, additions, splice);
            }
        };

        visit(this.#root as YAMLMap);

        return output + this.#source.slice(position);
    }

    #writeReplacement(entry: MappingEntryRange, splice: Splice): void {
        // `valueStart - 1` is the colon; replacing from there covers the
        // separating space, so an inline value and a block value both land
        // correctly.
        const start = (entry.valueStart > 0 ? entry.valueStart - 1 : entry.end) + this.#offset;
        const end = Math.max(start, trimTrailingSpace(this.#source, entry.end + this.#offset));

        splice(start, end, renderValue(this.#replacements.get(entry), entry.column, this.#optionsAt(end, entry.column), this.#resolveScalar));
    }

    #writeAdditions(container: YAMLMap, additions: Map<string, unknown>, splice: Splice): void {
        let anchor: MappingEntryRange | undefined;

        for (const entry of this.#ranges.get(container) ?? []) {
            if (anchor === undefined || entry.end > anchor.end) {
                anchor = entry;
            }
        }

        const indent = anchor?.column ?? 0;
        const sourceEnd = anchor ? anchor.end + this.#offset : this.#source.length;
        const isKept = anchor !== undefined && !this.#replacements.has(anchor) && keepsLineBreaks(findPair(container, anchor.key)?.value);
        // The position behind such a value can be past the indentation of the next line.
        const at = isKept ? this.#source.lastIndexOf("\n", sourceEnd - 1) + 1 : skipTrailingComment(this.#source, trimTrailingSpace(this.#source, sourceEnd));
        const options = this.#optionsAt(at, indent);

        let text = "";

        for (const [key, value] of additions) {
            text += `\n${" ".repeat(indent)}${renderKey(key, this.#stringifyOptions, this.#resolveScalar)}:${renderValue(value, indent, options, this.#resolveScalar)}`;
        }

        // At the start of a line, the leading newline would add a blank one.
        if (at === 0 || isKept) {
            text = text.slice(1);
        }

        // Nothing follows the insert point in a file that never ended in a
        // newline, so add the one a YAML file is expected to end with.
        if (isKept || !this.#source.slice(at).includes("\n")) {
            text += "\n";
        }

        splice(at, at, text);
    }

    #optionsAt(at: number, indent: number): StringifyOptions {
        return isCommentInReach(this.#source, at, indent) ? { ...this.#stringifyOptions, ...WITHOUT_BLOCK_SCALARS } : this.#stringifyOptions;
    }
}

export { YAMLDocument };

export { type ParseOptions } from "./types";
