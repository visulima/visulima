const isPlainObjectOrArray = (value: unknown): boolean => Array.isArray(value) || (value as { constructor?: unknown } | undefined)?.constructor === Object;

// What `new Error(message)` makes of it.
const coerceMessage = (message: unknown): string => {
    if (message === undefined) {
        return "";
    }

    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- same conversion as the Error constructor
    return String(message);
};

/**
 * Copies an error with all that is filtered as enumerable properties, except for its name and stack.
 * @param input Not changed.
 * @returns The copy, and the message as a text.
 */
const copyError = (input: Error): { copy: Error; message: string } => {
    const { message: inputMessage } = input as { message?: unknown };
    const rawMessage = coerceMessage(inputMessage);
    const copy = new Error(rawMessage);

    Object.defineProperties(copy, {
        // Enumerable for the walk below, so that it is filtered like any other property.
        message: {
            configurable: true,
            enumerable: true,
            value: Object.prototype.propertyIsEnumerable.call(input, "message") && isPlainObjectOrArray(inputMessage) ? inputMessage : rawMessage,
            writable: true,
        },
        name: {
            configurable: true,
            enumerable: false,
            value: input.name,
            writable: true,
        },
        stack: {
            configurable: true,
            enumerable: false,
            value: input.stack,
            writable: true,
        },
    });

    // @ts-expect-error we handle specific errors that have codes

    if (input.code !== undefined) {
        // @ts-expect-error we handle specific errors that have codes
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        copy.code = input.code;
    }

    // `message` and `stack` are on the copy already.
    const errorKeys = Object.keys(input).filter((key) => key !== "message" && key !== "stack");

    for (const key of errorKeys) {
        // @ts-expect-error we're literally iterating through attributes, these will exist
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        copy[key] = input[key];
    }

    return { copy, message: rawMessage };
};

export { coerceMessage };

export default copyError;
