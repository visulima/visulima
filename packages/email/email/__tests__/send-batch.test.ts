import { describe, expect, it } from "vitest";

import type { EmailEncrypter, EmailSigner } from "../src/crypto";
import { createMail } from "../src/mail";
import MailMessage from "../src/mail-message";
import mockProvider from "../src/providers/mock/provider";
import type { MockEmailEntry } from "../src/providers/mock/types";
import type { Receipt } from "../src/types";

const collect = async (iterable: AsyncIterable<Receipt>): Promise<Receipt[]> => {
    const out: Receipt[] = [];

    for await (const receipt of iterable) {
        out.push(receipt);
    }

    return out;
};

describe("mail.sendBatch", () => {
    it("sends one message per personalization, overriding recipients", async () => {
        expect.assertions(3);

        const provider = mockProvider();
        const inbox = provider.getInstance?.() as MockEmailEntry[];
        const mail = createMail(provider);

        const receipts = await collect(
            mail.sendBatch({ from: { email: "a@x.com" }, subject: "Hello", text: "hi" }, [
                { to: { email: "b@x.com" } },
                { subject: "Custom", to: { email: "c@x.com" } },
            ]),
        );

        const firstRecipient = (entry: MockEmailEntry): string | undefined => {
            const { to } = entry.options;

            if (Array.isArray(to)) {
                return to[0]?.email;
            }

            return to.email;
        };
        const recipients = inbox.map((entry) => firstRecipient(entry));

        expect(receipts.every((receipt) => receipt.successful)).toBe(true);
        expect(recipients).toStrictEqual(["b@x.com", "c@x.com"]);
        expect(inbox[1]?.options.subject).toBe("Custom");
    });

    it("renders subject/html/text per recipient via the renderer", async () => {
        expect.assertions(2);

        const provider = mockProvider();
        const inbox = provider.getInstance?.() as MockEmailEntry[];
        const mail = createMail(provider);

        const render = (template: string, data: Record<string, unknown>): string => template.replaceAll("{{name}}", String(data.name));

        await collect(
            mail.sendBatch(
                { from: { email: "a@x.com" }, html: "<p>Hi {{name}}</p>", subject: "Hi {{name}}", text: "Hi {{name}}" },
                [{ data: { name: "Bob" }, to: { email: "bob@x.com" } }],
                { render },
            ),
        );

        expect(inbox[0]?.options.subject).toBe("Hi Bob");
        expect(inbox[0]?.options.html).toBe("<p>Hi Bob</p>");
    });

    it("stops early when the abort signal is already aborted", async () => {
        expect.assertions(1);

        const provider = mockProvider();
        const mail = createMail(provider);
        const controller = new AbortController();

        controller.abort();

        const receipts = await collect(
            mail.sendBatch({ from: { email: "a@x.com" }, subject: "Hi", text: "hi" }, [{ to: { email: "b@x.com" } }], { signal: controller.signal }),
        );

        expect(receipts[0]?.successful).toBe(false);
    });

    it.each([1, 2])("accepts a MailMessage without a recipient as the base (concurrency %i)", async (concurrency) => {
        expect.assertions(3);

        const provider = mockProvider();
        const inbox = provider.getInstance?.() as MockEmailEntry[];
        const base = new MailMessage().from("a@x.com").subject("Hello").text("hi");

        const receipts = await collect(createMail(provider).sendBatch(base, [{ to: { email: "b@x.com" } }, { to: { email: "c@x.com" } }], { concurrency }));

        expect(receipts.map((receipt) => receipt.successful)).toStrictEqual([true, true]);
        expect(inbox.map((entry) => entry.options.to)).toStrictEqual([{ email: "b@x.com" }, { email: "c@x.com" }]);
        expect(base.getTo()).toStrictEqual([]);
    });

    it("sends the same for a MailMessage with and without a recipient", async () => {
        expect.assertions(1);

        const send = async (base: MailMessage): Promise<unknown[]> => {
            const provider = mockProvider();

            await collect(createMail(provider).sendBatch(base, [{ to: { email: "b@x.com" } }]));

            return (provider.getInstance?.() as MockEmailEntry[]).map((entry) => entry.options);
        };
        const createBase = (): MailMessage => new MailMessage().from("a@x.com").cc("d@x.com").subject("Hello").html("<p>hi</p>");

        await expect(send(createBase())).resolves.toStrictEqual(await send(createBase().to("ignored@x.com")));
    });

    it("still needs a recipient when the base is signed or encrypted, which happens before the personalization", async () => {
        expect.assertions(3);

        const provider = mockProvider();
        const inbox = provider.getInstance?.() as MockEmailEntry[];
        const signer: EmailSigner = { sign: (email) => Promise.resolve(email) };
        const encrypter: EmailEncrypter = { encrypt: (email) => Promise.resolve(email) };
        const createBase = (): MailMessage => new MailMessage().from("a@x.com").subject("Hello").text("hi");
        const send = async (base: MailMessage): Promise<Receipt[]> => collect(createMail(provider).sendBatch(base, [{ to: { email: "b@x.com" } }]));

        await expect(send(createBase().sign(signer))).rejects.toThrow("At least one recipient is required");
        await expect(send(createBase().encrypt(encrypter))).rejects.toThrow("At least one recipient is required");
        expect(inbox).toStrictEqual([]);
    });
});
