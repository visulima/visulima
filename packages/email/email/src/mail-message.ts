import { basename } from "node:path";
import { fileURLToPath } from "node:url";

import type { ICalCalendar } from "ical-generator";

import type { AttachmentDataOptions, AttachmentOptions } from "./attachment-helpers";
import { detectMimeType, generateContentId, readFileAsBuffer } from "./attachment-helpers";
import type { EmailEncrypter, EmailSigner } from "./crypto";
import type { TemplateRenderer } from "./template-engines/types";
import type { Attachment, CalendarEventOptions, EmailAddress, EmailHeaders, EmailOptions, Priority } from "./types";
import type { Logger } from "./utils/create-logger";
import { createLogger } from "./utils/create-logger";
import generateText from "./utils/generate-text";
import headersToRecord from "./utils/headers-to-record";

type AddressInput = EmailAddress | EmailAddress[] | string | string[];

/**
 * Lazily loads the `ical-generator` factory.
 *
 * `ical-generator` is only needed when a calendar event is built from a callback, which is resolved
 * exclusively on the async `build()` path. Importing it lazily keeps it out of the eager module
 * graph so consumers who never attach a calendar event don't pay its bundle/load cost.
 * @returns The default-exported `ical` factory.
 */
const loadIcal = async (): Promise<typeof import("ical-generator").default> => {
    const module = await import("ical-generator");

    return module.default;
};

const normalizeAddresses = (address: AddressInput): EmailAddress[] => {
    if (Array.isArray(address)) {
        // eslint-disable-next-line arrow-body-style
        return address.map((addr) => {
            return typeof addr === "string" ? { email: addr } : addr;
        });
    }

    return typeof address === "string" ? [{ email: address }] : [address];
};

/**
 * Mail message builder - provides fluent interface for building emails.
 */
class MailMessage {
    private fromAddress?: EmailAddress;

    private toAddresses: EmailAddress[] = [];

    private ccAddresses: EmailAddress[] = [];

    private bccAddresses: EmailAddress[] = [];

    private subjectText = "";

    private textContent?: string;

    // Text generated from the current HTML. Kept apart from the text of the caller, because it must go with the HTML:
    // a message that is used again for someone else would send them the old text.
    private generatedText?: string;

    // Charset for text content (accessible via getTextCharset())
    private textCharset = "utf8";

    // Controls whether text should be auto-generated from HTML.
    private autoTextEnabled = true;

    private htmlContent?: string;

    // Charset for HTML content (accessible via getHtmlCharset())
    private htmlCharset = "utf8";

    private dateValue?: Date;

    private returnPathAddress?: EmailAddress;

    private senderAddress?: EmailAddress;

    private headers: Record<string, string> = {};

    private attachments: Attachment[] = [];

    private replyToAddress?: EmailAddress;

    private priorityValue?: Priority;

    private tagsValue: string[] = [];

    private idempotencyKeyValue?: string;

    private signer?: EmailSigner;

    private encrypter?: EmailEncrypter;

    private logger?: Logger;

    private icalEventData?: CalendarEventOptions & { content?: string; href?: string; path?: string };

    // Deferred calendar builder; resolved to `content` lazily during build() so `ical-generator`
    // stays out of the eager module graph.
    private icalEventBuilder?: { build: (calendar: ICalCalendar) => void; options?: CalendarEventOptions };

    /**
     * Sets the sender address.
     * @param address The sender email address (string or EmailAddress object).
     * @returns This instance for method chaining.
     */
    public from(address: EmailAddress | string): this {
        this.fromAddress = typeof address === "string" ? { email: address } : address;

        return this;
    }

    /**
     * Sets the recipient address(es).
     * @param address The recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public to(address: AddressInput): this {
        this.toAddresses.length = 0;
        this.toAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Sets the CC recipient address(es).
     * @param address The CC recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public cc(address: AddressInput): this {
        this.ccAddresses.length = 0;
        this.ccAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Sets the BCC recipient address(es).
     * @param address The BCC recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public bcc(address: AddressInput): this {
        this.bccAddresses.length = 0;
        this.bccAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Sets the subject line for the email message.
     * @param text The subject text to set.
     * @returns This instance for method chaining.
     */
    public subject(text: string): this {
        this.subjectText = text;

        return this;
    }

