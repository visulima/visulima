import type { Options } from "../types";

const wrapQuotes = (string_: string, options: Options): string => {
    const quoteChar = options.quoteStyle === "double" ? "\"" : "'";

    // The caller has already escaped every occurrence of `quoteChar` in `string_`.
    return quoteChar + string_ + quoteChar;
};

export default wrapQuotes;
