import { readFileSync } from "@visulima/fs";
import { parse } from "jsonc-parser";

/**
 * Reads a JSON or JSONC file. Most configs are strict JSON, so the native `JSON.parse` runs first
 * and `jsonc-parser` only handles files it rejects (comments, trailing commas, recoverable errors).
 */
const readJsonc = (jsonPath: string): unknown => {
    const content = readFileSync(jsonPath, { buffer: false });

    try {
        return JSON.parse(content);
    } catch {
        return parse(content) as unknown;
    }
};

export default readJsonc;