    /**
     * Sets the plain text content of the email.
     * @param content The plain text content to set.
     * @param charset Optional charset for the text content (default: 'utf8').
     * @returns This instance for method chaining.
     */
    public text(content: string, charset: string = "utf8"): this {
        this.textContent = content;
        this.textCharset = charset;

        return this;
    }

    /**
     * Sets the HTML content of the email.
     * @param content The HTML content to set.
     * @param charset Optional charset for the HTML content (default: 'utf8').
     * @returns This instance for method chaining.
     */
    public html(content: string, charset: string = "utf8"): this {
        this.htmlContent = content;
        this.htmlCharset = charset;
        this.generatedText = undefined;

        return this;
    }

    /**
     * Sets a custom email header.
     * @param name The header name to set.
     * @param value The header value to set.
     * @returns This instance for method chaining.
     */
    public header(name: string, value: string): this {
        this.headers[name] = value;

        return this;
    }

    /**
     * Sets multiple headers.
     * Accepts both Record&lt;string, string> and ImmutableHeaders.
     * @param headers The headers to set (Record or ImmutableHeaders).
     * @returns This instance for method chaining.
     */
    public setHeaders(headers: EmailHeaders): this {
        const headersRecord = headersToRecord(headers);

        Object.assign(this.headers, headersRecord);

        return this;
    }

    /**
     * Attaches a file from path (reads file from filesystem).
     * Similar to Laravel's attach() method.
     * @param filePath The absolute or relative filesystem path to the file to attach.
     * @param options Optional attachment configuration (filename, contentType, etc.).
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.attachFromPath('/path/to/file.pdf')
     * message.attachFromPath('/path/to/file.pdf', { filename: 'custom-name.pdf' })
     * ```
     */
    public async attachFromPath(filePath: string, options?: AttachmentOptions): Promise<this> {
        try {
            const content = await readFileAsBuffer(filePath);
            const filename = options?.filename ?? (basename(filePath) || "attachment");
            const contentType = options?.contentType ?? detectMimeType(filename);

            this.attachments.push({
                cid: options?.cid,
                content,
                contentDisposition: options?.contentDisposition ?? "attachment",
                contentType,
                encoding: options?.encoding,
                filename,
                headers: options?.headers,
            });

            if (this.logger) {
                this.logger.debug(`Attachment added from path: ${filePath}`, { contentType, filename });
            }
        } catch (error) {
            if (this.logger) {
                this.logger.error(`Failed to attach file from path: ${filePath}`, error);
            }

            throw error;
        }

        return this;
    }

    /**
     * Attaches raw data (string or Buffer).
     * Similar to Laravel's attachData() method.
     * @param content The content to attach (string or Buffer).
     * @param options Attachment options including filename.
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.attachData(Buffer.from('content'), 'file.txt')
     * message.attachData('content', 'file.txt', { contentType: 'text/plain' })
     * ```
     */
    public attachData(content: string | Buffer, options: AttachmentDataOptions): this {
        const contentType = options.contentType ?? detectMimeType(options.filename);

        this.attachments.push({
            cid: options.cid,
            content,
            contentDisposition: options.contentDisposition ?? "attachment",
            contentType,
            encoding: options.encoding,
            filename: options.filename,
            headers: options.headers,
        });

        if (this.logger) {
            this.logger.debug("Attachment added from data", { contentType, filename: options.filename });
        }

        return this;
    }

    /**
     * Embeds an inline attachment from file path (for images in HTML).
     * Similar to Laravel's embed() method.
     * Returns the Content-ID that can be used in HTML: &lt;img src="cid:{cid}">.
     * @param filePath The path to the file to embed.
     * @param options Optional attachment options (filename, contentType, etc.).
     * @returns The Content-ID string that can be used in HTML.
     * @example
     * ```ts
     * const cid = await message.embedFromPath('/path/to/logo.png')
     * message.html(`<img src="cid:${cid}">`)
     * ```
     */
    public async embedFromPath(filePath: string, options?: Omit<AttachmentOptions, "contentDisposition" | "cid">): Promise<string> {
        try {
            const content = await readFileAsBuffer(filePath);
            const filename = options?.filename ?? (basename(filePath) || "inline");
            const contentType = options?.contentType ?? detectMimeType(filename);
            const cid = generateContentId(filename);

            this.attachments.push({
                cid,
                content,
                contentDisposition: "inline",
                contentType,
                filename,
            });

            if (this.logger) {
                this.logger.debug(`Inline attachment embedded from path: ${filePath}`, { cid, contentType, filename });
            }

            return cid;
        } catch (error) {
            if (this.logger) {
                this.logger.error(`Failed to embed file from path: ${filePath}`, error);
            }

            throw error;
        }
    }

