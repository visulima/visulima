import { inspect } from "node:util";

import { describe, expect, it, vi } from "vitest";

import type { Rules } from "../../src";
import { credentialRules, piiRules, redact, standardRules, stringAnonymize } from "../../src";

// eslint-disable-next-line no-secrets/no-secrets -- fake token
const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0In0.c2lnbmF0dXJlLXNlY3JldA";

// Not in one piece, so that no scanner takes them for real ones.
const SECRET = "FAKEfake".repeat(3);
const slackToken = (...parts: string[]): string => [...parts, SECRET].join("-");
const SLACK_TOKEN = slackToken("xoxb", "1".repeat(12), "2".repeat(13));

const CARD_OR_TOKEN_MASK_REGEX = /<(?:CREDITCARD|TOKEN)>/;
const DIGIT_GROUP_REGEX = /\d{4}/;
const ADDRESS_REST_REGEX = /@|lll/;
const ADDRESS_OR_CARD_REGEX = /bob|4111/;
const LETTER_RUN_REGEX = /l{4}/;
const leftoverCardDigits = /1111|1234/;
const leftoverCardGroup = /\d{4}-\d{4}/;

describe("overlapping matches", () => {
    it("masks the part of a later match that sticks out of an earlier one", () => {
        expect.assertions(2);

        const rules = [
            { deep: true, key: "ip", pattern: String.raw`\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b` },
            { deep: true, key: "word", pattern: "1 abc" },
        ];

        expect(stringAnonymize("ip 10.0.0.1 abc end", rules)).toBe("ip <IP> end");
        expect(stringAnonymize("ip 10.0.0.1 end", rules)).toBe("ip <IP> end");
    });

    it("keeps the output when the later match lies inside the earlier one", () => {
        expect.assertions(1);

        const rules = [
            { deep: true, key: "outer", pattern: "abcdef" },
            { deep: true, key: "inner", pattern: "cd" },
            { deep: true, key: "other", pattern: "zz" },
            { deep: true, key: "other", pattern: "yy" },
        ];

        expect(stringAnonymize("abcdef zz yy", rules)).toBe("<OUTER> <OTHER> <OTHER1>");
    });
});

describe("credit card next to other numbers", () => {
    const card = "4111 1111 1111 1234";
    const prefixes = ["2024-06-10 ", "2024-06-10T10:00:00Z ", "10:30 ", "10:30:15 ", "10.0.0.1 ", "987654 ", "1234 ", "2024-06-10-"];
    const separators = [" ", "-"];

    it.each([
        ["piiRules", piiRules],
        ["standardRules", standardRules],
        ["credentialRules and piiRules", [...credentialRules, ...piiRules]],
    ])("leaves no card digit behind with %s", (_name, rules) => {
        expect.assertions(32);

        for (const prefix of prefixes) {
            for (const separator of separators) {
                const output = stringAnonymize(prefix + card.replaceAll(" ", separator), rules);

                expect(output).not.toMatch(leftoverCardDigits);
                expect(output).not.toMatch(leftoverCardGroup);
            }
        }
    });

    it("keeps the exact masking of a lone card and of a card inside text", () => {
        expect.assertions(2);

        expect(stringAnonymize("card 4111 1111 1111 1111 here", piiRules)).toBe("card <CREDITCARD> here");
        expect(stringAnonymize("4111-1111-1111-1111", piiRules)).toBe("<CREDITCARD>");
    });

    it.each(["user42 4111 1111 1111 1111", "v2-4111-1111-1111-1111", "card1 4111111111111111"])("masks a card that follows a word ending in a digit: %s", (input) => {
        expect.assertions(2);

        const output = stringAnonymize(input, piiRules);

        expect(output).not.toMatch(leftoverCardDigits);
        expect(output).toContain("<CREDITCARD>");
    });

    it("masks every one of several cards in a row", () => {
        expect.assertions(4);

        for (const rules of [piiRules, standardRules]) {
            const spaced = redact("4111 1111 1111 1111 5500 0000 0000 0004 3400 0000 0000 0009 5500 0000 0000 0004", rules);
            const dashed = redact("4111-1111-1111-1111-5500-0000-0000-0004-3400-0000-0000-0009", rules);

            expect(spaced).not.toMatch(DIGIT_GROUP_REGEX);
            expect(dashed).not.toMatch(DIGIT_GROUP_REGEX);
        }
    });

    it("stays linear on digit runs that fail to match", () => {
        expect.assertions(1);

        const start = Date.now();

        // Every run ends in a letter, so each start position scans its whole run before it fails.
        stringAnonymize(`${"1 ".repeat(12)}${"1".repeat(2000)}a `.repeat(100), piiRules.filter((rule) => typeof rule === "object" && rule.key === "creditcard"));

        expect(Date.now() - start).toBeLessThan(2000);
    });
});

describe("error objects", () => {
    it("applies the string rules to message and stack", () => {
        expect.assertions(4);

        const error = new Error(`login failed token ${JWT} card 4111111111111111`);
        const output = redact(error, standardRules);

        expect(output.message).not.toContain("eyJ");
        expect(output.message).not.toContain("4111");
        expect(output.stack).not.toContain("eyJ");
        expect(output.stack).not.toContain("4111");
    });

    it("keeps a harmless message and stack byte-identical", () => {
        expect.assertions(2);

        const error = new Error("something broke");
        const output = redact(error, credentialRules);

        expect(output.message).toBe(error.message);
        expect(output.stack).toBe(error.stack);
    });

    it("filters an enumerable message and stack instead of copying them raw", () => {
        expect.assertions(3);

        class FieldError extends Error {
            public override message = `login failed token ${JWT}`;
        }

        const error = new FieldError();

        Object.defineProperty(error, "stack", { configurable: true, enumerable: true, value: `Error: leaked ${JWT}`, writable: true });

        const output = redact(error, standardRules);

        expect(output.message).not.toContain("eyJ");
        expect(output.stack).not.toContain("eyJ");
        expect(output.stack).toBe("Error: leaked <TOKEN>");
    });

    it("coerces a message that is not a string like the Error constructor", () => {
        expect.assertions(4);

        const error = new Error("x") as Error & { message: unknown };

        error.message = undefined;

        expect(redact(error, standardRules).message).toBe("");

        error.message = 42;

        expect(redact(error, ["nothing"]).message).toBe("42");

        error.message = null;

        expect(redact(error, ["nothing"]).message).toBe("null");

        error.message = Symbol("s");

        expect(() => redact(error, ["nothing"])).not.toThrow();
    });

    it("filters an enumerable message that is an object like any other object", () => {
        expect.assertions(2);

        const withMessage = (value: unknown): Error => Object.defineProperty(new Error("x"), "message", { enumerable: true, value });

        expect(redact(withMessage({ password: "hunter2", user: "ann" }), ["password"]).message).toStrictEqual({ password: "<PASSWORD>", user: "ann" });
        expect(redact(withMessage(new URL("https://a.example/b")), ["password"]).message).toBe("https://a.example/b");
    });

    it("filters a message that is a JSON string like any other JSON string", () => {
        expect.assertions(3);

        const output = redact(new Error("{\"password\":\"hunter2\",\"user\":\"ann\"}"), ["password"]);

        expect(output.message).toBe("{\"password\":\"<PASSWORD>\",\"user\":\"ann\"}");
        expect(output.stack).not.toContain("hunter2");
        expect(redact(new Error("plain text"), ["password"]).message).toBe("plain text");
    });
});

