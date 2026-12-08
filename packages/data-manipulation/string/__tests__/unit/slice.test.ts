import { stripVTControlCharacters } from "node:util";

import colorize, { black, blue, cyan, green, red, yellow } from "@visulima/colorize";
import { describe, expect, it } from "vitest";

import {
    ARABIC_STRINGS,
    BENGALI_STRINGS,
    CHINESE_SIMPLIFIED_STRINGS,
    CHINESE_TRADITIONAL_STRINGS,
    GERMAN_STRINGS,
    GREEK_STRINGS,
    HEBREW_STRINGS,
    HINDI_STRINGS,
    JAPANESE_STRINGS,
    KOREAN_STRINGS,
    LAO_STRINGS,
    RUSSIAN_STRINGS,
    THAI_STRINGS,
    TURKISH_STRINGS,
    UKRAINIAN_STRINGS,
} from "../../__fixtures__/locale-test-strings";
import { slice } from "../../src/slice";
import { toEqualAnsi } from "../../src/test/vitest";

const fixture = red("the ") + green("quick ") + blue("brown ") + cyan("fox ") + yellow("jumped ");
const stripped = stripVTControlCharacters(fixture);

// eslint-disable-next-line sonarjs/pseudo-random
const randomItem = <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)];

const generate = (string: number | string) => {
    const random1 = randomItem(["rock", "paper", "scissors"]);
    const random2 = randomItem(["blue", "green", "yellow", "red"] as const);

    return `${String(string)}:${colorize[random2](random1)} `;
};