    /**
     * Embeds raw data as inline attachment (for images in HTML).
     * Similar to Laravel's embedData() method.
     * Returns the Content-ID that can be used in HTML: &lt;img src="cid:{cid}">.
     * @param content The content to embed (string or Buffer).
     * @param filename The filename for the embedded attachment.
     * @param options Optional attachment options (contentType, etc.).
     * @returns The Content-ID string that can be used in HTML.
     * @example
     * ```ts
     * const imageBuffer = Buffer.from('...')
     * const cid = message.embedData(imageBuffer, 'logo.png', { contentType: 'image/png' })
     * message.html(`<img src="cid:${cid}">`)
     * ```
     */
    public embedData(content: string | Buffer, filename: string, options?: Omit<AttachmentDataOptions, "filename" | "contentDisposition" | "cid">): string {
        const contentType = options?.contentType ?? detectMimeType(filename);
        const cid = generateContentId(filename);

        this.attachments.push({
            cid,
            content,
            contentDisposition: "inline",
            contentType,
            filename,
        });

        if (this.logger) {
            this.logger.debug("Inline attachment embedded from data", { cid, contentType, filename });
        }

        return cid;
    }

    /**
     * Sets the reply-to address.
     * @param address The reply-to email address (string or EmailAddress object).
     * @returns This instance for method chaining.
     */
    public replyTo(address: EmailAddress | string): this {
        this.replyToAddress = typeof address === "string" ? { email: address } : address;

        return this;
    }

    /**
     * Sets the date header for the email.
     * @param date The date to set (Date object or ISO string).
     * @returns This instance for method chaining.
     */
    public date(date: Date | string): this {
        this.dateValue = typeof date === "string" ? new Date(date) : date;

        if (this.logger) {
            this.logger.debug("Date header set", { date: this.dateValue.toISOString() });
        }

        return this;
    }

    /**
     * Sets the return-path address (bounce address).
     * @param address The return-path email address (string or EmailAddress object).
     * @returns This instance for method chaining.
     */
    public returnPath(address: EmailAddress | string): this {
        this.returnPathAddress = typeof address === "string" ? { email: address } : address;

        if (this.logger) {
            this.logger.debug("Return-path address set", { returnPath: this.returnPathAddress.email });
        }

        return this;
    }

    /**
     * Sets the sender address (different from From - used when From contains multiple addresses).
     * @param address The sender email address (string or EmailAddress object).
     * @returns This instance for method chaining.
     */
    public sender(address: EmailAddress | string): this {
        this.senderAddress = typeof address === "string" ? { email: address } : address;

        if (this.logger) {
            this.logger.debug("Sender address set", { sender: this.senderAddress.email });
        }

        return this;
    }

    /**
     * Adds recipient address(es) without replacing existing ones.
     * @param address The recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public addTo(address: AddressInput): this {
        this.toAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Adds CC recipient address(es) without replacing existing ones.
     * @param address The CC recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public addCc(address: AddressInput): this {
        this.ccAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Adds BCC recipient address(es) without replacing existing ones.
     * @param address The BCC recipient email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public addBcc(address: AddressInput): this {
        this.bccAddresses.push(...normalizeAddresses(address));

        return this;
    }

    /**
     * Adds reply-to address(es) without replacing existing ones.
     * @param address The reply-to email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public addReplyTo(address: EmailAddress | string | (EmailAddress | string)[]): this {
        const addresses = Array.isArray(address) ? address : [address];

        if (addresses.length > 0) {
            const firstAddress = addresses[0];

            this.replyToAddress = typeof firstAddress === "string" ? { email: firstAddress } : firstAddress;
        }

        return this;
    }

    /**
     * Adds from address(es) without replacing existing ones.
     * @param address The sender email address(es) (string, EmailAddress, or arrays of either).
     * @returns This instance for method chaining.
     */
    public addFrom(address: EmailAddress | string | (EmailAddress | string)[]): this {
        const addresses = Array.isArray(address) ? address : [address];

        if (addresses.length > 0) {
            const firstAddress = addresses[0];

            this.fromAddress = typeof firstAddress === "string" ? { email: firstAddress } : firstAddress;
        }

        return this;
    }