describe("url parameter values", () => {
    it("runs the pattern rules on values whose key matches no rule", () => {
        expect.assertions(2);

        const output = redact(`GET https://api.test/cb?jwt=${JWT}&card=4111111111111111`, standardRules);

        expect(output).not.toContain("eyJ");
        expect(output).not.toContain("4111");
    });

    it("masks an address that is not encoded", () => {
        expect.assertions(3);

        const rules = piiRules.filter((rule) => typeof rule === "object" && rule.key === "email");

        expect(redact("https://api.test/cb?contact=bob@corp.com&b=1", rules)).toBe("https://api.test/cb?contact=<EMAIL>&b=1");
        expect(redact("https://api.test/cb?password=a:b@c&next=/a?token=x/y", ["password", "token"])).toBe(
            ["https://api.test/cb?password=<PASSWORD>", "next=/a?token=<TOKEN>"].join("&"),
        );
        expect(redact("https://api.test/cb?contact=bob@corp.com", standardRules)).not.toContain("bob");
    });

    it.each([
        ["contact=bob@corp.com;b=1", "contact=<EMAIL>;b=1"],
        ["contact=bob@corp.com?x=1", "contact=<EMAIL>?x=1"],
        ["contact=bob@corp.com/a=b", "contact=<EMAIL>/a=b"],
        ["token=ab/cd==&b=1", "token=<TOKEN>&b=1"],
        ["next=/a?token=xyz", "next=/a?token=<TOKEN>"],
    ])("reads a value up to the next parameter: %s", (query, expected) => {
        expect.assertions(1);

        const rules = [...piiRules.filter((rule) => typeof rule === "object" && rule.key === "email"), { key: "token", replacement: "<TOKEN>" }];

        expect(redact(`https://api.test/cb?${query}`, rules)).toBe(`https://api.test/cb?${expected}`);
    });

    it.each([
        ["next=/reset-token/hunter2 200", "next=<*TOKEN*>"],
        ["next=/reset-token/ hunter2", "next=<*TOKEN*>"],
        ["next=https://y.test/token/hunter2", "next=https<*TOKEN*>"],
        ["a=b=token-hunter2", "a=b<*TOKEN*>"],
        ["token=a/token/ hunter2", "token=<*TOKEN*>"],
        ["contact=bob@corp.com&b=1", "contact=bob@corp.com&b=1"],
    ])("applies a wildcard rule to text inside a value: %s", (query, expected) => {
        expect.assertions(1);

        expect(redact(`https://x.test/login?${query}`, ["*token*"])).toBe(`https://x.test/login?${expected}`);
    });

    it("applies the pattern rules to a value together with the text behind it", () => {
        expect.assertions(2);

        expect(redact("https://api.test/cb?card=4111 1111 1111 1111 ok", piiRules)).not.toMatch(leftoverCardDigits);
        expect(redact("https://api.test/cb?contact=bob@corp.com&hunter2", piiRules)).not.toContain("hunter2");
    });

    it.each([
        ["pin=abc;4111 1111 1111 1111 ok", "pin=<PIN> ok"],
        ["pin=4111 1111 1111 1111 ok", "pin=<PIN> ok"],
        ["pin=bob@corp.com&hunter2", "pin=<PIN>"],
        ["pin=a:b@c some text", "pin=<PIN> some text"],
        ["pin=abc 4111 1111 1111 1111", "pin=<PIN> <CREDITCARD>"],
        ["pin=bob@corp.com sent a mail to ann@corp.com today", "pin=<PIN> sent a mail to <EMAIL> today"],
        ["pin=1234567890 failed for account 2345678901 with status 500", "pin=<PIN> failed for account <BANKACC> with status 500"],
    ])("masks what a match covers behind a masked value: %s", (query, expected) => {
        expect.assertions(1);

        expect(redact(`https://x/cb?${query}`, ["pin", ...piiRules])).toBe(`https://x/cb?${expected}`);
    });

    it.each([
        ["pin=Bearer aaa/Bearer bbb", "pin=<PIN>"],
        ["q=Bearer aaa/Bearer bbb", "q=<TOKEN>"],
    ])("searches the text behind a value on its own as well: %s", (query, expected) => {
        expect.assertions(1);

        expect(redact(`https://x/cb?${query}`, ["pin", ...credentialRules])).toBe(`https://x/cb?${expected}`);
    });

    it.each([
        ["pin=abc&John x", "pin=<PIN>&<FIRSTNAME> x"],
        ["q=abc&John x", "q=abc&<FIRSTNAME> x"],
        ["q=abc&John&b=1", "q=abc&<FIRSTNAME>&b=1"],
    ])("finds a name that a scanner only knows without the value in front of it: %s", (query, expected) => {
        expect.assertions(1);

        const nlp = (input: string): { start: number; tag: string; text: string }[] => {
            if (input.startsWith("&John")) {
                return [{ start: 1, tag: "firstname", text: "John" }];
            }

            return [];
        };

        expect(redact(`https://x/cb?${query}`, ["pin", "firstname"], { nlp })).toBe(`https://x/cb?${expected}`);
    });

    it("masks a name that starts in a masked value when the scanner reports a wrong offset", () => {
        expect.assertions(1);

        const nlp = (): { start: number; tag: string; text: string }[] => [{ start: -1, tag: "firstname", text: "Mary Smith" }];

        expect(redact("https://x/cb?pin=abc:Mary Smith ok", ["pin", "firstname"], { nlp })).toBe("https://x/cb?pin=<PIN> ok");
    });

    it.each([
        ["callback https://app/cb#token_type=bearer Bearer abcdefXYZ123 sent", standardRules, "abcdefXYZ123"],
        ["https://app/cb?token=Bearer Bearer abcdefXYZ123 sent", standardRules, "abcdefXYZ123"],
        ["https://h/?x=ab:1:2:3:4:5:6:7:8 end", piiRules, ":8"],
        ["https://h/?port=80:00:1A:2B:3C:4D:5E end", piiRules, "5E"],
        ["https://h/?pin=1234 5678 9012 end", ["pin", { key: "code", pattern: String.raw`\d{4} \d{4}` }], "9012"],
        ["https://h/?q=abc /secret-1 end", [{ key: "code", pattern: String.raw`^\s*\/secret-\d` }], "secret-1"],
        ["https://h/?q=ab:x1&b=2", [{ key: "code", pattern: String.raw`(?<!b):x\d` }], "x1"],
    ] as [string, Rules, string][])("finds what the text in front of it hides: %s", (input, rules, secret) => {
        expect.assertions(2);

        const output = redact(input, rules);

        expect(output).not.toContain(secret);
        expect(output.endsWith(input.slice(-3))).toBe(true);
    });

    it("keeps two matches apart whose text and position read the same together", () => {
        expect.assertions(1);

        const first = "https://h/?q=abcdefg ";
        const input = `${first.padEnd(11 + 20)}hunter21 `.padEnd(11 + 120);

        // "hunter21" at 20 and "hunter2" at 120
        expect(redact(`${input}hunter2 end`, [{ key: "code", pattern: String.raw`hunter\d+` }])).not.toContain("hunter");
    });

    it("applies a wildcard rule behind a parameter without a value inside the value", () => {
        expect.assertions(1);

        expect(redact("https://h/?next=bob1@corp1.com==/token/hunter2 end", ["=/token*"])).not.toContain("hunter2");
    });

    it("ends a masked value at the quote behind a URL in a JSON text", () => {
        expect.assertions(1);

        expect(redact("log {\"url\":\"http://h/?password=abc\",\"status\":500,\"user\":\"bob\"} end", ["password"])).toContain("\"user\":\"bob\"} end");
    });

    it("calls a censor once for each match behind a masked value", () => {
        expect.assertions(1);

        let calls = 0;
        const counter = (): string => {
            calls += 1;

            return `#${String(calls)}`;
        };

        expect(redact("https://x/cb?pin=abc hello 4111 ok", ["pin", { deep: true, key: "card", pattern: String.raw`\d{4}`, replacement: counter }])).toBe(
            "https://x/cb?pin=<PIN> hello #1 ok",
        );
    });

    it("stays linear on a run of delimiters", () => {
        expect.assertions(1);

        const start = performance.now();

        redact(`https://api.test/cb?a=${":".repeat(200_000)}`, ["token"]);

        expect(performance.now() - start).toBeLessThan(1000);
    });

    it("leaves a harmless value alone", () => {
        expect.assertions(1);

        expect(redact("https://api.test/cb?page=abc&sort=up", credentialRules)).toBe("https://api.test/cb?page=abc&sort=up");
    });
});

describe("json strings", () => {
    const throwing = [
        {
            key: "password",
            replacement: () => {
                throw new Error("boom");
            },
        },
    ];

    it("does not hand back the raw string when a censor throws", () => {
        expect.assertions(2);

        expect(redact("{\"password\":\"hunter2\"}", throwing)).toBe("<REDACTED>");
        expect(() => redact({ password: "hunter2" }, throwing)).toThrow("boom");
    });

    it.each([
        ["fails on the value", (value: unknown) => (value as string).slice(-4)],
        ["returns a value that JSON does not know", () => 1n],
    ])("does not throw for a JSON string when a censor %s", (_, replacement) => {
        expect.assertions(1);

        expect(redact("{\"card\":4111}", [{ key: "card", replacement }])).toBe("<REDACTED>");
    });

    it("filters a JSON string with a rule whose key is not a path", () => {
        expect.assertions(2);

        expect(redact("{\"user\":\"ann\",\"mail\":\"bob@corp.com\"}", ["user[password]", ...piiRules])).toBe("{\"user\":\"ann\",\"mail\":\"<EMAIL>\"}");
        expect(redact("https://a.example/?user[password]=hunter2", ["user[password]"])).toBe("https://a.example/?user[password]=<USER[PASSWORD]>");
    });

    it("replaces a document that is nested too deep to walk", () => {
        expect.assertions(1);

        const depth = 200_000;

        expect(redact(`{"password":"hunter2","x":${"[".repeat(depth)}${"]".repeat(depth)}}`, credentialRules)).toBe("<REDACTED>");
    });
});

