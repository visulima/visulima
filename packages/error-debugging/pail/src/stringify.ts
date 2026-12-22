type Replacer = ((key: string, value: unknown) => boolean | number | object | string | null) | (number | string)[] | null | undefined;

/**
 * The serializer `configure()` from `safe-stable-stringify` returns. Restated here because the
 * package's `export =` typings cannot be inlined into the published declarations.
 */
export interface Stringify {
    (value: ((...arguments_: unknown[]) => unknown) | symbol | undefined, replacer?: Replacer, space?: number | string): undefined;
    (value: unknown[] | boolean | number | object | string | null, replacer?: Replacer, space?: number | string): string;
    (value: unknown, replacer?: Replacer | ((key: string, value: unknown) => unknown), space?: number | string): string | undefined;
}
