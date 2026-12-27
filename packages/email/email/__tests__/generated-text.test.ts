import { describe, expect, it, vi } from "vitest";

import type { SendBatchOptions } from "../src/mail";
import { createMail } from "../src/mail";
import MailMessage from "../src/mail-message";
import mockProvider from "../src/providers/mock/provider";
import type { MockEmailEntry } from "../src/providers/mock/types";
import type { EmailOptions } from "../src/types";

const createMessage = (): MailMessage => new MailMessage().from("a@example.com").to("alice@example.com").subject("Hi");

const sendBatch = async (base: MailMessage, options: SendBatchOptions): Promise<(string | undefined)[][]> => {
    const provider = mockProvider();
    const inbox = provider.getInstance?.() as MockEmailEntry[];
    const people = ["Ann", "Ben"].map((name) => {
        return { data: { name }, to: { email: `${name}@example.com` } };
    });

    for await (const receipt of createMail(provider).sendBatch(base, people, options)) {
        expect(receipt.successful).toBe(true);
    }

    return inbox.map(({ options: { html, text } }) => [html, text]);
};

describe("text generated from the HTML", () => {
    it("should not send the text of an earlier HTML when a message is used again", async () => {
        expect.assertions(2);

        const message = createMessage().html("<p>For Alice</p>");

        await expect(message.build()).resolves.toHaveProperty("text", "For Alice");
        await expect(message.to("bob@example.com").html("<p>For Bob</p>").build()).resolves.toHaveProperty("text", "For Bob");
    });

    it("should follow a template that is rendered again, and go when autoText is off", async () => {
        expect.assertions(4);

        const render = (template: unknown): string => template as string;
        const message = await createMessage().view(render, "<p>One</p>");

        expect(message.getTextBody()).toBe("One");

        await message.view(render, "<p>Two</p>");

        await expect(message.build()).resolves.toHaveProperty("text", "Two");

        await message.view(render, "<p>Three</p>", undefined, { autoText: false });

        expect(message.getTextBody()).toBeUndefined();
        await expect(message.build()).resolves.toHaveProperty("text", undefined);
    });

    it("should keep the text of the caller when the HTML changes", async () => {
        expect.assertions(2);

        const message = createMessage().text("My own").html("<p>One</p>");

        await message.build();

        expect(message.hasGeneratedText()).toBe(false);
        await expect(message.html("<p>Two</p>").build()).resolves.toHaveProperty("text", "My own");
    });

    it("should be generated from the rendered HTML of each recipient in a batch", async () => {
        expect.assertions(4);

        const templates: string[] = [];
        const render = (template: string, { name }: Record<string, unknown>): string => {
            templates.push(template);

            return template.replace("{{name}}", `<b>${String(name)}</b>`);
        };
        const html = "<p>Hello {{name}}</p>";

        await expect(sendBatch(createMessage().html(html), { render })).resolves.toStrictEqual([
            ["<p>Hello <b>Ann</b></p>", "Hello Ann"],
            ["<p>Hello <b>Ben</b></p>", "Hello Ben"],
        ]);
        // Generated text is no template, and the renderer may not accept it.
        expect([...new Set(templates)]).toStrictEqual(["Hi", html]);
    });

    it("should still render the text of the caller in a batch", async () => {
        expect.assertions(3);

        const render = (template: string, { name }: Record<string, unknown>): string => template.replace("{{name}}", String(name));

        await expect(sendBatch(createMessage().html("<p>{{name}}</p>").text("Dear {{name}}"), { render })).resolves.toStrictEqual([
            ["<p>Ann</p>", "Dear Ann"],
            ["<p>Ben</p>", "Dear Ben"],
        ]);
    });

    it("should not mix two recipients when the message is used again while a mail is built", async () => {
        expect.assertions(3);

        const message = createMessage().html("<p>For Alice</p>");
        const first = message.build();

        message.to("bob@example.com").html("<p>For Bob</p>");

        await expect(first).resolves.toMatchObject({ html: "<p>For Alice</p>", text: "For Alice", to: { email: "alice@example.com" } });
        await expect(message.build()).resolves.toMatchObject({ html: "<p>For Bob</p>", text: "For Bob", to: { email: "bob@example.com" } });

        const setHtml = message.html.bind(message);

        // New HTML arrives after the template is rendered, and before its text is generated.
        vi.spyOn(message, "html").mockImplementationOnce((content) => {
            queueMicrotask(() => {
                setHtml("<p>For Dan</p>");
            });

            return setHtml(content);
        });
        await message.view((template) => template as string, "<p>For Carol</p>");

        await expect(message.build()).resolves.toHaveProperty("text", "For Dan");
    });

    it("should not change a built mail when the message is used again", async () => {
        expect.assertions(2);

        const message = createMessage()
            .to(["a1@example.com", "a2@example.com"])
            .cc(["c1@example.com", "c2@example.com"])
            .bcc(["d1@example.com", "d2@example.com"])
            .html("<p>For A</p>")
            .header("X-For", "a")
            .attachData("a", { filename: "a.txt" })
            .tags(["a"]);
        const first = await message.build();
        const before = structuredClone(first);

        message.to(["b1@example.com", "b2@example.com"]).cc("c3@example.com").bcc("d3@example.com").header("X-For", "b").attachData("b", { filename: "b.txt" });

        const second = await message.build();

        expect(first).toStrictEqual(before);
        expect(second.to).toStrictEqual([{ email: "b1@example.com" }, { email: "b2@example.com" }]);
    });

    it("should sign and encrypt with what was set when the build began", async () => {
        expect.assertions(1);

        const mark
            = (name: string) =>
                (options: EmailOptions): Promise<EmailOptions> =>
                    Promise.resolve({ ...options, subject: `${options.subject} ${name}` });
        const message = createMessage()
            .html("<p>Hi</p>")
            .sign({ sign: mark("signed-1") })
            .encrypt({ encrypt: mark("encrypted-1") });
        const mail = message.build();

        message.sign({ sign: mark("signed-2") }).encrypt({ encrypt: mark("encrypted-2") });

        await expect(mail).resolves.toHaveProperty("subject", "Hi signed-1 encrypted-1");
    });

    it.each([
        ["file", (message: MailMessage) => message.icalEventFromFile("/bob.ics"), { path: "/bob.ics" }],
        ["URL", (message: MailMessage) => message.icalEventFromUrl("https://example.com/bob.ics"), { href: "https://example.com/bob.ics" }],
    ])("should not send an earlier calendar event instead of a later %s", async (_, change, icalEvent) => {
        expect.assertions(2);

        const message = createMessage()
            .html("<p>Hi</p>")
            .icalEvent((calendar) => calendar.name("For Alice"));

        await expect(message.build()).resolves.toHaveProperty("icalEvent.content", expect.stringContaining("For Alice"));
        await expect(change(message).build()).resolves.toHaveProperty("icalEvent", icalEvent);
    });

    it("should not render generated text when the base of a batch changes during its build", async () => {
        expect.assertions(4);

        const templates: string[] = [];
        const base = createMessage().html("<p>Hello {{name}}</p>");
        const batch = sendBatch(base, {
            render: (template) => {
                templates.push(template);

                return template.replace("{{name}}", "<b>you</b>");
            },
        });

        base.html("<p>Other</p>");

        await expect(batch).resolves.toStrictEqual([
            ["<p>Hello <b>you</b></p>", "Hello you"],
            ["<p>Hello <b>you</b></p>", "Hello you"],
        ]);
        expect(templates).not.toContain("Hello {{name}}");
    });
});
