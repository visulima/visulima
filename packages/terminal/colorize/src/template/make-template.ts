/**
 * Modified copy of https://github.com/chalk/chalk-template/blob/main/index.js
 *
 * MIT License
 *
 * Copyright (c) Josh Junon
 * Copyright (c) Sindre Sorhus &lt;sindresorhus@gmail.com> (https://sindresorhus.com)
 */

import type { ColorizeType } from "../types";
import { convertHexToRgb } from "../util/convert-hex-to-rgb";
import { unescape } from "../util/unescape";

const TEMPLATE_REGEX
    // eslint-disable-next-line regexp/no-lazy-ends,regexp/no-dupe-disjunctions,sonarjs/regex-complexity
    = /\\(u(?:[a-f\d]{4}|\{[a-f\d]{1,6}\})|x[a-f\d]{2}|.)|\{(~)?(#?[\w:]+(?:\([^)]*\))?(?:\.#?[\w:]+(?:\([^)]*\))?)*)(?:[ \t]|(?=\r?\n))|(\})|((?:.|[\r\n\f])+?)/gi;
// eslint-disable-next-line regexp/optimal-lookaround-quantifier,sonarjs/regex-complexity
const STYLE_REGEX = /(?:^|\.)(?:(\w+)(?:\(([^)]*)\))?|#(?=[:a-f\d]{2,})([a-f\d]{6})?(?::([a-f\d]{6}))?)/gi;
const STRING_REGEX = /^(['"])((?:\\.|(?!\1)[^\\])*)\1$/;
// eslint-disable-next-line sonarjs/regex-complexity
const ESCAPE_REGEX = /\\(u(?:[a-f\d]{4}|\{[a-f\d]{1,6}\})|x[a-f\d]{2}|.)|([^\\])/gi;
// eslint-disable-next-line sonarjs/slow-regex
const CHUNK_SPLIT_REGEX = /\s*,\s*/;

const parseArguments = (name: string, value: string): (number | string)[] => {
    const results: (number | string)[] = [];
    const chunks = value.trim().split(CHUNK_SPLIT_REGEX);

    let matches;

    for (const chunk of chunks) {
        const number = Number(chunk);

        if (!Number.isNaN(number)) {
            results.push(number);
            // eslint-disable-next-line no-cond-assign,sonarjs/no-nested-assignment
        } else if (matches = STRING_REGEX.exec(chunk)) {
            results.push(
                (matches[2] as string).replaceAll(ESCAPE_REGEX, (_, escape, character) => {
                    if (escape) {
                        return unescape(escape as string);
                    }

                    return character as string;
                }),
            );
        } else {
            throw new Error(`Invalid template style argument: ${chunk} (in style '${name}')`);
        }
    }

    return results;
};

// eslint-disable-next-line sonarjs/use-type-alias
const parseStyle: (style: string) => (number | string | undefined)[][] = (style: string) => {
    STYLE_REGEX.lastIndex = 0;

    const results: (number | string | undefined)[][] = [];
    let matches;

    // eslint-disable-next-line no-cond-assign
    while ((matches = STYLE_REGEX.exec(style)) !== null) {
        const name = matches[1];

        if (matches[2]) {
            results.push([name, ...parseArguments(name as string, matches[2])]);
        } else if (matches[3] || matches[4]) {
            if (matches[3]) {
                results.push(["rgb", ...convertHexToRgb(matches[3])]);
            }

            if (matches[4]) {
                results.push(["bgRgb", ...convertHexToRgb(matches[4])]);
            }
        } else {
            results.push([name]);
        }
    }

    return results;
};

/**
 * The style prototype of the instance holds every color, modifier and style method as an own key;
 * `strip` is the only helper that lives on the instance itself. Inherited names such as `constructor`
 * are not styles: on a plain function they lead to the `Function` constructor.
 */
const isStyleName = (colorize: ColorizeType, name: string): boolean => name === "strip" || Object.hasOwn(Object.getPrototypeOf(colorize) as object, name);

const buildStyle = (
    colorize: ColorizeType,
    styles: {
        inverse: string | undefined;
        styles: (number | string | undefined)[][];
    }[],
) => {
    // No prototype, so that a `__proto__` name is stored as a key and rejected below.
    const enabled = Object.create(null) as Record<string, (number | string | undefined)[] | undefined>;

    for (const layer of styles) {
        for (const style of layer.styles) {
            enabled[style[0] as string] = layer.inverse ? undefined : style.slice(1);
        }
    }

    let current: ColorizeType = colorize;

    for (const [styleName, enabledStyles] of Object.entries(enabled)) {
        if (!Array.isArray(enabledStyles)) {
            continue;
        }

        if (!isStyleName(colorize, styleName) || !(styleName in current)) {
            throw new Error(`Unknown style: ${styleName}`);
        }

        // @ts-expect-error - @TODO fix types
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        current = enabledStyles.length > 0 ? current[styleName as keyof ColorizeType](...enabledStyles) : current[styleName as keyof ColorizeType];
    }

    return current;
};

// eslint-disable-next-line import/prefer-default-export -- public API uses named export
export const makeTemplate
    = (colorize: ColorizeType): (string: string) => string =>
        (string: string) => {
            const styles: {
                inverse: string | undefined;
                styles: (number | string | undefined)[][];
            }[] = [];
            const chunks: string[] = [];

            let chunk: string[] = [];

            string.replaceAll(
                TEMPLATE_REGEX,
                // @ts-expect-error - TS doesn't understand that the regex args are defined
                (
                    _: string,
                    escapeCharacter: string | undefined,
                    inverse: string | undefined,
                    style: string | undefined,
                    close: string | undefined,
                    character: string | undefined,
                ) => {
                    if (escapeCharacter) {
                        chunk.push(unescape(escapeCharacter));
                    } else if (style) {
                        const joinedChunk = chunk.join("");

                        chunk = [];
                        chunks.push(styles.length === 0 ? joinedChunk : buildStyle(colorize, styles)(joinedChunk));

                        styles.push({ inverse, styles: parseStyle(style) });
                    } else if (close) {
                        if (styles.length === 0) {
                            throw new Error("Found extraneous } in template literal");
                        }

                        chunks.push(buildStyle(colorize, styles)(chunk.join("")));
                        chunk = [];

                        styles.pop();
                    } else {
                        chunk.push(character as string);
                    }
                },
            );

            chunks.push(chunk.join(""));

            if (styles.length > 0) {
                throw new Error(`template literal is missing ${String(styles.length)} closing bracket${styles.length === 1 ? "" : "s"} (\`}\`)`);
            }

            return chunks.join("");
        };
