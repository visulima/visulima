import { getStringWidth } from "@visulima/string";
import { describe, expect, it, vi } from "vitest";

import { boxen } from "../../src";
import { bgRed } from "../color";

const longText
    = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas id erat arcu. Integer urna mauris, sodales vel egestas eu, consequat id turpis. Vivamus faucibus est mattis tincidunt lobortis. In aliquam placerat nunc eget viverra. Duis aliquet faucibus diam, blandit tincidunt magna congue eu. Sed vel ante vestibulum, maximus risus eget, iaculis velit. Quisque id dapibus purus, ut sodales lorem. Aenean laoreet iaculis tellus at malesuada. Donec imperdiet eu lacus vitae fringilla.";

vi.mock(import("../../src/vendor/terminal-size"), () => {
    return {
        default: () => {
            return {
                columns: 80,
                rows: 24,
            };
        },
    };
});

describe("text option", () => {
    it("textColor option", () => {
        expect.assertions(1);

        const box = boxen("foo", { textColor: (text: string) => bgRed(text) });

        expect(box).toMatchSnapshot();
    });

    it("headerTextColor option", () => {
        expect.assertions(1);

        const box = boxen("foo", { headerText: "Header Text", headerTextColor: (text: string) => bgRed(text) });

        expect(box).toMatchSnapshot();
    });

    it("footerTextColor option", () => {
        expect.assertions(1);

        const box = boxen("foo", { footerText: "Footer Text", footerTextColor: (text: string) => bgRed(text) });

        expect(box).toMatchSnapshot();
    });

    it("throws on unexpected textColor", () => {
        expect.assertions(1);

        expect(() => {
            // @ts-ignore - intentional error for testing
            boxen("foo", { textColor: "dark-yellow" });
        }).toThrow("\"textColor\" must be a function, got string");
    });

    it("text alignement option (left)", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            textAlignment: "left",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center)", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right)", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (left) + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            padding: 1,
            textAlignment: "left",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            padding: 1,
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            padding: 1,
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (left) + long title", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            textAlignment: "left",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) + long title", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) + long title", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (left) + long title + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            padding: 1,
            textAlignment: "left",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) + long title + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            padding: 1,
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) + long title + padding", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            padding: 1,
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (left) + long title + padding + margin", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            margin: 1,
            padding: 1,
            textAlignment: "left",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) + long title + padding + margin", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            margin: 1,
            padding: 1,
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) + long title + padding + margin", () => {
        expect.assertions(1);

        const box = boxen("Hello there !\nGeneral Kenobi !", {
            headerText: "This is a famous movie quote:",
            margin: 1,
            padding: 1,
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) after wrapping", () => {
        expect.assertions(1);

        const box = boxen(longText, {
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) after wrapping", () => {
        expect.assertions(1);

        const box = boxen(longText, {
            textAlignment: "right",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (center) after wrapping + padding", () => {
        expect.assertions(1);

        const box = boxen(longText, {
            padding: 1,
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("text alignement option (right) after wrapping + padding + margin", () => {
        expect.assertions(1);

        const box = boxen(longText, {
            margin: 1,
            padding: 1,
            textAlignment: "center",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText option works", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText align left", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            headerAlignment: "left",
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText align center", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            headerAlignment: "center",
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText align right", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            headerAlignment: "right",
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("long headerText expands box", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            headerText: "very long title",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText + width option", () => {
        expect.assertions(3);

        // Not enough space, no title
        expect(
            boxen("foo", {
                headerText: "very long title",
                width: 3,
            }),
        ).toMatchSnapshot("width 3");

        // Space for only one character
        expect(
            boxen("foo", {
                headerText: "very long title",
                width: 5,
            }),
        ).toMatchSnapshot("width 5");

        expect(
            boxen("foo", {
                headerText: "very long title",
                width: 20,
            }),
        ).toMatchSnapshot("width 20");
    });

    it("drops headerText when margins leave no room for it", () => {
        expect.assertions(1);

        // maxWidth = 80 - 38 - 38 - 2 = 2; headerText.slice(0, max(0, 2 - 2)) === ""
        // so the recheck after slicing keeps no title at all.
        const box = boxen("x", {
            headerText: "title",
            margin: {
                left: 38,
                right: 38,
            },
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText align center with odd remaining border width", () => {
        expect.assertions(1);

        // content width 8, formatted title " title " is 7 wide -> 1 remaining
        // border char (odd), exercising the odd-length centering branch
        const box = boxen("a".repeat(8), {
            headerAlignment: "center",
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("fits a tabbed footer in a fixed width", () => {
        expect.assertions(1);

        const box = boxen("foo", { footerAlignment: "left", footerText: "\tX", width: 6 });
        const widths = box.split("\n").map((line) => getStringWidth(line));

        expect(new Set(widths).size).toBe(1);
    });

    it("keeps footerText that fits once margins shrink", () => {
        expect.assertions(1);

        // maxWidth = 80 - 38 - 38 - 2 = 2, but the content shrinks both margins to 34,
        // which leaves a 10 column interior for the 7 column " hello " footer.
        const box = boxen("a".repeat(10), {
            footerText: "hello",
            margin: {
                left: 38,
                right: 38,
            },
        });

        expect(box).toContain(" hello ");
    });

    it("footerText align center with odd remaining border width", () => {
        expect.assertions(1);

        const box = boxen("a".repeat(8), {
            footerAlignment: "center",
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("headerText option with border style (none)", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            borderStyle: "none",
            headerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("footerText option works", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("footerText align left", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            footerAlignment: "left",
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("footerText align center", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            footerAlignment: "center",
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("footerText align right", () => {
        expect.assertions(1);

        const box = boxen("foo bar foo bar", {
            footerAlignment: "right",
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });

    it("long footerText expands box", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            footerText: "very long title",
        });

        expect(box).toMatchSnapshot();
    });

    it("footerText + width option", () => {
        expect.assertions(3);

        // Not enough space, no title
        expect(
            boxen("foo", {
                footerText: "very long title",
                width: 3,
            }),
        ).toMatchSnapshot("width 3");

        // Space for only one character
        expect(
            boxen("foo", {
                footerText: "very long title",
                width: 5,
            }),
        ).toMatchSnapshot("width 5");

        expect(
            boxen("foo", {
                footerText: "very long title",
                width: 20,
            }),
        ).toMatchSnapshot("width 20");
    });

    it.each([
        ["footer, auto width", "foo bar", { footerText: "example" }],
        ["footer, fixed width", "hi", { footerText: "a long footer", width: 8 }],
        ["footer filling a fixed width", "foo", { footerText: "abcdef", width: 10 }],
        ["footer aligned left", "foo", { footerAlignment: "left", footerText: "very long title" }],
        ["footer aligned center", "foo", { footerAlignment: "center", footerText: "very long title" }],
        ["header aligned right", "foo", { headerAlignment: "right", headerText: "title" }],
    ] as const)("keeps every row the same width (%s)", (_, text, options) => {
        expect.assertions(1);

        const widths = new Set(boxen(text, options).split("\n").map((line) => getStringWidth(line)));

        expect(widths.size).toBe(1);
    });

    it("borderless footer uses the full fixed width", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            borderStyle: "none",
            footerAlignment: "left",
            footerText: "abcdef",
            width: 6,
        });

        expect(box.split("\n").at(-1)).toBe("abcdef");
    });

    it("footerText option with border style (none)", () => {
        expect.assertions(1);

        const box = boxen("foo", {
            borderStyle: "none",
            footerText: "title",
        });

        expect(box).toMatchSnapshot();
    });
});
