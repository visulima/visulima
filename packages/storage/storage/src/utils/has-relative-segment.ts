// Spaces and control characters behind the dots count as part of them: a URL drops them at its end, and
// Windows drops trailing spaces. A `?` or `#` ends the path of a URL.
/* eslint-disable no-control-regex -- control characters are what they look for */
const RELATIVE_SEGMENT_REGEX = /^\.{1,2}[\u0000-\u0020]*(?:[?#]|$)/;
const LEAVING_SEGMENT_REGEX = /^(?:\.\.[\u0000-\u0020]*$|\.{1,2}[\u0000-\u0020]*[?#])/;
const EMPTY_SEGMENT_REGEX = /^[\u0000-\u0020]*$/;
/* eslint-enable no-control-regex */

// Several storage SDKs put a key into a URL as it is. A URL drops tabs and line breaks and resolves
// percent-encoded dots, and a server may decode an encoded separator before it resolves the path.
const toSegments = (value: string): string[] =>
    value
        .replaceAll(/[\t\n\r]/gu, "")
        .replaceAll(/%2e/giu, ".")
        .replaceAll(/%(?:2f|5c)/giu, "/")
        .split(/[/\\]/);

/**
 * Whether a key has a `.` or `..` segment, on either separator, so that it is another spelling of
 * a different key.
 */
export const hasRelativeSegment = (value: string): boolean => toSegments(value).some((segment) => RELATIVE_SEGMENT_REGEX.test(segment));

/**
 * Whether a name addresses something other than a file below its folder: it has a `..` segment, or it
 * is empty or ends in `.`, which is the folder itself. `x/..` is the folder `x` is in. A `.` in front of
 * a file, as in `./x`, is harmless, and uploads of earlier releases can be stored under such a name.
 */
export const leavesFolder = (value: string): boolean => {
    const segments = toSegments(value);

    return (
        segments.some((segment) => LEAVING_SEGMENT_REGEX.test(segment)) ||
        RELATIVE_SEGMENT_REGEX.test(segments.findLast((segment) => !EMPTY_SEGMENT_REGEX.test(segment)) ?? ".")
    );
};
