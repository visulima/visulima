const QUOTED_STRING_REGEX = /"(?:[^"\\]|\\.)*"/gu;
const MEDIA_TYPE_START_REGEX = /^\s*[\w!#$%&'*+.^`|~-]+\/[\w!#$%&'*+.^`|~-]+\s*(?:;|$)/u;

const getEssence = (contentType: string): string => (contentType.split(";", 1)[0] as string).trim().toLowerCase();

/**
 * Whether a value names exactly one media type.
 *
 * Browsers read a comma outside quotes as the start of another value and use the last one that is a
 * media type: `image/png; a=b, text/html` is HTML to them. In `video/webm;codecs=vp8,opus`, which they
 * send for recordings, the part after the comma is none, so it stays a video.
 */
export const isSingleMediaType = (contentType: string): boolean => {
    const [first = "", ...others] = contentType.replaceAll(QUOTED_STRING_REGEX, "").split(",");

    return MEDIA_TYPE_START_REGEX.test(first) && !others.some((other) => MEDIA_TYPE_START_REGEX.test(other));
};

/** Whether a content type is that of an image without scripts, which SVG can contain. */
export const isRasterImage = (contentType: string): boolean => {
    const essence = getEssence(contentType);

    return essence.startsWith("image/") && !essence.endsWith("+xml");
};

/**
 * The content type header of an uploaded file, with the headers that keep the file from acting as a
 * page of the site that serves it.
 *
 * `sandbox` stops the scripts of a document the browser would run on this origin, and still shows it. It
 * is limited to those documents, because it also stops the PDF viewer of some browsers.
 * @param contentType Content type of the file.
 * @param allowScripts Whether the scripts of such a document may run.
 */
export const createFileTypeHeaders = (contentType: string, allowScripts: boolean): Record<string, string> => {
    const essence = getEssence(contentType);
    const canRunScripts =
        essence === "text/html" ||
        essence === "text/xsl" ||
        essence.endsWith("/xml") ||
        essence.endsWith("+xml") ||
        // Its parts have types of their own.
        essence.startsWith("multipart/");

    return { "Content-Type": contentType, ...(canRunScripts && !allowScripts && { "Content-Security-Policy": "sandbox" }), "X-Content-Type-Options": "nosniff" };
};