describe("email pattern", () => {
    it("stays linear on a long string without an address", () => {
        expect.assertions(1);

        const start = performance.now();

        redact(new Error(`Unexpected input: ${"a".repeat(100_000)}`), [...piiRules]);

        expect(performance.now() - start).toBeLessThan(2000);
    });

    it.each(["a@x.example+b@y.example", `${"l".repeat(80)}@x.example`, "a@x.example,b@y.example"])("masks %s in full", (input) => {
        expect.assertions(1);

        expect(redact(input, [...piiRules])).not.toMatch(ADDRESS_REST_REGEX);
    });
});

describe("stack frames", () => {
    it.each([
        ["text after a message that was shortened", "login failed", "Error: login failed at bob@corp.example\n    at f (/a.ts:1:2)", "Error: login failed at <EMAIL>\n    at f (/a.ts:1:2)"],
        ["a message that also occurs in a frame", "load", "init@https://cdn.example.com/app.js:10:30\nload@https://cdn.example.com/app.js:20:5", undefined],
        ["top-level frames of another engine", "x", "global code@https://cdn.example.com/app.js:20:5", undefined],
    ])("handles %s", (_, message, stack, expected) => {
        expect.assertions(1);

        const error = new Error(message);

        error.stack = stack;

        expect(redact(error, standardRules).stack).toBe(expected ?? stack);
    });

    it("keeps the frames readable under rules that match code locations", () => {
        expect.assertions(3);

        const error = new Error(`login failed for ${JWT}`);
        const frames = "\n    at login (/srv/app.example/src/auth.ts:10:15)\n    at https://cdn.example.com/app.js?v=1:10:30";

        error.stack = `Error: ${error.message}${frames}`;

        expect(redact(error, standardRules).stack).toBe(`Error: login failed for <TOKEN>${frames}`);

        error.message = "changed later";

        expect(redact(error, standardRules).stack).toBe(`Error: login failed for <TOKEN>${frames}`);

        error.stack = `no frames ${JWT}`;

        expect(redact(error, standardRules).stack).toBe("no frames <TOKEN>");
    });

    it("keeps a multi-line message that contains a frame-like line in the header", () => {
        expect.assertions(3);

        const error = new Error(`first 4111111111111111\n    at fake ${JWT}`);
        const frames = "\n    at login (/srv/app.ts:10:15)";

        error.stack = `Error: ${error.message}${frames}`;

        const output = redact(error, standardRules).stack as string;

        expect(output).not.toContain("4111");
        expect(output).not.toContain("eyJ");
        expect(output.endsWith(frames)).toBe(true);
    });

    it("filters a section appended to the stack", () => {
        expect.assertions(3);

        const error = new Error("outer");
        const frames = "\n    at login (/srv/app.ts:10:15)";

        error.stack = `Error: outer${frames}\nCaused by: Error: card 4111111111111111${frames}`;

        const output = redact(error, standardRules).stack as string;

        expect(output).not.toContain("4111");
        expect(output).toContain("Caused by: Error: card <CREDITCARD>");
        expect(output.startsWith(`Error: outer${frames}\n`)).toBe(true);
    });

    it("keeps a stack without header, as other engines write it, verbatim", () => {
        expect.assertions(1);

        const error = new Error("boom");
        const stack = "login@https://cdn.example.com/assets/app.js:10:30\n@https://cdn.example.com/assets/app.js:20:5\nforEach@[native code]";

        error.stack = stack;

        expect(redact(error, standardRules).stack).toBe(stack);
    });

    it("filters a header line that only looks like a frame of another engine", () => {
        expect.assertions(1);

        const error = new Error("boom");

        error.stack = "Error: contact bob@example.com:25";

        expect(redact(error, standardRules).stack).not.toContain("bob@example.com");
    });
});

const elapsed = (run: () => unknown): number => {
    const start = performance.now();

    run();

    return performance.now() - start;
};

describe("patterns that stay linear", () => {
    it.each([
        ["a domain chain without a valid end", `${"a.".repeat(20_000)}1`],
        ["a chain of token headers", "-eyJ".repeat(10_000)],
        ["a chain of token starts", "eyJ.".repeat(10_000)],
        ["a long run of digit groups", "1 ".repeat(20_000)],
        ["a long run of address starts", ":a@".repeat(13_000)],
        ["a long run of url starts", "://a:".repeat(8000)],
        ["a long run of url passwords", "://a:=@".repeat(5700)],
    ])("handles %s of 40 KB quickly", (_, input) => {
        expect.assertions(3);

        expect(elapsed(() => redact(input, [...credentialRules, ...piiRules]))).toBeLessThan(1000);
        expect(elapsed(() => redact(new Error(input), standardRules))).toBeLessThan(1500);
        expect(elapsed(() => redact(`https://x.example/?a=${input}`, standardRules))).toBeLessThan(1500);
    });

    it("reads a long domain chain in full when it starts at its beginning", () => {
        expect.assertions(2);

        expect(redact(`${"x.".repeat(300)}com`, [...piiRules])).toBe("<DOMAIN>");
        expect(redact(`${"x".repeat(70)}.a.example.com`, [...piiRules])).toBe(`${"x".repeat(70)}.<DOMAIN>`);
    });

    it("reads a long token header in full when it starts at its beginning", () => {
        expect.assertions(2);

        expect(redact(`eyJ${"a".repeat(600)}.b.c`, credentialRules)).toBe("<TOKEN>");
        expect(redact(`a-${JWT}`, credentialRules)).toBe("a-<TOKEN>");
    });

    it("masks a local part of up to 256 characters after another address", () => {
        expect.assertions(2);

        const email = piiRules.filter((rule) => rule.key === "email");

        expect(redact(`alice@corp.com-${"l".repeat(80)}@corp.com`, email)).not.toMatch(LETTER_RUN_REGEX);
        expect(redact(`alice@corp.com-${"l".repeat(250)}@corp.com`, email)).not.toMatch(LETTER_RUN_REGEX);
    });

    it("does not throw on a URL password with very many parameters behind it", () => {
        expect.assertions(1);

        expect(redact(`https://u:p=1@h${";a==".repeat(250_000)}`, credentialRules).slice(0, 30)).toBe("https://u<BASIC_AUTH>@h;a==;a=");
    });

    it("does not throw on a number of millions of digits", () => {
        expect.assertions(2);

        const creditcard = piiRules.filter((rule) => rule.key === "creditcard");

        expect(() => redact("1".repeat(6_000_000), creditcard)).not.toThrow();
        expect(() => redact("1 ".repeat(1_000_000), creditcard)).not.toThrow();
    });
});

