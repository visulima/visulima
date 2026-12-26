// Where a file starts in a frame: a URL without credentials, a path, or a module of Node.js.
const FILE_START = String.raw`(?:(?:blob:)?[a-z][\w+.-]*:\/\/[^\s/@]*\/|node:|\/(?!\/)|[a-z]:[/\\]|\.{1,2}\/)`;
const POSITION = String.raw`:\d+:\d+`;
// A file by its path, or by a name such as `app.js`, `REPL1` or `<anonymous>`.
const LOCATION = String.raw`(?:${FILE_START}.*|[\w.-]+\/[^\s:]*|(?!\d)[^\s@]+)${POSITION}`;

// The lines of a stack that hold only a code location. Rules such as `domain` or `time` would mask
// `app.js:10:5` in them, so they are left alone. They need the full shape of a frame, because text can
// imitate them. A line that has another shape is filtered with all rules.
const LOCATION_LINE_REGEXES = [
    // V8: `    at fn (file:1:2)`, `    at async fn [as name] (file:1:2)`, `    at fn (native)`
    new RegExp(
        String.raw`^[\t ]+at [^\s():@][^():@]* \((?:(?:address at )?${LOCATION}|eval at .*${POSITION}|native|<anonymous>|index \d+)\)$`,
        "i",
    ),
    // V8 without a function name: `    at file:1:2`
    new RegExp(String.raw`^[\t ]+at (?:async )?${LOCATION}$`, "i"),
    // Firefox and Safari: `fn@file:1:2`, `fn@file line 3 > eval:1:2`, `fn@[native code]`
    new RegExp(String.raw`^[^@:]*@(?:${FILE_START}\S*(?: line \d+ > \w+)*${POSITION}|\[native code\])$`, "i"),
    // Safari writes a frame without a function name as the URL alone. Of parameters only the ones that dev
    // servers add are accepted, because any URL at the end of a message has this shape.
    new RegExp(String.raw`^(?:blob:)?[a-z][\w+.-]*:\/\/[^\s/@]*\/[^\s?#=]*(?:\?[tv]=\w+)?${POSITION}$`, "i"),
];

// Node.js puts the place of a syntax error in front of the stack: `/srv/app.js:10`
const SYNTAX_ERROR_PLACE_REGEX = /^(?:file:\/\/)?(?:\/(?!\/)|[A-Z]:[/\\])[^\s?#=]*:\d+$/i;

// A parameter other than the ones that dev servers and bundlers add can hold a secret.
const DEV_PARAMETERS = [
    "app",
    "dev",
    "excludeSource",
    "hot",
    "index",
    "inlineSourceMap",
    "lang",
    "lazy",
    "minify",
    "modulesOnly",
    "platform",
    "runModule",
    "scoped",
    "setup",
    "sourcePaths",
    "src",
    "t",
    "ts",
    "type",
    "v",
    String.raw`(?:unstable_)?transform[\w.]*`,
].join("|");
const PARAMETER_REGEX = new RegExp(String.raw`[?&#;](?!(?:${DEV_PARAMETERS})=|id=[\da-f]{8}[&:])[^=&?#;\s]+=`);

const isLocationLine = (line: string, isFirst: boolean): boolean =>
    (LOCATION_LINE_REGEXES.some((regex) => regex.test(line)) && !PARAMETER_REGEX.test(line)) || (isFirst && SYNTAX_ERROR_PLACE_REGEX.test(line));

// For each prefix of the message, the length of its longest proper prefix that is also a suffix of it.
const failureTable = (message: string): number[] => {
    const failure = [0];

    for (let index = 1, matched = 0; index < message.length; index += 1) {
        while (matched > 0 && message[index] !== message[matched]) {
            matched = failure[matched - 1] as number;
        }

        if (message[index] === message[matched]) {
            matched += 1;
        }

        failure.push(matched);
    }

    return failure;
};

// Where the message occurs in the stack and ends a line (or the stack), in one pass, so that a
// message made of one repeated character cannot make the search quadratic.
const messageEnds = (stack: string, message: string): number[] => {
    const ends: number[] = [];

    if (message === "") {
        return ends;
    }

    const failure = failureTable(message);

    for (let index = 0, matched = 0; index < stack.length; index += 1) {
        while (matched > 0 && (matched === message.length || stack[index] !== message[matched])) {
            matched = failure[matched - 1] as number;
        }

        if (stack[index] === message[matched]) {
            matched += 1;
        }

        if (matched === message.length && (index + 1 === stack.length || stack[index + 1] === "\n")) {
            ends.push(index + 1);
        }
    }

    return ends;
};

// Lines between two locations are filtered together, so that a rule can match across them.
const filterLines = (text: string, filterText: (text: string) => string, filterLocation: (line: string) => string, isStart: boolean): string => {
    const result: string[] = [];
    let block: string[] = [];

    const flush = (): void => {
        if (block.length > 0) {
            result.push(filterText(block.join("\n")));
            block = [];
        }
    };

    for (const [index, line] of text.split("\n").entries()) {
        if (isLocationLine(line, isStart && index === 0)) {
            flush();
            result.push(filterLocation(line));
        } else {
            block.push(line);
        }
    }

    flush();

    return result.join("\n");
};

// The name in front of the message: `Error: `, `TypeError [ERR_CODE]: `.
const NAME_REGEX = /^[\w$.]+(?: \[\w+\])?: /;

// The length of the text in front of the first location, without the line break between them.
const headerLength = (stack: string): number => {
    let length = 0;

    for (const line of stack.split("\n")) {
        if (isLocationLine(line, length === 0)) {
            return Math.max(0, length - 1);
        }

        length += line.length + 1;
    }

    return stack.length;
};

/**
 * Filters the stack of an error. The message is replaced by its filtered form where the stack holds it as
 * a whole: from the start of a line, or after the name and ": ", to the end of a line. Anywhere else the
 * line is filtered whole, because cutting it could split a secret.
 * @param stack Stack as the engine wrote it.
 * @param message Message before filtering.
 * @param filteredMessage Message after filtering.
 * @param filterText Filter for the text between the code locations.
 * @param filterLocation Filter for a line that holds a code location.
 * @param hasMessageRule Whether a rule masks the message whatever it says. The header of the stack is
 * then replaced as well when it holds an earlier message.
 */
const filterStack = (stack: string, message: string, filteredMessage: string, filterText: (text: string) => string, filterLocation: (line: string) => string, hasMessageRule: boolean): string => {
    const wholeEnds = messageEnds(stack, message).filter((end) => {
        const start = end - message.length;

        return start === 0 || stack[start - 1] === "\n" || stack.slice(Math.max(0, start - 2), start) === ": ";
    });

    let output = "";
    let cursor = 0;

    if (hasMessageRule) {
        const header = headerLength(stack);

        if (header > 0) {
            // The message can hold a line that looks like a location, and then goes on behind the header.
            cursor = Math.max(header, wholeEnds.find((end) => end - message.length < header) ?? 0);

            const name = wholeEnds[0] === message.length ? "" : NAME_REGEX.exec(stack)?.[0] ?? "";

            output = filterText(name) + filteredMessage;
        }
    }

    for (const end of wholeEnds) {
        const start = end - message.length;

        if (start >= cursor) {
            output += filterLines(stack.slice(cursor, start), filterText, filterLocation, cursor === 0) + filteredMessage;
            cursor = end;
        }
    }

    return output + filterLines(stack.slice(cursor), filterText, filterLocation, cursor === 0);
};

export default filterStack;