    /**
     * Sets the email priority.
     * @param priority The priority level ('high', 'normal', or 'low').
     * @returns This instance for method chaining.
     */
    public priority(priority: Priority): this {
        this.priorityValue = priority;

        return this;
    }

    /**
     * Sets email tags for categorization.
     * @param tags The tags to set (string or array of strings).
     * @returns This instance for method chaining.
     */
    public tags(tags: string | string[]): this {
        this.tagsValue = Array.isArray(tags) ? tags : [tags];

        return this;
    }

    /**
     * Sets an idempotency key so the provider can drop a repeated send of the same message.
     * Honoured only by providers that declare `features.idempotency`.
     * @param key The caller-chosen key, unique per logical message.
     * @returns This instance for method chaining.
     */
    public idempotencyKey(key: string): this {
        this.idempotencyKeyValue = key;

        return this;
    }

    /**
     * Signs the email message with an S/MIME signer.
     *
     * DKIM is not accepted here and `DkimSigner` deliberately does not satisfy `EmailSigner`: a
     * DKIM signature commits to the serialized MIME message, which does not exist at this layer.
     * Configure it on a transport that writes raw MIME instead — `smtpProvider({ dkim: {...} })`.
     * @param signer The signer instance to use.
     * @example
     * ```ts
     * import { createSmimeSigner } from '@visulima/email/crypto';
     * const signer = createSmimeSigner({
     *   certificate: '/path/to/certificate.crt',
     *   privateKey: '/path/to/private-key.pem'
     * });
     * message.sign(signer)
     * ```
     */
    public sign(signer: EmailSigner): this {
        this.signer = signer;

        if (this.logger) {
            this.logger.debug("Email signer configured");
        }

        return this;
    }

    /**
     * Encrypts the email message using an encrypter (S/MIME).
     * @param encrypter The encrypter instance to use.
     * @example
     * ```ts
     * import { createSmimeEncrypter } from '@visulima/email/crypto';
     * const encrypter = createSmimeEncrypter({
     *   certificates: '/path/to/certificate.crt'
     * });
     * message.encrypt(encrypter)
     * ```
     */
    public encrypt(encrypter: EmailEncrypter): this {
        this.encrypter = encrypter;

        if (this.logger) {
            this.logger.debug("Email encrypter configured");
        }

        return this;
    }

    /**
     * Sets the logger instance for this message.
     * @param logger The logger instance (Console) to use for logging.
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.logger(console)
     * ```
     */
    public setLogger(logger: Console): this {
        this.logger = createLogger("MailMessage", logger);

        return this;
    }

    /**
     * Attach a calendar event and define contents as string or function.
     * @param contents The calendar content as a string or a function that receives an ICalCalendar instance.
     * @param options Optional calendar event options (method, alternativeText).
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.icalEvent((calendar) => {
     *   calendar.createEvent({
     *     start: new Date(),
     *     summary: 'Meeting'
     *   });
     * })
     * message.icalEvent('BEGIN:VCALENDAR...')
     * ```
     */
    public icalEvent(contents: ((calendar: ICalCalendar) => void) | string, options?: CalendarEventOptions): this {
        if (typeof contents === "function") {
            // Defer serialization to build() so `ical-generator` is only loaded when actually needed.
            this.icalEventBuilder = { build: contents, options };
            this.icalEventData = undefined;
        } else {
            this.icalEventBuilder = undefined;
            this.icalEventData = { content: contents, ...options };
        }

        if (this.logger) {
            this.logger.debug("Calendar event attached", { method: options?.method });
        }

        return this;
    }

    /**
     * Attach a calendar event and load contents from a file.
     * @param file The file path (string or URL) to load the calendar event from.
     * @param options Optional calendar event options (method, alternativeText).
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.icalEventFromFile('/path/to/event.ics')
     * message.icalEventFromFile(new URL('file:///path/to/event.ics'))
     * ```
     */
    public icalEventFromFile(file: string | URL, options?: CalendarEventOptions): this {
        const filePath = typeof file === "string" ? file : fileURLToPath(file);

        this.icalEventBuilder = undefined;
        this.icalEventData = { path: filePath, ...options };

        if (this.logger) {
            this.logger.debug(`Calendar event attached from file: ${filePath}`, { method: options?.method });
        }

        return this;
    }