describe("stack lines", () => {
    const frames = [
        "    at Object.<anonymous> (/Users/jane/projects/my-app/src/server/handlers/auth.ts:10:15)",
        "    at async Promise.all (index 0)",
        "    at new Foo (file:///srv/app.example/src/auth.ts:10:15)",
        "    at https://cdn.example.com/app.js?v=1:10:30",
        "    at Module._compile (node:internal/modules/cjs/loader:1554:14)",
        "    at eval (eval at <anonymous> (http://localhost:3000/main.js:1:1), <anonymous>:1:1)",
        "    at http://localhost:5173/src/main.ts?t=1700000:1234:56",
        String.raw`    at f (C:\Users\jane\app\src\auth.ts:10:15)`,
        "    at /home/runner/work/project/project/node_modules/.pnpm/vitest@3.2.4/node_modules/vitest/dist/chunks/runtime.js:98:5",
        "    at webpack-internal:///./src/pages/index.tsx:42:13",
        "    at f (/srv/app.example/src/auth.ts:10:15)",
        "login@https://cdn.example.com/assets/app.js:10:30",
        "@http://127.0.0.1:8080/static/js/main.chunk.js:123:45",
        "forEach@[native code]",
        "promise callback*init@https://example.com/a.js:5:3",
        "global code@http://localhost:3000/_next/static/chunks/main.js:1:2",
        "module code@file:///srv/app.example/a.mjs:3:4",
    ];

    it.each(frames)("keeps %s byte-identical", (frame) => {
        expect.assertions(1);

        const error = new Error("boom");

        error.stack = `Error: boom\n${frame}`;

        expect(redact(error, standardRules).stack).toBe(`Error: boom\n${frame}`);
    });

    it.each([
        ["a connection string", `    at ${["postgres:", "//admin:hunter2@db.internal:5432"].join("")}`, "hunter2"],
        ["a card number", "    at pay 4111111111111111", "4111"],
        ["a token", `    at login (${JWT})`, "eyJ"],
        ["an address", "login@bob@corp.example:25", "bob@"],
    ])("masks %s in a line that only looks like a frame", (_, line, secret) => {
        expect.assertions(1);

        const error = new Error("boom");

        error.stack = `Error: boom\n${line}\n    at f (/a.ts:1:2)`;

        expect(redact(error, standardRules).stack).not.toContain(secret);
    });

    it("filters the whole line when the message ends inside it", () => {
        expect.assertions(2);

        const error = new Error(`login failed for ${JWT}`);

        error.stack = `Error: ${error.message}\n    at f (/a.ts:1:2)`;
        error.message = `login failed for ${JWT.slice(0, 30)}`;

        const { stack } = redact(error, standardRules);

        expect(stack).not.toContain("c2lnbmF0dXJl");
        expect(stack).toBe("Error: login failed for <TOKEN>\n    at f (/a.ts:1:2)");
    });

    it("replaces every occurrence of the message that ends a line", () => {
        expect.assertions(1);

        const error = new Error(`card 4111111111111111`);
        const frame = "\n    at f (/a.ts:1:2)";

        error.stack = `Error: ${error.message}${frame}\nCaused by: Error: ${error.message}${frame}\nlast: ${error.message}`;

        expect(redact(error, standardRules).stack).toBe(`Error: card <CREDITCARD>${frame}\nCaused by: Error: card <CREDITCARD>${frame}\nlast: card <CREDITCARD>`);
    });

    it("stays linear for a long repeating message", () => {
        expect.assertions(1);

        const error = new Error("a".repeat(20_000));

        error.stack = "a".repeat(40_000);

        expect(elapsed(() => redact(error, standardRules))).toBeLessThan(1500);
    });
});

describe("jwt pattern", () => {
    it.each([600, 20_000])("masks a token with a header of %d characters after a dash", (length) => {
        expect.assertions(1);

        const header = `eyJ${"x5c-".repeat(length / 4)}`;

        expect(redact(`session-${header}.payload.signature end`, [...credentialRules])).toBe("session-<TOKEN> end");
    });

    it("masks a token behind another run that only starts like one", () => {
        expect.assertions(1);

        expect(redact("a-eyJb-eyJhbGci.eyJzdWIi.c2ln", [...credentialRules])).toBe("a-<TOKEN>");
    });
});

