import { describe, expect, it } from "vitest";

import { inspect } from "../../src";

describe("strings", () => {
    it("returns string wrapped in quotes", () => {
        expect.assertions(1);

        expect(inspect("abc")).toBe("'abc'");
    });

    it("escapes single quotes", () => {
        expect.assertions(1);

        expect(inspect("ab'c")).toBe(String.raw`'ab\'c'`);
    });

    it("does not escape double quotes", () => {
        expect.assertions(1);

        expect(inspect("ab\"c")).toBe("'ab\"c'");
    });

    describe("multilineStrings", () => {
        const multiline = "line one\nline two\r\nline\tthree";

        it("escapes newlines by default and when `false`", () => {
            expect.assertions(2);

            expect(inspect(multiline)).toBe(String.raw`'line one\nline two\r\nline\tthree'`);
            expect(inspect(multiline, { multilineStrings: false })).toBe(String.raw`'line one\nline two\r\nline\tthree'`);
        });

        it("prints newlines as line breaks and still escapes other control characters", () => {
            expect.assertions(1);

            expect(inspect(multiline, { multilineStrings: true })).toBe("'line one\nline two\\r\nline\\tthree'");
        });

        it("works with `quoteStyle`", () => {
            expect.assertions(1);

            expect(inspect(multiline, { multilineStrings: true, quoteStyle: "double" })).toBe("\"line one\nline two\\r\nline\\tthree\"");
        });

        it("applies to nested strings", () => {
            expect.assertions(2);

            expect(inspect([multiline], { multilineStrings: true })).toBe("[ 'line one\nline two\\r\nline\\tthree' ]");
            expect(inspect(new Map([["a\nb", "c\nd"]]), { multilineStrings: true })).toBe("Map (1) { 'a\nb' => 'c\nd' }");
        });

        it("works with `truncate`", () => {
            expect.assertions(1);

            expect(inspect("a\nbcdef", { multilineStrings: true, truncate: 6 })).toBe("'a\nb…'");
        });
    });

    describe("quoteStyle", () => {
        it("escapes only the quote character that wraps the string", () => {
            expect.assertions(4);

            expect(inspect("\"", { quoteStyle: "single" })).toBe("'\"'");
            expect(inspect("\"", { quoteStyle: "double" })).toBe(String.raw`"\""`);
            expect(inspect("'", { quoteStyle: "single" })).toBe(String.raw`'\''`);
            expect(inspect("'", { quoteStyle: "double" })).toBe("\"'\"");
        });

        it("escapes backslashes under double quotes so they cannot cancel a quote escape", () => {
            expect.assertions(3);

            expect(inspect(String.raw`a\"b`, { quoteStyle: "double" })).toBe(String.raw`"a\\\"b"`);
            expect(inspect("a\\", { quoteStyle: "double" })).toBe(String.raw`"a\\"`);
            expect(inspect("a\\", { quoteStyle: "single" })).toBe(String.raw`'a\'`);
        });

        it("leaves backticks alone in either style", () => {
            expect.assertions(2);

            expect(inspect("`", { quoteStyle: "single" })).toBe("'`'");
            expect(inspect("`", { quoteStyle: "double" })).toBe("\"`\"");
        });

        it("escapes the wrapping quote inside nested strings", () => {
            expect.assertions(2);

            expect(inspect(["ab\"c"], { quoteStyle: "double" })).toBe(String.raw`[ "ab\"c" ]`);
            expect(inspect(new Map([["a\"b", "c'd"]]), { quoteStyle: "double" })).toBe(String.raw`Map (1) { "a\"b" => "c'd" }`);
        });
    });

    it("escapes unicode characters", () => {
        expect.assertions(1);

        expect(inspect("\u001B")).toBe(String.raw`'\u001b'`);
    });

    it("should interpolate low bytes", () => {
        expect.assertions(2);

        expect(inspect("a\r\nb")).toBe(String.raw`'a\r\nb'`);
        // eslint-disable-next-line unicorn/no-hex-escape,unicorn/escape-case
        expect(inspect("\x05! \x1f \x12")).toBe(String.raw`'\u0005! \u001f \u0012'`);
    });

    describe("truncate", () => {
        it("returns the full string representation when truncate is over string length", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 11 })).toBe("'foobarbaz'");
        });

        it("truncates strings longer than truncate (10)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 10 })).toBe("'foobarb…'");
        });

        it("truncates strings longer than truncate (9)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 9 })).toBe("'foobar…'");
        });

        it("truncates strings longer than truncate (8)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 8 })).toBe("'fooba…'");
        });

        it("truncates strings longer than truncate (7)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 7 })).toBe("'foob…'");
        });

        it("truncates strings longer than truncate (6)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 6 })).toBe("'foo…'");
        });

        it("truncates strings longer than truncate (5)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 5 })).toBe("'fo…'");
        });

        it("truncates strings longer than truncate (4)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 4 })).toBe("'f…'");
        });

        it("truncates strings longer than truncate (3)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 3 })).toBe("'…'");
        });

        it("truncates strings involving surrogate pairs longer than truncate (7)", () => {
            expect.assertions(1);

            // not '🐱🐱\ud83d…' (length 7) but '🐱🐱…' (length 6)
            expect(inspect("🐱🐱🐱", { truncate: 7 })).toBe("'🐱🐱…'");
        });

        it("truncates strings involving surrogate pairs longer than truncate (6)", () => {
            expect.assertions(1);

            expect(inspect("🐱🐱🐱", { truncate: 6 })).toBe("'🐱…'");
        });

        it("truncates strings involving surrogate pairs longer than truncate (5)", () => {
            expect.assertions(1);

            // not '🐱\ud83d…' (length 5) but '🐱…' (length 4)
            expect(inspect("🐱🐱🐱", { truncate: 5 })).toBe("'🐱…'");
        });

        it("truncates strings involving graphemes than truncate (5)", () => {
            expect.assertions(1);

            // partial support: valid string for unicode
            expect(inspect("👨‍👩‍👧‍👧", { truncate: 5 })).toBe("'👨…'");
        });

        it("disregards truncate when it cannot truncate further (2)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 2 })).toBe("'…'");
        });

        it("disregards truncate when it cannot truncate further (1)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 1 })).toBe("'…'");
        });

        it("disregards truncate when it cannot truncate further (0)", () => {
            expect.assertions(1);

            expect(inspect("foobarbaz", { truncate: 0 })).toBe("'…'");
        });
    });
});