    /**
     * Attach a calendar event and load contents from a URL.
     * @param url The URL to fetch the calendar event from.
     * @param options Optional calendar event options (method, alternativeText).
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * message.icalEventFromUrl('https://example.com/event.ics')
     * ```
     */
    public icalEventFromUrl(url: string, options?: CalendarEventOptions): this {
        this.icalEventBuilder = undefined;
        this.icalEventData = { href: url, ...options };

        if (this.logger) {
            this.logger.debug(`Calendar event attached from URL: ${url}`, { method: options?.method });
        }

        return this;
    }

    /**
     * Renders a template and sets as HTML content.
     * Accepts a render function for flexible template engine support.
     * @param render The template renderer function.
     * @param template The template content (string, React component, etc.).
     * @param data Optional data/variables to pass to the template.
     * @param options Optional renderer-specific options.
     * @param options.autoText Whether to auto-generate text version from HTML (default: true).
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * import { renderHandlebars } from '@visulima/email/template/handlebars';
     * message.view(renderHandlebars, '<h1>Hello {{name}}!</h1>', { name: 'John' })
     *
     * import { renderMjml } from '@visulima/email/template/mjml';
     * message.view(renderMjml, mjmlTemplate)
     *
     * import { renderReactEmail } from '@visulima/email/template/react-email';
     * message.view(renderReactEmail, <WelcomeEmail name="John" />)
     * ```
     */
    public async view(
        render: TemplateRenderer,
        template: unknown,
        data?: Record<string, unknown>,
        options?: { [key: string]: unknown; autoText?: boolean },
    ): Promise<this> {
        try {
            const autoTextEnabled = options?.autoText !== false;

            this.autoTextEnabled = autoTextEnabled;

            if (this.logger) {
                this.logger.debug("Rendering template", { autoText: autoTextEnabled });
            }

            const html = await render(template, data, options);

            this.html(html);

            if (autoTextEnabled && html) {
                await this.tryAutoGenerateText(html);
            }

            if (this.logger) {
                this.logger.debug("Template rendered successfully");
            }
        } catch (error) {
            if (this.logger) {
                this.logger.error("Failed to render template", error);
            }

            // eslint-disable-next-line preserve-caught-error
            throw new Error(`Failed to render template: ${(error as Error).message}`);
        }

        return this;
    }

    /**
     * Renders a text template and sets as text content.
     * @param render The template renderer function.
     * @param template The text template content.
     * @param data Optional data/variables to pass to the template.
     * @param options Optional renderer-specific options.
     * @returns This instance for method chaining.
     * @example
     * ```ts
     * import { renderHandlebars } from '@visulima/email/template/handlebars';
     * message.viewText(renderHandlebars, 'Hello {{name}}!', { name: 'John' })
     * ```
     */
    public async viewText(render: TemplateRenderer, template: string, data?: Record<string, unknown>, options?: Record<string, unknown>): Promise<this> {
        try {
            if (this.logger) {
                this.logger.debug("Rendering text template");
            }

            const text = await render(template, data, options);

            if (typeof text === "string") {
                this.text(text);

                if (this.logger) {
                    this.logger.debug("Text template rendered successfully");
                }
            } else {
                throw new TypeError("Text renderer must return a string");
            }
        } catch (error) {
            if (this.logger) {
                this.logger.error("Failed to render text template", error);
            }

            // eslint-disable-next-line preserve-caught-error
            throw new Error(`Failed to render text template: ${(error as Error).message}`);
        }

        return this;
    }