describe("stack locations", () => {
    const filterStackOf = (message: string, stack: string, rules = standardRules): string | undefined => {
        const error = new Error(message);

        error.stack = stack;

        return redact(error, rules).stack;
    };

    it.each([
        "    at pay (/var/www/app/releases/20240610123456/dist/server.js:10:15)",
        "    at main.ts?t=1718000000000:12:34",
        // eslint-disable-next-line no-secrets/no-secrets -- a hashed file name
        "    at refreshToken (https://cdn.example.com/chunks/0123456789abcdef0123456789abcdef.js:1:200)",
        "    at new Promise (<anonymous>)",
        "    at async Promise.all (index 0)",
        "checkPassword@https://cdn.example.com/app.js:1:200",
        "login@https://example.com/app.js line 10 > eval:1:5",
    ])("keeps the frame %s", (frame) => {
        expect.assertions(1);

        expect(filterStackOf("x", `Error: x\n${frame}`, [...standardRules, "*token*", "*password*"])).toBe(`Error: x\n${frame}`);
    });

    it.each(["/srv/app/src/index.js:10", "file:///srv/app/src/config.mjs:3", String.raw`C:\app\index.js:10`])("keeps the place of a syntax error: %s", (place) => {
        expect.assertions(1);

        const stack = `${place}\nconst = 1;\n      ^\n\nSyntaxError: Unexpected token\n    at compile (node:vm:117:7)`;

        expect(filterStackOf("Unexpected token", stack)).toBe(stack);
    });

    it.each(["    at row 3: 4111 1111 1111 1111", "    at 4111111111111111", `x@${JWT}`])("masks text that only looks like a frame: %s", (line) => {
        expect.assertions(1);

        expect(filterStackOf("x", `Error: x\n${line}`)).toMatch(CARD_OR_TOKEN_MASK_REGEX);
    });

    it.each([
        ["    at login (/srv/bob@corp.com/app.js:10:15)", "    at login (/srv/<EMAIL>/app.js:10:15)"],
        [`    at https://cdn.example.com/${JWT}/app.js:10:15`, "    at https://cdn.example.com/<TOKEN>/app.js:10:15"],
        ["load@https://cdn.example.com/4111-1111-1111-1111/a.js:1:2", "load@https://cdn.example.com/<CREDITCARD>/a.js:1:2"],
        ["    at pay (/srv/378282246310005/a.js:1:2)", "    at pay (/srv/<CREDITCARD>/a.js:1:2)"],
        [`    at f (/srv/${["AKIA", "IOSFODNN7EXAMPLE"].join("")}/a.js:1:2)`, "    at f (/srv/<AWSID>/a.js:1:2)"],
        ["    at f (/srv/card-4111111111111111/a.js:1:2)", "    at f (/srv/card-<CREDITCARD>/a.js:1:2)"],
        ["    at f (/srv/App 1 378282246310005/a.js:1:2)", "    at f (/srv/App 1 <CREDITCARD>/a.js:1:2)"],
        ["    at f (/srv/30569309025904/3530111333300000/a.js:1:2)", "    at f (/srv/<CREDITCARD>/<CREDITCARD1>/a.js:1:2)"],
        ["    at f (/srv/bob@corp.com.js:1:2)", "    at f (/srv/<EMAIL>:1:2)"],
        ["    at f (/srv/bob@corp.com+backup/a.js:1:2)", "    at f (/srv/<EMAIL>+backup/a.js:1:2)"],
        ["    at f (/srv/bob@brand.page/a.js:1:2)", "    at f (/srv/<EMAIL>/a.js:1:2)"],
        ["    at f (/srv/bob@corp.com-2024.json:1:2)", "    at f (/srv/<EMAIL>:1:2)"],
        ["    at f (/srv/3056 930902 5904/a.js:1:2)", "    at f (/srv/<CREDITCARD>/a.js:1:2)"],
        ["    at f (/srv/4222 2222 2222 2/a.js:1:2)", "    at f (/srv/<CREDITCARD>/a.js:1:2)"],
        ["    at f (/srv/4111-1111 1111-1111/a.js:1:2)", "    at f (/srv/<CREDITCARD>/a.js:1:2)"],
        ["    at f (/srv/bob_@corp.com+backup/a.js:1:2)", "    at f (/srv/<EMAIL>+backup/a.js:1:2)"],
        ["    at f (/srv/bob@corp.dev/a.js:1:2)", "    at f (/srv/<EMAIL>/a.js:1:2)"],
        ["    at f (/srv/bob@brand.map/a.js:1:2)", "    at f (/srv/<EMAIL>/a.js:1:2)"],
        ["    at f (/srv/bob@corp.native/a.js:1:2)", "    at f (/srv/<EMAIL>/a.js:1:2)"],
        ["    at f (/srv/bob@brand.style.json:1:2)", "    at f (/srv/<EMAIL>:1:2)"],
        ["    at f (/srv/bob@corp.windows.ts:1:2)", "    at f (/srv/<EMAIL>:1:2)"],
        ["    at f (/srv/bob@corp.service.map:1:2)", "    at f (/srv/<EMAIL>:1:2)"],
        [`    at f (/srv/${SLACK_TOKEN}/a.js:1:2)`, "    at f (/srv/<TOKEN>/a.js:1:2)"],
    ])("masks only the secret in the location %s", (line, expected) => {
        expect.assertions(1);

        expect(filterStackOf("x", `Error: x\n${line}`)).toBe(`Error: x\n${expected}`);
    });

    it.each([
        "    at f (/srv/node_modules/.pnpm/name@1.0.0-rc.next/node_modules/name/a.js:1:2)",
        "    at f (/srv/assets/icons@2x.js:1:2)",
        "    at f (/srv/assets/icons@2x.min.js.map:1:2)",
        "    at f (/srv/src/Button@mobile.astro:1:2)",
        "    at f (/srv/chunks/page@home.svelte-DwpK2x.js:1:2)",
        "    at f (/srv/chunks/icons@2x.3f2a1b.js:1:2)",
        "    at f (/srv/src/Button@mobile.test.tsx:1:2)",
        "    at f (/srv/src/shop@modal.page.tsx:1:2)",
        "    at f (/srv/src/Button@mobile.native.tsx:1:2)",
        "    at f (/srv/vite@next.config.ts:1:2)",
        "    at f (/srv/node_modules/.pnpm/a@1.0.0_patch_hash=0abc_@bomb.sh+tab@0.0.24/a.js:1:2)",
        // eslint-disable-next-line no-secrets/no-secrets -- a folder of pnpm
        "    at f (/srv/node_modules/.pnpm/a@file+packages+a_@bomb.sh+tab@0.0.24/a.js:1:2)",
        "    at f (/srv/node_modules/.pnpm/a@1.0.0-rc.1_@bomb.sh+tab@0.0.24/a.js:1:2)",
        "    at f (/srv/node_modules/.pnpm/@scope+a@4.0.3_@bomb.sh+tab@0.0.24/a.js:1:2)",
        "    at f (/srv/.pnpm/a@git@host.example+org/a.js:1:2)",
        "    at f (/srv/deno/oak@v12.6.1-rc.next/a.js:1:2)",
        "    at f (/srv/eyjafjord.config.ts:1:2)",
        "    at f (/srv/releases/20240610123456/1718000000000/1718000000000000/a.js:1:2)",
        "    at f (/srv/4111111111111112/a.js:1:2)",
        "    at f (/srv/builds/4111111111111111111111/a.js:1:2)",
    ])("keeps what only resembles a secret in the location %s", (line) => {
        expect.assertions(1);

        expect(filterStackOf("x", `Error: x\n${line}`)).toBe(`Error: x\n${line}`);
    });

    it("uses the first of two rules for the same secret, as in other text", () => {
        expect.assertions(1);

        const cardRule = piiRules.find((rule) => typeof rule === "object" && rule.key === "creditcard") as { key: string; pattern: string };
        const stack = "Error: x\n    at f (/srv/4111111111111111/a.js:1:2)";

        expect(filterStackOf("x", stack, [{ ...cardRule, deep: true, key: "mine", replacement: "OWN" }, ...piiRules])).toBe(stack.replace("4111111111111111", "OWN"));
    });

    it("does not fail for a line with very many secrets", () => {
        expect.assertions(1);

        const line = `    at f (/srv/${"4111111111111111/".repeat(300_000)}a.js:1:2)`;

        expect(filterStackOf("x", `Error: x\n${line}`)).not.toContain("4111");
    });

    it("applies only configured rules to a location, with their replacement", () => {
        expect.assertions(3);

        const line = "    at login (/srv/bob@corp.com/app.js:10:15)";
        const stack = `Error: x\n${line}`;
        const emailRule = piiRules.find((rule) => typeof rule === "object" && rule.key === "email") as { key: string; pattern: string };
        const emailRules: Rules = [{ ...emailRule, deep: true, replacement: () => "[mail]" }];
        const error = new Error("x");

        error.stack = stack;

        expect(filterStackOf("x", stack, credentialRules)).toBe(stack);
        expect(filterStackOf("x", stack, emailRules)).toBe("Error: x\n    at login (/srv/[mail]/app.js:10:15)");
        expect(redact(error, standardRules, { exclude: ["email"] }).stack).toBe(stack);
    });

    it("does not cut a secret where the message starts in the middle of it", () => {
        expect.assertions(1);

        expect(filterStackOf("1111 1111", "Error: card 4111 1111 1111 1111")).toBe("Error: card <CREDITCARD>");
    });

    it.each([["error.message"], [{ key: "error.message", remove: true }], [{ key: "error.message", replacement: () => "<X>" }]])(
        "applies a dotted rule for the message to the stack: %j",
        (rule) => {
            expect.assertions(3);

            const { error } = redact({ error: new Error("login with hunter2") }, [rule]);
            const { a } = redact({ a: { error: new Error("login with hunter2") } }, [rule]);

            expect(`${error.message} ${error.stack ?? ""}`).not.toContain("hunter2");
            expect(error.stack).toContain("\n    at ");
            expect(`${a.error.message} ${a.error.stack ?? ""}`).not.toContain("hunter2");
        },
    );

    it.each([
        "Caused by: Error: login bob@corp.com card 4111111111111111: connect ECONNREFUSED ::1:5432",
        "bob@corp.com logged in at 10:20:30",
        "  at card 4111111111111111 on 10:20:30",
        "https://api.test/cb?card=4111111111111111&at=10:20:30",
        "/login?card=4111111111111111&at=10:30",
        "/pay?card=4111111111111111:5",
        "    at f (https://api.test/cb?card=4111111111111111:10:20)",
        "    at f (https://api.test/cb#card=4111111111111111:10:20)",
        "    at f (https://api.test/cb?v=1;card=4111111111111111:10:20)",
        "card 4111111111111111@https://shop.test/pay at 10:20:30",
        "//admin:4111111111111111@db.internal:5432",
        ["https://admin:4111111111111111", "cdn.example.com/app.js:1:2"].join("@"),
    ])("masks text that ends like a location: %s", (line) => {
        expect.assertions(1);

        expect(filterStackOf("outer", `Error: outer\n    at f (/a.ts:1:2)\n${line}\n    at f (/a.ts:1:2)`)).not.toMatch(ADDRESS_OR_CARD_REGEX);
    });

    it.each([
        "https://cdn.example.com/app.js:10:30",
        "http://localhost:8000/node_modules/chai/chai.js:239:31",
        "global code@https://cdn.example.com/app.js:1:2",
        "async*load@webpack-internal:///./src/a.ts:3:4",
        "    at Object.<anonymous> (/Users/My Name/app/a.js:1:2)",
        "    at eval (eval at <anonymous> (file:///srv/a.js:1:2), <anonymous>:1:1)",
        "    at get value [as value] (node:internal/util:1:2)",
        "    at /srv/node_modules/.pnpm/@scope+a@1.2.3/a.js:1:2",
        "    at fn (address at index.android.bundle:1:1234)",
        "    at my handler (/srv/app.js:10:20)",
        "    at fn (node_modules/@scope/x/a.js:10:30)",
        "fn@blob:https://cdn.example.com/1111-2222:1:2",
        "http://localhost:5173/src/a.ts?t=1700000000000:10:30",
        // eslint-disable-next-line no-secrets/no-secrets -- the parameters of a dev server
        "    at Foo (http://localhost:8081/index.bundle//&platform=ios&dev=true&hot=false&transform.engine=hermes&app=com.app:123456:25)",
        "    at setup (webpack-internal:///./src/App.vue?vue&type=script&setup=true&lang=js:10:25)",
        "    at render (webpack-internal:///./src/App.vue?vue&type=template&id=7ba5bd90:10:25)",
        "    at Page (http://localhost:3000/_next/static/chunks/app/page.js?ts=1712:10:5)",
    ])("keeps the location %s", (line) => {
        expect.assertions(1);

        expect(filterStackOf("outer", `Error: outer\n${line}`)).toBe(`Error: outer\n${line}`);
    });

    it.each([["message"], ["error.message"]])("applies the rule %s to the message of an earlier stack", (rule) => {
        expect.assertions(1);

        const error = new Error("Failed: hunter2");

        error.stack = "Error: hunter2\n    at f (/a.ts:1:2)";

        const output = rule === "message" ? redact(error, [rule]) : redact({ error }, [rule]).error;

        expect(output.stack).toBe(`Error: <${rule.toUpperCase()}>\n    at f (/a.ts:1:2)`);
    });

    it("filters the stack once when a dotted rule applies as well", () => {
        expect.assertions(1);

        const error = new Error("boom");

        error.stack = "Error: boom\n    at f (/a.ts:1:2)\nCaused by: secret1";

        const rules = ["error.message", { deep: true, key: "secret", pattern: String.raw`secret\d`, replacement: (value: unknown) => `[${String(value)}]` }];

        expect(redact({ error }, rules).error.stack).toBe("Error: <ERROR.MESSAGE>\n    at f (/a.ts:1:2)\nCaused by: [secret1]");
    });

    it.each([
        ["timeout", "Error: user hunter2: timeout\n    at f (/a.ts:1:2)", "Error: <MESSAGE>\n    at f (/a.ts:1:2)"],
        [
            "fetch failed",
            "Error: hunter2\n    at f (/a.ts:1:2)\nCaused by: Error: fetch failed",
            "Error: <MESSAGE>\n    at f (/a.ts:1:2)\nCaused by: Error: <MESSAGE>",
        ],
        ["bad", "TypeError [ERR_X]: bad\n    at f (/a.ts:1:2)", "TypeError [ERR_X]: <MESSAGE>\n    at f (/a.ts:1:2)"],
        ["a\n    at f (/b.ts:1:2)\nhunter2", "Error: a\n    at f (/b.ts:1:2)\nhunter2\n    at g (/a.ts:1:2)", "Error: <MESSAGE>\n    at g (/a.ts:1:2)"],
        ["hunter2", "fn@https://x.example/a.js:1:2\n", "fn@https://x.example/a.js:1:2\n"],
        ["hunter2: bad", "hunter2: bad\n    at f (/a.ts:1:2)", "<MESSAGE>\n    at f (/a.ts:1:2)"],
        ["login failed", "Error: login failed\nuser hunter2\n    at f (/a.ts:1:2)", "Error: <MESSAGE>\n    at f (/a.ts:1:2)"],
    ])("masks the whole header under a rule for the message: %j", (message, stack, expected) => {
        expect.assertions(1);

        expect(filterStackOf(message, stack, ["message"])).toBe(expected);
    });

    it("keeps the masks of the first place when a second place has other rules", () => {
        expect.assertions(1);

        const error = new Error("boom");

        error.stack = "Error: boom\n    at f (/a.ts:1:2)\nCaused by: hunter2";

        const output = redact({ a: { error }, b: { error, secret: "x" } }, [{ key: "secret", pattern: String.raw`hunter\d` }, "error.message"]);

        expect(output.a.error.stack).toBe("Error: <ERROR.MESSAGE>\n    at f (/a.ts:1:2)\nCaused by: <SECRET>");
    });

    it("does not add a name that the stack does not hold", () => {
        expect.assertions(1);

        const error = Object.assign(new Error("new"), { name: "hunter2" });

        error.stack = "Error: old\n    at f (/a.ts:1:2)";

        expect(redact({ error }, ["error.message", "error.name"]).error.stack).toBe("Error: <ERROR.MESSAGE>\n    at f (/a.ts:1:2)");
    });

    describe("rules for the stack", () => {
        const secretError = (): Error => new Error("hunter2");

        it.each([
            [["stack"], "<STACK>"],
            [[{ key: "stack", remove: true }], undefined],
            [[{ key: "stack", replacement: () => "censored" }], "censored"],
            [[{ deep: true, key: "stack" }], "<STACK>"],
            [[{ key: "*stack*" }], "<*STACK*>"],
            [["message", "stack"], "<STACK>"],
            [["stack", "message"], "<STACK>"],
            [[{ key: "stack", remove: true }, "message"], undefined],
        ])("applies %j", (rules, expected) => {
            expect.assertions(1);

            expect(redact(secretError(), rules as Rules).stack).toBe(expected);
        });

        it.each([
            [["error.stack"], "<ERROR.STACK>"],
            [["error.stack", "error.message"], "<ERROR.STACK>"],
            [["error.message", "error.stack"], "<ERROR.STACK>"],
            [[{ key: "error.stack", remove: true }, "error.message"], undefined],
            [[{ deep: true, key: "stack" }, "error.message"], "<STACK>"],
        ])("applies %j to an error in a property and in a cause", (rules, expected) => {
            expect.assertions(2);

            expect(redact({ error: secretError() }, rules as Rules).error.stack).toBe(expected);

            // Only an enumerable cause is copied. A deep rule needs no path.
            const outer = Object.assign(new Error("outer"), { cause: { error: secretError() } });
            const causeRules = rules.map((rule) => {
                if (typeof rule === "string") {
                    return { key: `cause.${rule}`, replacement: `<${rule.toUpperCase()}>` };
                }

                return "deep" in rule ? rule : { ...rule, key: `cause.${rule.key}` };
            });

            expect(redact(outer, causeRules).cause.error.stack).toBe(expected);
        });

        it("applies a rule that reaches the stack through a circular reference", () => {
            expect.assertions(1);

            const error = Object.assign(new Error("hunter2"), { self: undefined });

            error.self = error;

            expect(redact(error, ["self.stack", "self.message"]).stack).toBe("<SELF.STACK>");
        });
    });

    it("filters a stack that is not a string", () => {
        expect.assertions(1);

        const error = Object.assign(new Error("boom"), { stack: { password: "hunter2" } as unknown as string });

        expect(redact(error, ["password"]).stack).toStrictEqual({ password: "<PASSWORD>" });
    });

    it("applies a rule that matches across lines between two stack locations", () => {
        expect.assertions(1);

        const stack = "Error: changed BEGIN\nabcd\nEND\n    at f (/a.ts:1:2)\nCaused by: BEGIN\nefgh\nEND\n    at g (/b.ts:3:4)";

        expect(filterStackOf("original", stack, [{ deep: true, key: "block", pattern: String.raw`BEGIN\n[a-z\n]+END` }])).toBe(
            "Error: changed <BLOCK>\n    at f (/a.ts:1:2)\nCaused by: <BLOCK>\n    at g (/b.ts:3:4)",
        );
    });

    it.each([["message"], [{ deep: true, key: "message" }], [{ key: "*message*" }], [{ key: "message", remove: true }]])("applies a rule for the message to the stack: %j", (rule) => {
        expect.assertions(1);

        const error = redact(new Error("hunter2"), [rule as string]);

        expect(`${error.message} ${error.stack ?? ""}`).not.toContain("hunter2");
    });
});

