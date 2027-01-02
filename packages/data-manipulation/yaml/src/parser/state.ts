/*
 * Part of the hand-written, performance-sensitive parser. The file-scope
 * disables mirror `loader.ts`: a single mutable `State` cursor is threaded
 * through every function (parameter reassignment), and scanning is done with
 * `charCodeAt` against a `0` EOF sentinel.
 */
/* eslint-disable no-param-reassign */
/* eslint-disable unicorn/no-null */

/**
 * The parser's mutable cursor and the primitives that save, restore and fail on
 * it. Kept apart from the scanners and the composer so those files describe
 * grammar rather than bookkeeping; nothing here knows about YAML's syntax.
 */

import { YAMLParseError, YAMLWarning } from "../errors";
import type { ScalarStyle } from "../nodes/nodes";
import type { ScalarResolver } from "../schema/schemas";
import { selectScalarResolver } from "../schema/schemas";
import type { TagRegistry } from "../schema/tags";
import { buildTagRegistry } from "../schema/tags";
import type { LoaderOptions, ParseOptions } from "../types";
import type { CollectionBuilder } from "./collection-builder";
import { selectBuilder } from "./collection-builder";
import type { LineCounter } from "./line-counter";
import type { MappingRanges } from "./ranges";

/** The three node shapes the composer distinguishes. */
type NodeKind = "mapping" | "scalar" | "sequence";

/** The mutable parser cursor + accumulators. */
class State {
    public input: string;

    public length: number;

    public position = 0;

    public line = 0;

    public lineStart = 0;

    public lineIndent = 0;

    // Position of the first tab in the current line's leading white space, or
    // -1. Tabs are illegal as block indentation; block collections consult this
    // to reject them. Reset on every line break.
    public firstTabInLine = -1;

    // Line of a `---` marker that carried content on the same line, or -1. In
    // strict mode a block collection whose first entry sits on this line is
    // rejected (`--- a: b`). Reset once the document's top node is composed.
    public documentMarkerLine = -1;

    public documents: unknown[] = [];

    public tag: string | null = null;

    public anchor: string | null = null;

    public kind: NodeKind | null = null;

    public result: unknown = null;

    /** Read-only outside this class: write through `setAnchor`, so a failed speculation can undo it. */
    public readonly anchorMap = new Map<string, unknown>();

    /**
     * What each anchor write replaced, oldest first, so a failed speculation can
     * undo its own writes without copying the whole map up front.
     */
    readonly #anchorLog: { name: string; previous: unknown }[] = [];

    public tagMap = new Map<string, string>();

    public aliasCount = 0;

    /** How many characters the documents with aliases have so far, with every alias written out. */
    public expandedSize = 0;

    /** How many characters the keys of this document have that are made from a collection. */
    public keyTextSize = 0;

    /** Merge keys read in this document; bounded by `options.maxAliasCount` like the aliases they usually name. */
    public mergeCount = 0;

    /** Current `composeNode` recursion depth; bounded by `options.maxDepth`. */
    public depth = 0;

    /**
     * Block-mapping source spans, or `null` to skip recording them. Only
     * `parseDocument` turns this on — the plain `parse` path never pays for it.
     */
    public mappingRanges: MappingRanges | null = null;

    /**
     * Scalar resolution for the active schema. Chosen once per document so the
     * per-scalar path stays a single indirect call.
     */
    public resolveScalar: ScalarResolver;

    /**
     * The resolver the options alone imply, kept so a `%YAML` directive can be
     * undone at the next document — directives are scoped to the document that
     * declares them.
     */
    readonly #baseResolver: ScalarResolver;

    /**
     * Build a `Scalar`/`YAMLMap`/`YAMLSeq` tree instead of native values.
     * Off for `parse`, which is what keeps its single-pass path fast.
     */
    public readonly nodes: boolean;

    /**
     * How collections are accumulated, chosen once from the options so the
     * readers never re-derive it. See `collection-builder.ts`.
     */
    public readonly build: CollectionBuilder;

    /** Line-break offsets collector, when the caller supplied one. */
    public readonly lineCounter: LineCounter | undefined;

    /** Style of the scalar just read, used to annotate its node. */
    public scalarStyle: ScalarStyle | undefined = undefined;

    /** Custom scalar tags for this parse, or undefined when none were given. */
    public readonly tags: TagRegistry | undefined;

    public readonly options: LoaderOptions & Required<Pick<ParseOptions, "duplicateKeys" | "maxAliasCount" | "maxDepth" | "preventProtoPollution" | "strict">>;

