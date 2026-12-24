import { describe, expect, it } from "vitest";

import MailMessage from "../src/mail-message";
import htmlToText from "../src/template-engines/html-to-text";

// The converter is not mocked here: `template-engines.test.ts` checks what is passed to it, this file what comes back.
describe("html-to-text without a mock", () => {
    it("converts without options", () => {
        expect.assertions(1);

        expect(htmlToText("<h1>Title</h1><p>Fish &amp; chips</p><ul><li>One</li><li>Two</li></ul>")).toBe("TITLE\n\nFish & chips\n\n * One\n * Two");
    });

    it("keeps the default formats next to custom selectors", () => {
        expect.assertions(1);

        const html = "<p>See <a href=\"https://example.com/?a=1&amp;b=2\">the report</a><img src=\"x.png\" alt=\"Logo\"></p>";

        expect(htmlToText(html, { selectors: [{ format: "skip", selector: "img" }], wordwrap: false })).toBe("See the report [https://example.com/?a=1&b=2]");
    });

    it("wraps at the given width", () => {
        expect.assertions(1);

        expect(htmlToText("<p>one two three four five six seven</p>", { wordwrap: 20 })).toBe("one two three four\nfive six seven");
    });

    it("fills the text of a message that only has html", async () => {
        expect.assertions(1);

        const built = await new MailMessage().from("sender@example.com").to("user@example.com").subject("Test").html("<p>Hello</p>").build();

        expect(built.text).toBe("Hello");
    });
});