describe("tokens", () => {
    it.each([
        ["bot", SLACK_TOKEN],
        ["user", slackToken("xoxp", "1".repeat(12), "2".repeat(12), "3".repeat(13))],
        ["workspace", slackToken("xoxa", "2", "1".repeat(12), "2".repeat(12))],
        ["short", slackToken("xoxb")],
        ["refresh", slackToken("xoxe", "1") + SECRET.repeat(5)],
        ["rotated", `xoxe.${slackToken("xoxp", "1")}${SECRET.repeat(5)}`],
        ["client", slackToken("xoxc", "1".repeat(12), "2".repeat(12))],
        ["cookie", `${slackToken("xoxd")}%2F${SECRET}%3D`],
        ["app", slackToken("xapp", "1", "A0123456789", "1".repeat(13))],
        ["workflow", slackToken("xwfp", "1".repeat(12))],
    ])("masks a Slack token in full: %s", (_name, token) => {
        expect.assertions(4);

        expect(redact(`login with ${token} failed`, credentialRules)).toBe("login with <TOKEN> failed");
        expect(redact(`https://a.test/cb?x=${token}&b=1`, credentialRules)).toBe("https://a.test/cb?x=<TOKEN>&b=1");
        expect(redact(`id_${token}_x`, credentialRules)).not.toContain("FAKE");
        expect(redact({ note: token }, standardRules)).toStrictEqual({ note: "<TOKEN>" });
    });

    it.each(["foxtrot xoxo-gossip-girl-forever", "xapp-component-library"])("keeps a text that only resembles a Slack token: %s", (text) => {
        expect.assertions(1);

        expect(redact(text, credentialRules)).toBe(text);
    });

    it.each([`Bearer 12|${SECRET}`, `Bearer  ${SECRET}`, `Bearer abc:${SECRET}`, `Bearer abc%2F${SECRET}`, `Bearer a|b=Bearer ${SECRET}`])("masks a bearer token in full: %s", (text) => {
        expect.assertions(2);

        expect(redact(`login with ${text} failed`, credentialRules)).toBe("login with <TOKEN> failed");
        expect(redact(JSON.stringify({ header: text }), credentialRules)).toBe("{\"header\":\"<TOKEN>\"}");
    });

    it.each(["WWW-Authenticate: Bearer\r\nSet-Cookie: a=b", "missing Bearer\n    at handler (/srv/a.js:1:2)"])("keeps the line behind a bare Bearer: %j", (text) => {
        expect.assertions(1);

        expect(redact(text, credentialRules)).toBe(text);
    });

    it.each(["xoxb-", "xoxd-", "Bearer "])("masks a very long token: %s", (start) => {
        expect.assertions(2);

        const token = start + "a".repeat(9 * 2 ** 20);
        const error = new Error("x");

        error.stack = `Error: x\n    at f (/srv/${token}/a.js:1:2)`;

        expect(redact(token, credentialRules)).toBe("<TOKEN>");
        expect(() => redact(error, credentialRules)).not.toThrow();
    });

    it.each(["/", "+"])("masks an AWS secret key with a %s at its start or end", (character) => {
        expect.assertions(2);

        const key = "FAKEfake123".repeat(4).slice(0, 39);

        expect(redact(`key ${character}${key} used`, credentialRules)).toBe("key <AWSKEY> used");
        expect(redact(`key ${key}${character} used`, credentialRules)).toBe("key <AWSKEY> used");
    });

    it.each(["constructor", "__proto__"])("masks matches of a rule with the key %s", (key) => {
        expect.assertions(2);

        const rules: Rules = [{ deep: true, key, pattern: "secret-[a-z]+" }];

        expect(redact("secret-a, secret-b and secret-a", rules)).toBe(`<${key.toUpperCase()}>, <${key.toUpperCase()}1> and <${key.toUpperCase()}>`);

        const email = piiRules.find((rule) => typeof rule === "object" && rule.key === "email") as { pattern: string };
        const error = new Error("x");

        error.stack = "Error: x\n    at f (/srv/bob@corp.com/a.js:1:2)";

        expect(redact(error, [{ deep: true, key, pattern: email.pattern }]).stack).toBe(`Error: x\n    at f (/srv/<${key.toUpperCase()}>/a.js:1:2)`);
    });
});