    public constructor(input: string, options: LoaderOptions) {
        this.input = input;
        this.length = input.length;
        // Spread first, then apply the defaults with `??`. The other order lets a
        // key that is present but `undefined` — the shape you get from
        // `parse(src, { maxAliasCount: config.maxAliasCount })` — overwrite the
        // default, silently disabling the alias limit, the duplicate-key error,
        // strict mode and the prototype-pollution guard.
        this.options = {
            ...options,
            duplicateKeys: options.duplicateKeys ?? "error",
            maxAliasCount: options.maxAliasCount ?? 100,
            maxDepth: options.maxDepth ?? 1000,
            preventProtoPollution: options.preventProtoPollution ?? true,
            strict: options.strict ?? true,
        };
        this.#baseResolver = selectScalarResolver(this.options.schema, this.options.version, this.options.intAsBigInt);
        this.resolveScalar = this.#baseResolver;
        this.tags = buildTagRegistry(this.options.customTags);
        this.nodes = options.nodes ?? false;
        this.build = selectBuilder(this.nodes, this.options.mapAsMap);
        this.lineCounter = options.lineCounter;
    }

    /** Position in the anchor log, for `rollbackAnchors`. */
    public get anchorMark(): number {
        return this.#anchorLog.length;
    }

    /** Register an anchor. The write is logged unconditionally, so this stays branch-free. */
    public setAnchor(name: string, value: unknown): void {
        this.#anchorLog.push({ name, previous: this.anchorMap.get(name) });
        this.anchorMap.set(name, value);
    }

    /** Forget all anchors: they are scoped to one document. */
    public resetAnchors(): void {
        this.anchorMap.clear();
        this.#anchorLog.length = 0;
    }

    /** Undo every anchor write made since `mark`. */
    public rollbackAnchors(mark: number): void {
        for (const { name, previous } of this.#anchorLog.splice(mark).toReversed()) {
            // An anchor never names `undefined`, so that means "was not there".
            if (previous === undefined) {
                this.anchorMap.delete(name);
            } else {
                this.anchorMap.set(name, previous);
            }
        }
    }

    /**
     * Apply a document's `%YAML` directive to scalar resolution, so
     * `%YAML 1.1\n---\na: off` yields `false` rather than the string.
     *
     * An explicit `schema` option still wins — `selectScalarResolver` only
     * consults the version when no schema was pinned — because the caller
     * naming a schema is a stronger statement than the document naming a
     * version.
     */
    public applyVersionDirective(version: string): void {
        this.resolveScalar
            = version === "1.1" || version === "1.2"
                ? selectScalarResolver(this.options.schema, version, this.options.intAsBigInt)
                : this.#baseResolver;
    }

    /** Drop any directive-driven resolver before the next document. */
    public resetVersionDirective(): void {
        this.resolveScalar = this.#baseResolver;
    }
}

interface Snapshot {
    anchor: string | null;
    firstTabInLine: number;
    kind: NodeKind | null;
    line: number;
    lineIndent: number;
    lineStart: number;
    position: number;
    result: unknown;
    tag: string | null;
}

const snapshotState = (state: State): Snapshot => {
    return {
        anchor: state.anchor,
        firstTabInLine: state.firstTabInLine,
        kind: state.kind,
        line: state.line,
        lineIndent: state.lineIndent,
        lineStart: state.lineStart,
        position: state.position,
        result: state.result,
        tag: state.tag,
    };
};

const restoreState = (state: State, snapshot: Snapshot): void => {
    state.position = snapshot.position;
    state.line = snapshot.line;
    state.lineStart = snapshot.lineStart;
    state.lineIndent = snapshot.lineIndent;
    state.firstTabInLine = snapshot.firstTabInLine;
    state.tag = snapshot.tag;
    state.anchor = snapshot.anchor;
    state.kind = snapshot.kind;
    state.result = snapshot.result;
};

/**
 * State that a speculative parse must be able to undo, beyond the cursor that
 * `Snapshot` already covers: anchors registered by the attempt and the alias
 * and merge budgets it consumed.
 */
interface SpeculationUndo {
    aliasCount: number;
    anchorMark: number;
    cursor: Snapshot;
    mergeCount: number;
}

const beginSpeculation = (state: State): SpeculationUndo => {
    return { aliasCount: state.aliasCount, anchorMark: state.anchorMark, cursor: snapshotState(state), mergeCount: state.mergeCount };
};

const rollbackSpeculation = (state: State, undo: SpeculationUndo): void => {
    state.rollbackAnchors(undo.anchorMark);
    state.aliasCount = undo.aliasCount;
    state.mergeCount = undo.mergeCount;
    restoreState(state, undo.cursor);
};

const throwError = (state: State, message: string): never => {
    throw new YAMLParseError(
        message,
        {
            column: state.position - state.lineStart,
            line: state.line,
            position: state.position,
        },
        state.input,
    );
};

const emitWarning = (state: State, message: string): void => {
    if (state.options.onWarning) {
        state.options.onWarning(
            new YAMLWarning(
                message,
                {
                    column: state.position - state.lineStart,
                    line: state.line,
                    position: state.position,
                },
                state.input,
            ),
        );
    }
};

export type { NodeKind, Snapshot, SpeculationUndo };
export { beginSpeculation, emitWarning, restoreState, rollbackSpeculation, snapshotState, State, throwError };