    /**
     * Builds the email options.
     * @param options Options for the build.
     * @param options.recipientOptional Whether `to` can be missing, because it is set on the built options later. A signed
     * or encrypted message always needs it: both read the recipients here. Defaults to `false`.
     * @returns The built email options ready for sending.
     * @throws {Error} When required fields (from, to, subject, content) are missing.
     */
    // eslint-disable-next-line sonarjs/cognitive-complexity
    public async build(options?: { recipientOptional?: boolean }): Promise<EmailOptions> {
        if (this.logger) {
            this.logger.debug("Building email message");
        }

        if (!this.fromAddress) {
            this.throwAndLogError("From address is required", "Build failed: from address is required");
        }

        if (this.toAddresses.length === 0 && (!options?.recipientOptional || this.signer || this.encrypter)) {
            this.throwAndLogError("At least one recipient is required", "Build failed: at least one recipient is required");
        }

        if (!this.subjectText) {
            this.throwAndLogError("Subject is required", "Build failed: subject is required");
        }

        if (!this.textContent && !this.htmlContent) {
            this.throwAndLogError("Either text or html content is required", "Build failed: either text or html content is required");
        }

        // The message can be used again for someone else while this mail is built, or waits in a queue. So everything is
        // copied before the first `await`.
        const { autoTextEnabled, encrypter, generatedText, htmlContent: html, icalEventBuilder, signer, textContent } = this;
        const to = [...this.toAddresses];
        const cc = [...this.ccAddresses];
        const bcc = [...this.bccAddresses];

        let emailOptions: EmailOptions = {
            from: this.fromAddress,
            html,
            subject: this.subjectText,
            text: textContent,
            to: to.length === 1 ? (to[0] as EmailAddress) : to,
        };

        if (cc.length > 0) {
            emailOptions.cc = cc.length === 1 ? cc[0] : cc;
        }

        if (bcc.length > 0) {
            emailOptions.bcc = bcc.length === 1 ? bcc[0] : bcc;
        }

        if (Object.keys(this.headers).length > 0) {
            emailOptions.headers = { ...this.headers };
        }

        if (this.attachments.length > 0) {
            emailOptions.attachments = [...this.attachments];

            if (this.logger) {
                // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                this.logger.debug(`Email includes ${this.attachments.length} attachment(s)`);
            }
        }

        if (this.replyToAddress) {
            emailOptions.replyTo = this.replyToAddress;
        }

        if (this.priorityValue) {
            emailOptions.priority = this.priorityValue;
        }

        if (this.tagsValue.length > 0) {
            emailOptions.tags = [...this.tagsValue];
        }

        if (this.idempotencyKeyValue !== undefined) {
            emailOptions.idempotencyKey = this.idempotencyKeyValue;
        }

        if (this.icalEventData) {
            emailOptions.icalEvent = this.icalEventData;
        }

        // Add date header if set
        if (this.dateValue) {
            emailOptions.headers = {
                ...headersToRecord(emailOptions.headers ?? {}),
                Date: this.dateValue.toUTCString(),
            };
        }

        // Add return-path header if set
        if (this.returnPathAddress) {
            emailOptions.headers = {
                ...headersToRecord(emailOptions.headers ?? {}),
                "Return-Path": this.returnPathAddress.email,
            };
        }

        // Add sender header if set
        if (this.senderAddress) {
            emailOptions.headers = {
                ...headersToRecord(emailOptions.headers ?? {}),
                Sender: this.senderAddress.email,
            };
        }

        if (html && !textContent && autoTextEnabled) {
            try {
                emailOptions.text = generatedText ?? await generateText(html);

                // Only kept for the HTML it belongs to.
                if (this.htmlContent === html) {
                    this.generatedText = emailOptions.text;
                }

                if (this.logger) {
                    this.logger.debug("Auto-generated text content from HTML");
                }
            } catch {
                if (this.logger) {
                    this.logger.debug("Failed to convert HTML to text; proceeding without text content.");
                }
            }
        }

        if (icalEventBuilder) {
            const ical = await loadIcal();
            const calendar = ical();

            icalEventBuilder.build(calendar);

            emailOptions.icalEvent = { content: calendar.toString(), ...icalEventBuilder.options };
        }

        if (this.logger && emailOptions.icalEvent) {
            this.logger.debug("Email includes calendar event");
        }

        const summary = { bcc: bcc.length, cc: cc.length, hasHtml: !!html, hasText: !!emailOptions.text, to: to.length };

        if (signer) {
            if (this.logger) {
                this.logger.debug("Signing email message");
            }

            emailOptions = await signer.sign(emailOptions);

            if (this.logger) {
                this.logger.debug("Email message signed successfully");
            }
        }

        if (encrypter) {
            if (this.logger) {
                this.logger.debug("Encrypting email message");
            }

            emailOptions = await encrypter.encrypt(emailOptions);

            if (this.logger) {
                this.logger.debug("Email message encrypted successfully");
            }
        }

        if (this.logger) {
            this.logger.debug("Email message built successfully", summary);
        }

        return emailOptions;
    }

