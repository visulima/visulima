/**
 * Copied from https://github.com/zjullion/sensitive-param-filter/blob/master/src/helpers.ts
 * The MIT License (MIT)
 *
 * Copyright (c) 2019 Alberta Motor Association
 * Copyright (c) 2024 Zach Jullion
 */
// See https://tools.ietf.org/html/rfc1738#section-2.2 and https://tools.ietf.org/html/rfc3986#section-2.2
const urlDelimiters = "#;/?:@&";
const parameterName = String.raw`[^${urlDelimiters}=\s]+=`;
// A value can hold unencoded delimiters, as in `?contact=bob@example.com`, so it goes on to the next `&`, `#`
// or space, or to where another parameter starts, as in `?next=/a?b=c`. An `=` at the end of a value is
// padding, as in `?token=ab/cd==`. Behind the first delimiter a quote ends the value, because a URL cannot
// hold one, but a URL in a JSON text is followed by one.
const urlParameterRegex = new RegExp(
    String.raw`([${urlDelimiters}]${parameterName}[^${urlDelimiters}=\s]*(?:(?![${urlDelimiters}]{1,3}${parameterName}[^=&#\s])[^#&\s"])*)`,
    "g",
);

const parseUrlParameters = (input: string): { key: string | undefined; value: string }[] => {
    const segments: { key: string | undefined; value: string }[] = [];

    let previousEndIndex = 0;

    urlParameterRegex.lastIndex = 0;

    let match = urlParameterRegex.exec(input);

    while (match !== null) {
        const { 0: text, index } = match;

        segments.push({
            key: undefined,
            value: input.slice(previousEndIndex, index + 1),
        });

        previousEndIndex = index + text.length;

        segments.push({
            key: text.slice(1, text.indexOf("=")),
            value: text.slice(text.indexOf("=") + 1),
        });

        match = urlParameterRegex.exec(input);
    }

    const lastSegment = input.slice(previousEndIndex);

    if (lastSegment.length > 0) {
        segments.push({
            key: undefined,
            value: lastSegment,
        });
    }

    return segments;
};

export default parseUrlParameters;
