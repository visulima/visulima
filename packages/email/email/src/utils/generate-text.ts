/**
 * Generates the plain text version of an HTML body.
 *
 * `html-to-text` is loaded on first use, so that consumers who never need it don't pay its bundle/load cost.
 * @param html HTML body of a mail, already rendered.
 * @returns Text with line breaks and links in brackets.
 */
const generateText = async (html: string): Promise<string> => {
    const { default: htmlToText } = await import("../template-engines/html-to-text");

    return htmlToText(html);
};

export default generateText;