describe("objects at several places", () => {
    const boss = () => {
        return { name: "boss", password: "hunter2" };
    };

    it.each([
        ["first behind an object with the same key", (x: object) => [{ manager: x, password: "a" }, x], ["password"]],
        ["first at a place without a match", (x: object) => { return { audit: x, req: { staff: x } }; }, ["*staff.password"]],
        ["in arrays", (x: object) => { return { list: [x], owner: [{ password: "a", sub: [x] }, x] }; }, ["password"]],
        ["in a Map", (x: object) => new Map([["a", { password: "a", x }], ["b", x]]), ["password"]],
        ["as the key of a Map", (x: object) => [{ password: "a", x }, new Map([[x, 1]])], ["password"]],
        ["in a Set", (x: object) => [{ password: "a", x }, new Set([x])], ["password"]],
        ["on an error", (x: object) => [{ password: "a", x }, Object.assign(new Error("e"), { details: x })], ["password"]],
        ["with a dotted key in another case", (x: object) => { return { audit: x, Staff: x }; }, ["staff.password"]],
        ["with a rule that removes", (x: object) => [{ password: "a", x }, x], [{ key: "password", remove: true }]],
        ["with a censor", (x: object) => [{ password: "a", x }, x], [{ key: "password", replacement: () => "***" }]],
    ] as [string, (x: object) => object, Rules][])("masks them at every place: %s", (_name, create, rules) => {
        expect.assertions(1);

        const shared = { name: "boss", password: "hunter2" };

        expect(inspect(redact(create(shared), rules), { depth: 9 })).not.toContain("hunter2");
    });

    it("masks a JSON string in them with the rules of every place", () => {
        expect.assertions(1);

        const shared = { body: JSON.stringify({ pin: "hunter2" }) };

        expect(redact({ audit: shared, user: shared }, ["*user.body.pin"])).toStrictEqual({
            audit: { body: "{\"pin\":\"<*USER.BODY.PIN>\"}" },
            user: { body: "{\"pin\":\"<*USER.BODY.PIN>\"}" },
        });
    });

    it("keeps one copy for one object, also in a circle", () => {
        expect.assertions(4);

        const shared: Record<string, unknown> = boss();

        shared.self = shared;

        const [first, second] = redact([{ password: "a", x: shared }, shared], ["password", "*self.name"]) as [{ x: typeof shared }, typeof shared];

        expect(first.x).toBe(second);
        expect(second.self).toBe(second);
        expect(second).toMatchObject({ name: "<*SELF.NAME>", password: "<PASSWORD>" });
        expect(shared.password).toBe("hunter2");
    });

    it("does not mask more than at one of the places", () => {
        expect.assertions(1);

        const shared = boss();

        // Behind an object with the same key, the rule is used up, as for an object with one place.
        expect(redact([{ a: shared, password: "a" }, { b: shared, password: "a" }], ["password"])).toStrictEqual([
            { a: boss(), password: "<PASSWORD>" },
            { b: boss(), password: "<PASSWORD>" },
        ]);
    });

    // Shows more than the mask of another place.
    const last4 = (value: unknown): unknown => {
        if (typeof value !== "string") {
            return value;
        }

        return `****${value.slice(-4)}`;
    };

    it.each([
        ["a mask of another rule", (x: object) => [{ user: x }, { receipt: x }], [{ deep: true, key: "password" }, { key: "*receipt.password", replacement: last4 }]],
        ["a rule that is used up", (x: object) => [x, { a: x, password: "a" }], [{ deep: true, key: "name", replacement: "-" }, "0.zip", { key: "password", replacement: last4 }, "*a.password"]],
        ["an object that a censor returns", (x: object) => { return { account: x, owner: x }; }, [{ key: "account", replacement: last4 }, "*account.password"]],
        ["a dotted key that is also a path", (x: object) => [{ x: { y: 1 }, "x.y": x }, { password: "a", x }], ["x.y", "password"]],
        ["a pattern", (x: object) => [{ user: x }, { audit: x }], [{ deep: true, key: "secret", pattern: "hunter2" }, { key: "*audit.password", replacement: last4 }]],
    ] as [string, (x: object) => object, Rules][])("does not show through a censor what is masked at another place: %s", (_name, create, rules) => {
        expect.assertions(1);

        expect(inspect(redact(create(boss()), rules), { depth: 9 })).not.toContain("ter2");
    });

    const maskKnown = (value: unknown): unknown => {
        if (String(value).startsWith("sk_")) {
            return "sk_***";
        }

        return value;
    };

    it.each([
        ["a URL", (x: object) => { return { session: { token: "t", x }, x }; }, { url: "https://a.test/?token=hunter2" }, [{ key: "token", replacement: last4 }, "*token*"]],
        ["a pattern", (x: object) => { return { a: { email: "e", x }, x }; }, { note: "call hunter2" }, [{ key: "email", pattern: "hunter2", replacement: last4 }, { deep: true, key: "contact", pattern: "hunter2" }]],
        ["a censor that does not know the value", (x: object) => [x, { password: "p", vault: x }], { password: "sk_hunter2" }, [{ key: "password", replacement: maskKnown }, { key: "*vault.password", replacement: (value: unknown) => String(value).slice(3) }]],
    ] as [string, (x: object) => object, object, Rules][])("does not show a secret in a text or through two censors: %s", (_name, create, shared, rules) => {
        expect.assertions(1);

        expect(inspect(redact(create(shared), rules), { depth: 9 })).not.toContain("ter2");
    });

    it("masks the stack of a shared error with the rules of every place", () => {
        expect.assertions(2);

        const error = new Error("call bob@corp.com");
        const wrapper = Object.assign(new Error("failed"), { original: error });
        const shorten = (value: unknown): unknown => String(value).slice(0, 60);
        const [first, last] = [["*original.stack"], piiRules].map((rules) => inspect(redact({ err: wrapper, last: error }, [...rules, { key: "stack", replacement: shorten }]), { depth: 9 }));

        expect(first).not.toContain("bob@corp.com\n");
        expect(last).not.toContain("bob@corp.com");
    });

    it.each([[["self.stack", "*x*"]], [["error.message", "self.stack", "*x*"]], [["*self.stack", "stack"]], [["self.message", "*x*"]]] as Rules[][])(
        "masks the stack of an error that refers to itself: %j",
        (rules) => {
            expect.assertions(1);

            const error: Error & { self?: Error } = new Error("hunter2");

            error.self = error;

            const output = redact({ error, x: { y: error } }, rules);

            expect(output.error.stack ?? "").not.toContain("hunter2");
        },
    );

    it("does not show the stack of an error in a circle through a censor", () => {
        expect.assertions(2);

        const error: Error & { self?: Error } = new Error("bob@corp.com");
        const censor = { key: "self.stack", replacement: (value: unknown): unknown => `${String(value)}!` };

        error.self = error;

        expect(redact([error, { stack: "a", x: error }], [censor, "stack"])[0]?.stack).toBe("<STACK>");
        expect(redact([error, { email: "a", x: error }], [censor, ...piiRules, "email"])[0]?.stack).not.toContain("bob@corp.com");
    });

    it("applies a dotted rule in a circle to the copies only", () => {
        expect.assertions(2);

        const first: Record<string, unknown> = {};
        const second: Record<string, unknown> = { pin: "hunter2" };

        first.a = second;
        second.b = first;

        expect(inspect(redact({ first }, ["b.a.pin"]), { depth: 9 })).not.toContain("hunter2");
        expect(second.pin).toBe("hunter2");
    });

    it("keeps the mask of a dotted rule for an object that is still being filtered", () => {
        expect.assertions(1);

        const owner: Record<string, unknown> = {};

        owner.pin = { owner, value: "hunter2" };

        expect(inspect(redact({ owner }, ["owner.pin.value", "x"]), { depth: 9 })).not.toContain("hunter2");
    });

    it("reads a getter twice at most", () => {
        expect.assertions(1);

        let count = 0;
        const error = Object.defineProperty(new Error("x"), "details", {
            enumerable: true,
            get() {
                count += 1;

                return "a";
            },
        });

        redact([{ a: error, password: "a" }, error], ["password"]);

        expect(count).toBe(2);
    });

    it("keeps the censor for an object that is only at its place", () => {
        expect.assertions(1);

        const shared = { password: "a" };

        expect(redact([{ receipt: boss() }, { shared }, { password: "b", shared }], [{ deep: true, key: "password" }, { key: "*receipt.password", replacement: last4 }, "*x"])).toMatchObject([
            { receipt: { password: "****ter2" } },
            { shared: { password: "<PASSWORD>" } },
            { password: "<PASSWORD>", shared: { password: "<PASSWORD>" } },
        ]);
    });

    it("takes limited time for many links", () => {
        expect.assertions(1);

        const nodes: Record<string, unknown>[] = Array.from({ length: 300 }, (_, id) => {
            return { id, password: "hunter2" };
        });

        for (const [index, node] of nodes.entries()) {
            node.left = nodes[(index * 7) % 300];
            node.right = nodes[(index * 11 + 1) % 300];
        }

        expect(inspect(redact([{ nodes, password: "a" }, nodes], ["password", "*left.right.id", "a.*.b"]), { depth: 4 })).not.toContain("hunter2");
    });
});