    // Getter methods

    /**
     * Gets the subject of the email.
     * @returns The subject text or empty string if not set.
     */
    public getSubject(): string {
        return this.subjectText;
    }

    /**
     * Gets the from address.
     * @returns The from address or undefined if not set.
     */
    public getFrom(): EmailAddress | undefined {
        return this.fromAddress;
    }

    /**
     * Gets the recipient addresses.
     * @returns Array of recipient addresses.
     */
    public getTo(): EmailAddress[] {
        return [...this.toAddresses];
    }

    /**
     * Gets the CC recipient addresses.
     * @returns Array of CC recipient addresses.
     */
    public getCc(): EmailAddress[] {
        return [...this.ccAddresses];
    }

    /**
     * Gets the BCC recipient addresses.
     * @returns Array of BCC recipient addresses.
     */
    public getBcc(): EmailAddress[] {
        return [...this.bccAddresses];
    }

    /**
     * Gets the reply-to address.
     * @returns The reply-to address or undefined if not set.
     */
    public getReplyTo(): EmailAddress | undefined {
        return this.replyToAddress;
    }

    /**
     * Gets the sender address.
     * @returns The sender address or undefined if not set.
     */
    public getSender(): EmailAddress | undefined {
        return this.senderAddress;
    }

    /**
     * Gets the return-path address.
     * @returns The return-path address or undefined if not set.
     */
    public getReturnPath(): EmailAddress | undefined {
        return this.returnPathAddress;
    }

    /**
     * Gets the date header.
     * @returns The date or undefined if not set.
     */
    public getDate(): Date | undefined {
        return this.dateValue;
    }

    /**
     * Gets the priority of the email.
     * @returns The priority ('high', 'normal', 'low') or undefined if not set.
     */
    public getPriority(): Priority | undefined {
        return this.priorityValue;
    }

    /**
     * Gets the plain text content: the one that was set, or the one generated from the HTML.
     * @returns The text content or undefined if there is none.
     */
    public getTextBody(): string | undefined {
        return this.hasGeneratedText() ? this.generatedText : this.textContent;
    }

    /**
     * Whether the plain text content is generated from the HTML, and not set by the caller.
     * @returns `true` after `view()` or `build()` generated it.
     */
    public hasGeneratedText(): boolean {
        return !this.textContent && this.generatedText !== undefined;
    }

    /**
     * Gets the charset for the text content.
     * @returns The text charset (default: 'utf8').
     */
    public getTextCharset(): string {
        return this.textCharset;
    }

    /**
     * Gets the HTML content.
     * @returns The HTML content or undefined if not set.
     */
    public getHtmlBody(): string | undefined {
        return this.htmlContent;
    }

    /**
     * Gets the charset for the HTML content.
     * @returns The HTML charset (default: 'utf8').
     */
    public getHtmlCharset(): string {
        return this.htmlCharset;
    }

    /**
     * Gets the attachments.
     * @returns Array of attachments.
     */
    public getAttachments(): Attachment[] {
        return [...this.attachments];
    }

    /**
     * Attempts to auto-generate text content from HTML.
     * @param html The HTML content to convert.
     * @private
     */
    private async tryAutoGenerateText(html: string): Promise<void> {
        try {
            if (!this.textContent) {
                const text = await generateText(html);

                if (this.htmlContent === html) {
                    this.generatedText = text || undefined;
                }
            }

            if (this.logger) {
                this.logger.debug("Auto-generated text content from HTML template");
            }
        } catch (error) {
            if (this.logger) {
                this.logger.warn("Failed to auto-generate text from HTML template", error);
            }
        }
    }

    /**
     * Creates an error, logs it, and throws it.
     * @param message Error message to throw.
     * @param logMessage Optional log message (defaults to message).
     * @private
     */
    private throwAndLogError(message: string, logMessage?: string): never {
        const error = new Error(message);

        if (this.logger) {
            this.logger.error(logMessage ?? message);
        }

        throw error;
    }
}

export default MailMessage;
