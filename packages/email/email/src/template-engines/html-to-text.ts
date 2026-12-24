// @ts-expect-error - html-to-text doesn't have type definitions
// eslint-disable-next-line import/no-extraneous-dependencies -- a devDependency on purpose: packem bundles it, see AGENTS.md
import { convert } from "html-to-text";

import EmailError from "../errors/email-error";

/**
 * Converts HTML content to plain text format.
 * @param html The HTML string to convert.
 * @param options Configuration options for the html-to-text conversion.
 * @param options.longWordSplit Options for handling long words that exceed the word wrap limit.
 * @param options.longWordSplit.forceWrapOnLimit Whether to force wrap on the limit.
 * @param options.longWordSplit.wrapCharacters Characters to use for wrapping.
 * @param options.preserveNewlines Whether to preserve newlines in the output.
 * @param options.selectors Custom selectors for formatting specific HTML elements.
 * @param options.wordwrap The word wrap limit (number of characters) or false to disable.
 * @returns The converted plain text string.
 * @throws {EmailError} When the conversion fails.
 */
const htmlToText = (
    html: string,
    options?: {
        longWordSplit?: {
            forceWrapOnLimit?: boolean;
            wrapCharacters?: string[];
        };
        preserveNewlines?: boolean;
        selectors?: {
            format?: string;
            options?: Record<string, unknown>;
            selector: string;
        }[];
        wordwrap?: number | false;
    },
): string => {
    try {
        return convert(html, {
            // The converter merges these two over its defaults and throws on an explicit `undefined`.
            ...options?.longWordSplit && { longWordSplit: options.longWordSplit },
            preserveNewlines: options?.preserveNewlines ?? false,
            ...options?.selectors && { selectors: options.selectors },
            wordwrap: options?.wordwrap ?? 80,
        });
    } catch (error) {
        throw new EmailError("html-to-text", `Failed to convert HTML to text: ${(error as Error).message}`, { cause: error });
    }
};

export default htmlToText;