/* eslint-disable no-secrets/no-secrets, sonarjs/no-clear-text-protocols -- made-up passwords and local addresses */
describe("passwords in urls", () => {
    it.each(["hunter2", "p-a.ss!", "p@ss", "p:a:s", "a$b%40c", "x*y^z~", "äö-ü", "a,b;c", "a=b&c", "(ab)[c]", "+/ab==", "a/b?c#d", "a|b", "it's", "1234"])(
        "masks the password %s",
        (password) => {
            expect.assertions(6);

            const rest = "@db.internal:5432/app?x=1";

            // The rule for a password of word characters masks the first part of the host as well.
            for (const text of [
                `connect postgres://bob:${password}${rest} failed`,
                `https://bob:${password}${rest}`,
                `redis://:${password}${rest}`,
                `https://a.test/?next=https://bob:${password}${rest}`,
                JSON.stringify({ url: `amqp://bob:${password}${rest}` }),
            ]) {
                expect(redact(text, credentialRules).replace("<BASIC_AUTH>.internal", "<BASIC_AUTH>@db.internal")).toBe(
                    text.replace(`:${password}@`, () => "<BASIC_AUTH>@"),
                );
            }

            expect(redact(`mongodb+srv://bob:${password}${rest}`, standardRules)).not.toContain(password);
        },
    );

    it("masks the password behind an email address as the user name", () => {
        expect.assertions(2);

        expect(redact("postgres://bob@corp.com:p-a!@db/app", credentialRules)).toBe("postgres://bob@corp.com<BASIC_AUTH>@db/app");
        expect(redact("https://bob@corp.com:p=a!@db/app", credentialRules)).toBe("https://bob@corp.com<BASIC_AUTH>@db/app");
    });

    it("masks a parameter in it up to its end when its value goes on behind the @", () => {
        expect.assertions(5);

        expect(redact("http://host:/login?password=p@ss&x=1", credentialRules)).toBe("http://host<BASIC_AUTH>&x=1");
        expect(redact("https://bob:ab&password=p@ss", credentialRules)).toBe("https://bob<BASIC_AUTH>");
        expect(redact("http://host:/login?password=@pw&x=1", credentialRules)).toBe("http://host<BASIC_AUTH><PASSWORD>&x=1");
        expect(redact("http://host:/login?next=/reset-token/p@ss&x=1", [...credentialRules, "*token*"])).toBe("http://host<BASIC_AUTH>&x=1");
        expect(redact("https://bob:a=b@h/x?password=p@ss&y=c:d=e@f", credentialRules)).toBe("https://bob<BASIC_AUTH>@h/x?password=<PASSWORD>&y=c:d=e@f");
    });

    it("masks it when a wildcard rule matches the text next to it", () => {
        expect.assertions(3);

        const rules = [...credentialRules, "*token*", "*auth*"];

        expect(redact("https://x-token-user:a=b@h/x", rules)).toBe("<*TOKEN*>@h/x");
        expect(redact("https://bob:a=b@auth.internal/x#s3cret", rules)).toBe("https://bob<BASIC_AUTH><*AUTH*>");
        expect(redact("job 42: GET https://bob:a=b@h/x returned 502", rules)).toBe("job 42: GET https://bob<BASIC_AUTH>@h/x returned 502");
    });

    it.each([
        ["https://user=bob:p-a.ss!@h/x", "https://user=bob<BASIC_AUTH>@h/x"],
        ["postgres://a=b:p-w!@h/db see https://k.test/", "postgres://a=b<BASIC_AUTH>@h/db see https://k.test/"],
        ["https://bob:a=b@h/x and https://amy:c=d@h/x?y=1", "https://bob<BASIC_AUTH>@h/x and https://amy<BASIC_AUTH1>@h/x?y=1"],
        ["https://bob:token=a@h,https://amy:p&q=rrr!@h2", "https://bob<BASIC_AUTH>@h2"],
        ["https://bob:a=b@token=c&x=1", "https://bob<BASIC_AUTH>@token=<TOKEN>&x=1"],
        ["https://a[b:p=w@h/x", "https://a[b<BASIC_AUTH>@h/x"],
    ])("masks the passwords in %s", (text, expected) => {
        expect.assertions(2);

        expect(redact(text, credentialRules)).toBe(expected);

        const regexRules = (credentialRules as { key: string; pattern?: string }[]).map((rule) => {
            return { ...rule, ...rule.pattern && { pattern: new RegExp(rule.pattern, "giu") } };
        });

        expect(redact(text, regexRules)).toBe(expected);
    });

    it("masks it in JSON with escaped slashes", () => {
        expect.assertions(1);

        const text = String.raw`body {"a":"postgres:\/\/bob:p-a.ss!@db\/app","b":"https:\/\/bob:a\/b=@h\/x"} end`;

        expect(redact(text, credentialRules)).toBe(String.raw`body {"a":"postgres:\/\/bob<BASIC_AUTH>@db\/app","b":"https:\/\/bob<BASIC_AUTH1>@h\/x"} end`);
    });

    it.each(["p-a!", "p/a", "it's", "a=b"])("masks the password %s in the stack of an error", (password) => {
        expect.assertions(1);

        const error = new Error("x");

        error.stack = `Error: x\n    at f (https://bob:${password}@h.co/a.js:1:2)`;

        expect(redact(error, credentialRules).stack).toBe("Error: x\n    at f (https://bob<BASIC_AUTH>@h.co/a.js:1:2)");
    });

    it("uses the replacement of the rule, and no rule when it is excluded", () => {
        expect.assertions(3);

        const replacement = vi.fn<() => string>(() => ":***");
        const rules = (credentialRules as { key: string }[]).map((rule) => {
            return { ...rule, ...rule.key === "basic_auth" && { replacement } };
        });

        expect(redact("https://bob:a=b@db/app", rules)).toBe("https://bob:***@db/app");
        expect(replacement).toHaveBeenCalledExactlyOnceWith(":a=b", undefined);
        expect(redact("https://bob:a=b@db/app", credentialRules, { exclude: ["basic_auth"] })).toBe("https://bob:a=b@db/app");
    });

    it.each([
        "http://a.test:8080/users/@bob",
        "see http://a.test:80 or mail a@b.co",
        "https://a.test:443/npm/@scope/pkg@1.0.0",
        "git+ssh://git@github.com:org/repo.git#a@b",
        "at f (http://localhost:3000/@fs/x.js:1:2)",
        "http://[::1]:80/@a",
        "['http://a.test:80','bob@b.co']",
        "<a href='https://a.test:443'>bob@b.co</a>",
        "file://C:/node_modules/@scope/pkg/x.js",
        "http://a.test:80?mail=a@b.co",
        "https://a.test:443/?a=b&mail=x@b.co",
        "https://a.test/#x:y-z@q",
        "mailto:bob.smith@corp.com",
    ])("keeps %s", (text) => {
        expect.assertions(1);

        expect(redact(text, credentialRules)).toBe(text);
    });
});
/* eslint-enable no-secrets/no-secrets, sonarjs/no-clear-text-protocols */