describe(slice, () => {
    expect.extend({ toEqualAnsi });

    it("should behave exactly like regular JavaScript string slice", () => {
        expect.assertions(194);

        // The slice should behave exactly as a regular JS slice behaves
        // eslint-disable-next-line no-plusplus
        for (let index = 0; index < 20; index++) {
            // eslint-disable-next-line no-plusplus
            for (let index2 = 19; index2 > index; index2--) {
                const nativeSlice = stripped.slice(index, index2);
                const ansiSlice = slice(fixture, index, index2);

                expect(stripVTControlCharacters(ansiSlice)).toBe(nativeSlice);
            }
        }

        const a = "\u001B[31mthe \u001B[39m\u001B[32mquick \u001B[39m";
        const b = "\u001B[34mbrown \u001B[39m\u001B[36mfox \u001B[39m";
        const c = "\u001B[31m \u001B[39m\u001B[32mquick \u001B[39m\u001B[34mbrown \u001B[39m\u001B[36mfox \u001B[39m";

        expect(slice(fixture, 0, 10)).toEqualAnsi(a);
        expect(slice(fixture, 10, 20)).toEqualAnsi(b);
        expect(slice(fixture, 3, 20)).toEqualAnsi(c);

        // prettier-ignore
        const string
            = generate(1)
                + generate(2)
                + generate(3)
                + generate(4)
                + generate(5)
                + generate(6)
                + generate(7)
                + generate(8)
                + generate(9)
                + generate(10)
                + generate(11)
                + generate(12)
                + generate(13)
                + generate(14)
                + generate(15)
                + generate(1)
                + generate(2)
                + generate(3)
                + generate(4)
                + generate(5)
                + generate(6)
                + generate(7)
                + generate(8)
                + generate(9)
                + generate(10)
                + generate(11)
                + generate(12)
                + generate(13)
                + generate(14)
                + generate(15);

        const native = stripVTControlCharacters(string).slice(0, 55);
        const ansi = stripVTControlCharacters(slice(string, 0, 55));

        expect(ansi).toBe(native);
    });

    it("should handle grapheme clusters correctly for emoji and combining characters", () => {
        expect.assertions(3);

        // Family emoji (👨‍👩‍👧‍👦) is a single grapheme made up of multiple code points
        const family = "👨‍👩‍👧‍👦";

        expect(slice(family, 0, 1)).toEqualAnsi("");
        expect(slice(family, 0, 2)).toEqualAnsi(family);

        // Combining characters
        const combined = "e\u0301"; // é (e + acute accent)

        expect(slice(combined, 0, 1)).toEqualAnsi(combined);
    });

    it("should handle zero width joiner sequences in composite emoji", () => {
        expect.assertions(1);

        // Woman technologist emoji (👩‍💻) uses ZWJ
        const technologist = "👩‍💻";

        expect(slice(technologist, 0, 1)).toEqualAnsi("");
    });

    it("should support unicode surrogate pairs without breaking characters", () => {
        expect.assertions(1);

        expect(slice("a\uD83C\uDE00BC", 0, 2)).toEqualAnsi("a");
    });

    it("should not add unnecessary escape codes when slicing colored strings", () => {
        expect.assertions(1);

        expect(slice("\u001B[31municorn\u001B[39m", 0, 3)).toEqualAnsi("\u001B[31muni\u001B[39m");
    });

    it("should correctly slice a normal character before a colored character", () => {
        expect.assertions(1);

        expect(slice("a\u001B[31mb\u001B[39m", 0, 1)).toEqualAnsi("a");
    });

    it("should correctly slice a normal character after a colored character", () => {
        expect.assertions(1);

        expect(slice("\u001B[31ma\u001B[39mb", 1, 2)).toEqualAnsi("b");
    });

    it("should correctly slice a string styled with both background and foreground colors", () => {
        expect.assertions(1);

        // Test string: `bgGreen.black('test');`
        expect(slice("\u001B[42m\u001B[30mtest\u001B[39m\u001B[49m", 0, 1)).toEqualAnsi("\u001B[42m\u001B[30mt\u001B[39m\u001B[49m");
    });

    it("should correctly slice a string styled with text modifiers", () => {
        expect.assertions(1);

        // Test string: `underline('test');`
        expect(slice("\u001B[4mtest\u001B[24m", 0, 1)).toEqualAnsi("\u001B[4mt\u001B[24m");
    });

    it("keeps the non-colour half of a compound sequence across a colour reset", () => {
        expect.assertions(2);

        // `slice` stores whole sequences and swaps them as units, so it cannot take the 31 out of
        // `CSI 1;31 m` and keep the 1. Classifying the sequence as a foreground would let the
        // `39m` delete the bold along with the colour.
        const compound = slice("\u001B[1;31mbold red\u001B[39m tail", 0, 12);
        const separate = slice("\u001B[1m\u001B[31mbold red\u001B[39m tail", 0, 12);

        expect(compound).toContain("\u001B[1;31m");
        // The separated spelling is representable, so there the reset drops only the colour.
        expect(separate).toContain("\u001B[39m");
    });

    it("should correctly slice a string with unknown ANSI color codes", () => {
        expect.assertions(3);

        // The slice will not use a full reset sequence of unknown colors
        expect(slice("\u001B[20mTEST\u001B[49m", 0, 4)).toEqualAnsi("\u001B[20mTEST\u001B[49m");

        // 1001 is not an SGR code. Comparing the parameter as text used to sort it inside the
        // "100".."107" bright-background range, so the slice invented a `49m` close that would
        // have wiped a background the caller had legitimately set. Carry it through untouched.
        expect(slice("\u001B[1001mTEST\u001B[49m", 0, 3)).toEqualAnsi("\u001B[1001mTES");
        expect(slice("\u001B[1001mTEST\u001B[49m", 0, 2)).toEqualAnsi("\u001B[1001mTE");
    });

    it("should handle null issue correctly when slicing special emoji strings", () => {
        expect.assertions(1);

        const s = "\u001B[1mautotune.flipCoin(\"easy as\") ? 🎂 : 🍰 \u001B[33m★\u001B[39m\u001B[22m";
        const result = slice(s, 38);

        expect(result).not.toContain("null");
    });

    it("should support true color RGB escape sequences", () => {
        expect.assertions(1);

        expect(slice("\u001B[1m\u001B[48;2;255;255;255m\u001B[38;2;255;0;0municorn\u001B[39m\u001B[49m\u001B[22m", 0, 3)).toEqualAnsi(
            "\u001B[1m\u001B[48;2;255;255;255m\u001B[38;2;255;0;0muni\u001B[39m\u001B[49m\u001B[22m",
        );
    });

    it("should not add extra escape sequences when slicing styled text", () => {
        expect.assertions(3);

        const output = `${black.bgYellow(" RUNS ")}  ${green("test")}`;

        expect(slice(output, 0, 7)).toEqualAnsi(`${black.bgYellow(" RUNS ")} `);
        expect(slice(output, 0, 8)).toEqualAnsi(`${black.bgYellow(" RUNS ")}  `);
        expect(slice(`\u001B[31m${output}`, 0, 4)).toBe(black.bgYellow(" RUN"));
    });

    it("should not lose fullwidth characters when slicing multibyte strings", () => {
        expect.assertions(1);

        expect(slice("古古test", 0)).toEqualAnsi("古古test");
    });

    it("should create empty slices when start and end positions are equal", () => {
        expect.assertions(1);

        expect(slice("test", 0, 0)).toEqualAnsi("");
    });

    it("should handle hyperlinks correctly while preserving the formatting", () => {
        expect.assertions(2);

        const link = "\u001B]8;;https://google.com\u0007Google\u001B]8;;\u0007";

        expect(slice(link, 0, 6)).toEqualAnsi(link);

        expect(
            slice("\u001B]8;;https://google.com\u0007Google\u001B]8;;\u0007 and a second link \u001B]8;;https://google.com\u0007Google\u001B]8;;\u0007", 0, 17),
        ).toEqualAnsi("\u001B]8;;https://google.com\u0007Google\u001B]8;;\u0007 and a seco");
    });

    it("closes a clipped hyperlink that uses the string terminator", () => {
        expect.assertions(1);

        expect(slice("\u001B]8;;https://google.com\u001B\\Google\u001B]8;;\u001B\\", 0, 3)).toEqualAnsi(
            "\u001B]8;;https://google.com\u001B\\Goo\u001B]8;;\u001B\\",
        );
    });

    it("should handle invalid ANSI sequences correctly without breaking", () => {
        expect.assertions(4);

        // Incomplete sequence - should preserve it
        expect(slice("\u001B[test", 0, 4)).toEqualAnsi("\u001B[test");

        // Invalid characters in sequence - the malformed introducer is not a real ANSI code, so its bytes are visible text and the first 4 columns are kept.
        expect(slice("\u001B[abc31mtest\u001B[39m", 0, 4)).toEqualAnsi("\u001B[abc");

        // Missing terminator - should preserve the sequence
        expect(slice("\u001B[31test\u001B[39m", 0, 4)).toEqualAnsi("\u001B[31test\u001B[39m");

        // Multiple invalid sequences - should preserve all sequences
        expect(slice("\u001B[31m\u001B[test\u001B[39m", 0, 4)).toEqualAnsi("\u001B[31m\u001B[tes\u001B[39m");
    });

    it("should handle multiple consecutive ANSI codes correctly", () => {
        expect.assertions(2);

        // Multiple valid codes
        expect(slice("\u001B[1m\u001B[31m\u001B[42mtest\u001B[0m", 0, 4)).toEqualAnsi("\u001B[1m\u001B[31m\u001B[42mtest\u001B[0m");

        // Mix of valid and invalid codes
        // We don't know the exact output of invalid codes
        expect(slice("\u001B[1m\u001B[invalid\u001B[31mtest\u001B[0m", 0, 4)).toEqualAnsi("\u001B[1mnval\u001B[0m");
    });

    // Locale-specific tests
    describe("with different locales", () => {
        // East Asian languages
        describe("east Asian languages", () => {
            describe("japanese", () => {
                it("should handle Japanese characters correctly with default locale", () => {
                    expect.assertions(3);

                    const text = JAPANESE_STRINGS[0]; // "ひらがなカタカナABC"

                    expect(slice(text, 0, 5)).toEqualAnsi("ひら");
                    expect(slice(text, 2, 7)).toEqualAnsi("らが");
                    expect(slice("日本語テスト", 0, 7)).toEqualAnsi("日本語");
                });

                it("should handle Japanese characters correctly with Japanese locale", () => {
                    expect.assertions(2);

                    const text = JAPANESE_STRINGS[1]; // "カタカナひらがな漢字"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("ja", { granularity: "grapheme" }) })).toEqualAnsi("カタ");

                    expect(slice(text, 3, 7, { segmenter: new Intl.Segmenter("ja", { granularity: "grapheme" }) })).toEqualAnsi("カ");
                });

                it("should handle mixed Japanese and Latin characters properly", () => {
                    expect.assertions(2);

                    const text = JAPANESE_STRINGS[4]; // "テストString"

                    expect(slice(text, 0, 5)).toEqualAnsi("テス");
                    expect(slice(text, 2, 8)).toEqualAnsi("ストSt");
                });
            });

            describe("korean", () => {
                it("should handle Korean characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = KOREAN_STRINGS[0]; // "대문자UPPER"

                    expect(slice(text, 0, 3)).toEqualAnsi("대");
                    expect(slice(text, 2, 6)).toEqualAnsi("문자");
                });

                it("should handle Korean characters correctly with Korean locale", () => {
                    expect.assertions(2);

                    const text = KOREAN_STRINGS[1]; // "한글Text"

                    expect(slice(text, 0, 3, { segmenter: new Intl.Segmenter("ko", { granularity: "grapheme" }) })).toEqualAnsi("한");

                    expect(slice(text, 1, 5, { segmenter: new Intl.Segmenter("ko", { granularity: "grapheme" }) })).toEqualAnsi("글T");
                });

                it("should handle mixed Korean and Latin characters properly", () => {
                    expect.assertions(2);

                    const text = KOREAN_STRINGS[2]; // "테스트String"

                    expect(slice(text, 0, 5)).toEqualAnsi("테스");
                    expect(slice(text, 2, 8)).toEqualAnsi("스트St");
                });
            });

            describe("chinese", () => {
                it("should handle Chinese characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = CHINESE_SIMPLIFIED_STRINGS[0]; // "中文Text"

                    expect(slice(text, 0, 3)).toEqualAnsi("中");
                    expect(slice(text, 1, 5)).toEqualAnsi("文T");
                });

                it("should handle Chinese characters correctly with Chinese locale", () => {
                    expect.assertions(2);

                    const text = CHINESE_SIMPLIFIED_STRINGS[1]; // "文本String"

                    expect(slice(text, 0, 3, { segmenter: new Intl.Segmenter("zh-CN", { granularity: "grapheme" }) })).toEqualAnsi("文");

                    expect(slice(text, 1, 6, { segmenter: new Intl.Segmenter("zh-CN", { granularity: "grapheme" }) })).toEqualAnsi("本St");
                });

                it("should handle simplified Chinese characters correctly with zh-CN locale", () => {
                    expect.assertions(2);

                    const text = CHINESE_SIMPLIFIED_STRINGS[4]; // "测试Test"

                    expect(slice(text, 0, 3)).toEqualAnsi("测");
                    expect(slice(text, 1, 5)).toEqualAnsi("试T");
                });

                it("should handle traditional Chinese characters correctly with zh-TW locale", () => {
                    expect.assertions(2);

                    const text = CHINESE_TRADITIONAL_STRINGS[2]; // "程式Program"

                    expect(slice(text, 0, 3, { segmenter: new Intl.Segmenter("zh-TW", { granularity: "grapheme" }) })).toEqualAnsi("程");

                    expect(slice(text, 1, 8, { segmenter: new Intl.Segmenter("zh-TW", { granularity: "grapheme" }) })).toEqualAnsi("式Prog");
                });
            });

            describe("thai", () => {
                it("should handle Thai characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = THAI_STRINGS[0]; // "ไทยText"

                    expect(slice(text, 0, 3)).toEqualAnsi("ไทย");
                    expect(slice(text, 1, 5)).toEqualAnsi("ทยTe");
                });

                it("should handle Thai characters correctly with Thai locale", () => {
                    expect.assertions(2);

                    const text = THAI_STRINGS[1]; // "ข้อความString"

                    expect(slice(text, 0, 5, { segmenter: new Intl.Segmenter("th", { granularity: "grapheme" }) })).toEqualAnsi("ข้อความ");

                    expect(slice(text, 2, 9, { segmenter: new Intl.Segmenter("th", { granularity: "grapheme" }) })).toEqualAnsi("ความStri");
                });
            });
        });

        // Middle Eastern and South Asian languages
        describe("middle Eastern and South Asian languages", () => {
            describe("arabic", () => {
                it("should handle Arabic characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = ARABIC_STRINGS[0]; // "عربيText"

                    expect(slice(text, 0, 4)).toEqualAnsi("عربي");
                    expect(slice(text, 2, 6)).toEqualAnsi("بيTe");
                });

                it("should handle Arabic characters correctly with Arabic locale", () => {
                    expect.assertions(2);

                    const text = ARABIC_STRINGS[1]; // "نصString"

                    expect(slice(text, 0, 3, { segmenter: new Intl.Segmenter("ar", { granularity: "grapheme" }) })).toEqualAnsi("نصS");

                    expect(slice(text, 1, 6, { segmenter: new Intl.Segmenter("ar", { granularity: "grapheme" }) })).toEqualAnsi("صStri");
                });
            });

            describe("hebrew", () => {
                it("should handle Hebrew characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = HEBREW_STRINGS[0]; // "עבריתText"

                    expect(slice(text, 0, 4)).toEqualAnsi("עברי");
                    expect(slice(text, 2, 6)).toEqualAnsi("ריתT");
                });

                it("should handle Hebrew characters correctly with Hebrew locale", () => {
                    expect.assertions(2);

                    const text = HEBREW_STRINGS[1]; // "טקסטString"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("he", { granularity: "grapheme" }) })).toEqualAnsi("טקסט");

                    expect(slice(text, 2, 8, { segmenter: new Intl.Segmenter("he", { granularity: "grapheme" }) })).toEqualAnsi("סטStri");
                });
            });

            describe("hindi", () => {
                it("should handle Hindi characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = HINDI_STRINGS[0]; // "हिन्दीText"

                    expect(slice(text, 0, 5)).toEqualAnsi("हिंदीTex");
                    expect(slice(text, 2, 7)).toEqualAnsi("Text");
                });

                it("should handle Hindi characters correctly with Hindi locale", () => {
                    expect.assertions(2);

                    const text = HINDI_STRINGS[1]; // "पाठString"

                    expect(slice(text, 0, 3, { segmenter: new Intl.Segmenter("hi", { granularity: "grapheme" }) })).toEqualAnsi("पाठS");

                    expect(slice(text, 1, 6, { segmenter: new Intl.Segmenter("hi", { granularity: "grapheme" }) })).toEqualAnsi("ठStri");
                });
            });

            describe("bengali", () => {
                it("should handle Bengali characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = BENGALI_STRINGS[0]; // "বাংলাText"

                    expect(slice(text, 0, 5)).toEqualAnsi("বাংলাTex");
                    expect(slice(text, 2, 7)).toEqualAnsi("Text");
                });

                it("should handle Bengali characters correctly with Bengali locale", () => {
                    expect.assertions(2);

                    const text = BENGALI_STRINGS[1]; // "টেক্সটString"

                    expect(slice(text, 0, 5, { segmenter: new Intl.Segmenter("bn", { granularity: "grapheme" }) })).toEqualAnsi("টেক্সট");

                    expect(slice(text, 2, 9, { segmenter: new Intl.Segmenter("bn", { granularity: "grapheme" }) })).toEqualAnsi("ক্সটStri");
                });
            });
        });

        // European languages
        describe("european languages", () => {
            describe("german", () => {
                it("should handle German special characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = GERMAN_STRINGS[0]; // "straßeName"

                    expect(slice(text, 0, 6)).toEqualAnsi("straße");
                    expect(slice(text, 3, 9)).toEqualAnsi("aßeNam");
                });

                it("should handle German special characters correctly with German locale", () => {
                    expect.assertions(2);

                    const text = GERMAN_STRINGS[1]; // "GROẞBUCHSTABE"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("de", { granularity: "grapheme" }) })).toEqualAnsi("GROẞ");

                    expect(slice(text, 2, 8, { segmenter: new Intl.Segmenter("de", { granularity: "grapheme" }) })).toEqualAnsi("OẞBUCH");
                });
            });

            describe("greek", () => {
                it("should handle Greek characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = GREEK_STRINGS[0]; // "ΕλληνικάText"

                    expect(slice(text, 0, 5)).toEqualAnsi("Ελ");
                    expect(slice(text, 3, 8)).toEqualAnsi("λη");
                });

                it("should handle Greek characters correctly with Greek locale", () => {
                    expect.assertions(2);

                    const text = GREEK_STRINGS[1]; // "ΚείμενοString"

                    expect(slice(text, 0, 5, { segmenter: new Intl.Segmenter("el", { granularity: "grapheme" }) })).toEqualAnsi("Κεί");

                    expect(slice(text, 3, 9, { segmenter: new Intl.Segmenter("el", { granularity: "grapheme" }) })).toEqualAnsi("ίμε");
                });
            });

            describe("russian", () => {
                it("should handle Russian characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = RUSSIAN_STRINGS[0]; // "русскийText"

                    expect(slice(text, 0, 5)).toEqualAnsi("Ру");
                    expect(slice(text, 3, 8)).toEqualAnsi("сс");
                });

                it("should handle Russian characters correctly with Russian locale", () => {
                    expect.assertions(2);

                    const text = RUSSIAN_STRINGS[1]; // "текстString"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("ru", { granularity: "grapheme" }) })).toEqualAnsi("Те");

                    expect(slice(text, 2, 8, { segmenter: new Intl.Segmenter("ru", { granularity: "grapheme" }) })).toEqualAnsi("екс");
                });
            });

            describe("ukrainian", () => {
                it("should handle Ukrainian characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = UKRAINIAN_STRINGS[0]; // "УкраїнськаMова"

                    expect(slice(text, 0, 5)).toEqualAnsi("Ук");
                    expect(slice(text, 3, 8)).toEqualAnsi("ра");
                });

                it("should handle Ukrainian characters correctly with Ukrainian locale", () => {
                    expect.assertions(2);

                    const text = UKRAINIAN_STRINGS[1]; // "ТекстText"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("uk", { granularity: "grapheme" }) })).toEqualAnsi("Те");

                    expect(slice(text, 2, 7, { segmenter: new Intl.Segmenter("uk", { granularity: "grapheme" }) })).toEqualAnsi("ек");
                });
            });
        });

        // Special cases
        describe("special cases", () => {
            describe("turkish", () => {
                it("should handle Turkish dotted/dotless i characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = TURKISH_STRINGS[0]; // "İstanbulCity"

                    expect(slice(text, 0, 5)).toEqualAnsi("İstan");
                    expect(slice(text, 3, 8)).toEqualAnsi("anbul");
                });

                it("should handle Turkish dotted/dotless i characters correctly with Turkish locale", () => {
                    expect.assertions(2);

                    const text = TURKISH_STRINGS[3]; // "IıİiTest"

                    expect(slice(text, 0, 4, { segmenter: new Intl.Segmenter("tr", { granularity: "grapheme" }) })).toEqualAnsi("Iıİ");

                    expect(slice(text, 2, 7, { segmenter: new Intl.Segmenter("tr", { granularity: "grapheme" }) })).toEqualAnsi("İiTe");
                });
            });

            describe("lao", () => {
                it("should handle Lao characters correctly with default locale", () => {
                    expect.assertions(2);

                    const text = LAO_STRINGS[0]; // "ລາວText"

                    expect(slice(text, 0, 3)).toEqualAnsi("ລາວT");
                    expect(slice(text, 1, 5)).toEqualAnsi("າວTex");
                });

                it("should handle Lao characters correctly with Lao locale", () => {
                    expect.assertions(2);

                    const text = LAO_STRINGS[1]; // "ຂໍ້ຄວາມString"

                    expect(slice(text, 0, 5, { segmenter: new Intl.Segmenter("lo", { granularity: "grapheme" }) })).toEqualAnsi("ຂໍ້ຄວາມS");

                    expect(slice(text, 2, 9, { segmenter: new Intl.Segmenter("lo", { granularity: "grapheme" }) })).toEqualAnsi("ວາມStrin");
                });
            });
        });

        // Mixed language tests
        describe("mixed language strings", () => {
            it("should handle mixed language scripts correctly across different writing systems", () => {
                expect.assertions(3);

                const mixedText = "English日本語한국어العربية";

                expect(slice(mixedText, 0, 10)).toEqualAnsi("English日");
                expect(slice(mixedText, 7, 15)).toEqualAnsi("日本語한");
                expect(slice(mixedText, 10, 20)).toEqualAnsi("語한국어ا");
            });

            it("should handle mixed language scripts with ANSI colors correctly", () => {
                expect.assertions(2);

                const mixedColoredText = `${red("English")}${green("日本語")}${yellow("한국어")}${blue("العربية")}`;

                // Full-width characters count as 2 columns, consistent with the
                // unstyled slice above: English (7) + 日 (2) fills the 0..10 range.
                expect(slice(mixedColoredText, 0, 10)).toEqualAnsi(red("English") + green("日"));

                expect(slice(mixedColoredText, 7, 15)).toEqualAnsi(green("日本語") + yellow("한"));
            });

            it("should measure styled full-width characters with the same width as unstyled slice", () => {
                expect.assertions(2);

                // Styled and unstyled slices must use the same width accounting: a
                // 4-column budget over three full-width chars keeps exactly two.
                expect(slice("古池や", 0, 4)).toEqualAnsi("古池");
                expect(slice(red("古池や"), 0, 4)).toEqualAnsi(red("古池"));
            });
        });

        describe("aNSI style tracking edge cases", () => {
            // ESC and BEL constructed without embedding literal control bytes in the file.
            const esc = String.fromCodePoint(27);
            const bel = String.fromCodePoint(7);

            it("should clear all active styles on a full reset (0m)", () => {
                expect.assertions(1);

                // Bold "A", full reset, then "B" — slicing both keeps the bold open/close around "A".
                expect(slice(`${esc}[1mA${esc}[0mB`, 0, 2)).toBe(`${esc}[1mA${esc}[0mB`);
            });

            it("should close a format style via its specific reset code (22m closes bold)", () => {
                expect.assertions(1);

                expect(slice(`${esc}[1mAB${esc}[22mCD`, 0, 3)).toBe(`${esc}[1mAB${esc}[22mC`);
            });

            it("should replace an existing foreground color when a new one is opened", () => {
                expect.assertions(1);

                expect(slice(`${esc}[31mA${esc}[32mB${esc}[39m`, 0, 2)).toBe(`${esc}[31mA${esc}[32mB${esc}[39m`);
            });

            it("should replace an existing background color when a new one is opened", () => {
                expect.assertions(1);

                // Slicing a sub-range (0..2 of 3 visible chars) forces per-segment processing,
                // exercising the background-color replacement branch.
                expect(slice(`${esc}[41mA${esc}[42mBC${esc}[49m`, 0, 2)).toBe(`${esc}[41mA${esc}[49m${esc}[42mB${esc}[49m`);
            });

            it("should de-duplicate a repeated style attribute of the same code", () => {
                expect.assertions(1);

                expect(slice(`${esc}[1mA${esc}[1mBC${esc}[22m`, 0, 2)).toBe(`${esc}[1mA${esc}[22m${esc}[1mB${esc}[22m`);
            });

            it("should replace an existing hyperlink when a new one is opened", () => {
                expect.assertions(1);

                const both = `${esc}]8;;https://a.com${bel}A${esc}]8;;https://b.com${bel}BC${esc}]8;;${bel}`;

                expect(slice(both, 0, 2)).toBe(`${esc}]8;;https://a.com${bel}A${esc}]8;;${bel}${esc}]8;;https://b.com${bel}B${esc}]8;;${bel}`);
            });

            it("should throw a RangeError for negative indices on ANSI input", () => {
                expect.assertions(1);

                expect(() => slice(`${esc}[1mAB${esc}[22m`, -1, 2)).toThrow("Negative indices aren't supported");
            });
        });
    });
});
