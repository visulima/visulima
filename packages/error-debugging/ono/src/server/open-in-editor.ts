import { realpathSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";

// eslint-disable-next-line import/no-extraneous-dependencies
import { isAbsolute, normalize, relative, resolve as resolvePath } from "@visulima/path";
import launchEditorMiddleware from "launch-editor-middleware";

import Editors from "../../../../../shared/utils/editors";
import { getProcessPlatform } from "../utils/process";
import isTrustedRequest from "./is-trusted-request";

type EditorPayload = {
    column?: number;
    editor?: string;
    file?: string;
    line?: number;
};

type RequestBody = Record<string, unknown>;

type UniversalHandler = (request: IncomingMessage & { body?: RequestBody }, response: ServerResponse, next?: (error?: unknown) => void) => Promise<void>;

const respondWithError = (
    response: ServerResponse & { status?: (code: number) => ServerResponse & { send: (body: string) => void } },
    statusCode: 400 | 403,
    message = "Failed to open editor",
) => {
    if (typeof response.status === "function") {
        response.status(statusCode).send(message);

        return;
    }

    response.statusCode = statusCode;
    response.end(message);
};

// Backwards-compat named factories (breaking changes allowed, but keep minimal aliases)
type NodeHttpHandler = (request: IncomingMessage & { body?: RequestBody }, response: ServerResponse) => Promise<void>;

export type OpenInEditorOptions = {
    /**
     * Host names, without port, that the developer opens this server under besides `localhost` and its
     * subdomains, e.g. `["shop.test"]`. List a host name or IP address here as well when a proxy in front
     * of the server replaces the `Host` header.
     */
    allowedHosts?: string[];
    allowOutsideProject?: boolean;
    projectRoot?: string;
};

/**
 * Single universal handler factory for Node HTTP and Connect/Express.
 * Accepts POST JSON or GET query (?file&amp;line&amp;column&amp;editor).
 * Enforces projectRoot unless allowOutsideProject is true.
 * Refuses requests from other origins and for unknown host names, and starts only the editors the
 * editor selector offers; any other `editor` value falls back to the detected editor.
 * @example
 * ```typescript
 * const openInEditor = createOpenInEditorMiddleware({ projectRoot: process.cwd() })
 * // Node http
 * if (url.pathname === '/__open-in-editor') return openInEditor(req, res)
 * // Express/Connect
 * app.post('/__open-in-editor', openInEditor)
 * ```
 */
export const createOpenInEditorMiddleware = (options: OpenInEditorOptions = {}): UniversalHandler => {
    const parseRequestBody = async (request: IncomingMessage & { body?: RequestBody }): Promise<EditorPayload> => {
        const method = (request.method ?? "GET").toUpperCase();

        if (method === "POST") {
            if (request.body && typeof request.body === "object") {
                return request.body;
            }

            return new Promise((resolve) => {
                try {
                    let data = "";

                    const cleanup = () => {
                        if (typeof request.removeListener !== "function") {
                            return;
                        }

                        // eslint-disable-next-line @typescript-eslint/no-use-before-define -- cleanup and the handlers are mutually recursive; handlers reference cleanup so it must be declared first
                        request.removeListener("data", onData);
                        // eslint-disable-next-line @typescript-eslint/no-use-before-define -- cleanup and the handlers are mutually recursive; handlers reference cleanup so it must be declared first
                        request.removeListener("end", onEnd);
                        // eslint-disable-next-line @typescript-eslint/no-use-before-define -- cleanup and the handlers are mutually recursive; handlers reference cleanup so it must be declared first
                        request.removeListener("error", onError);
                    };

                    const onData = (chunk: unknown) => {
                        data += String(chunk);

                        if (data.length > 1_000_000) {
                            cleanup();
                            resolve({});
                        }
                    };

                    const onEnd = () => {
                        cleanup();

                        try {
                            resolve((data ? JSON.parse(data) : {}) as EditorPayload);
                        } catch {
                            resolve({});
                        }
                    };

                    const onError = () => {
                        cleanup();
                        resolve({});
                    };

                    request.on("data", onData);
                    request.on("end", onEnd);
                    request.on("error", onError);
                } catch {
                    resolve({});
                }
            });
        }

        const url = new URL(request.url ?? "", "http://localhost");

        return {
            column: Number(url.searchParams.get("column") ?? 1),
            editor: url.searchParams.get("editor") ?? undefined,
            file: url.searchParams.get("file") ?? undefined,
            line: Number(url.searchParams.get("line") ?? 1),
        };
    };

    const validateFilePath = (filePath: string | undefined, projectRoot: string, allowOutsideProject: boolean): string | undefined => {
        if (!filePath) {
            return undefined;
        }

        const absPath: string = isAbsolute(filePath) ? filePath : resolvePath(projectRoot, filePath);

        if (!allowOutsideProject) {
            try {
                // Resolve symlinks for both project root and target path
                const projectRootResolved: string = realpathSync(projectRoot);
                const targetResolved: string = realpathSync(absPath);

                // Normalize both paths

                const normalizedProjectRoot: string = normalize(projectRootResolved);

                const normalizedTarget: string = normalize(targetResolved);

                // On case-insensitive platforms, compare lowercased versions
                const isCaseInsensitive: boolean = getProcessPlatform() === "win32" || getProcessPlatform() === "darwin";
                const projectRootCompare: string = isCaseInsensitive ? normalizedProjectRoot.toLowerCase() : normalizedProjectRoot;
                const targetCompare: string = isCaseInsensitive ? normalizedTarget.toLowerCase() : normalizedTarget;

                const relativePath: string = relative(normalizedProjectRoot, normalizedTarget);

                // Check if target is outside project root:
                // - If relative path starts with '..' it's outside
                // - If relative path is absolute, it's outside
                // - If paths don't match on case-insensitive platforms, it's outside

                if (relativePath.startsWith("..") || isAbsolute(relativePath) || (isCaseInsensitive && !targetCompare.startsWith(projectRootCompare))) {
                    return undefined;
                }
            } catch {
                // If realpathSync fails (e.g., file doesn't exist), fall back to a normalized relative check
                const relativeFallback: string = relative(normalize(projectRoot), normalize(absPath));

                if (relativeFallback.startsWith("..") || isAbsolute(relativeFallback)) {
                    return undefined;
                }
            }
        }

        return absPath;
    };

    return async function universalHandler(request: IncomingMessage & { body?: RequestBody }, response: ServerResponse, next?: (error?: unknown) => void) {
        try {
            if (!isTrustedRequest(request, options.allowedHosts ?? [])) {
                respondWithError(response, 403, "Refused a request from another origin or for a host name that is not in allowedHosts");

                return;
            }

            const payload = await parseRequestBody(request);
            const projectRoot = options.projectRoot ?? process.cwd();
            const absPath = validateFilePath(payload.file, projectRoot, options.allowOutsideProject ?? false);

            if (!absPath) {
                respondWithError(response, 400);

                return;
            }

            // The name ends up as the program to start, so only known editors may pass.
            const safeEditor = typeof payload.editor === "string" && Object.hasOwn(Editors, payload.editor) ? payload.editor : undefined;

            const mw = launchEditorMiddleware(safeEditor, projectRoot);

            const q = new URLSearchParams({
                column: String(payload.column ?? 1),
                file: absPath,
                line: String(payload.line ?? 1),
            });

            if (safeEditor) {
                q.set("editor", safeEditor);
            }

            request.url = `/?${q.toString()}`;

            // If next provided, assume Connect/Express
            if (typeof next === "function") {
                mw(request, response, next);

                return;
            }

            // Node http usage: call and end
            await new Promise<void>((resolve) => {
                mw(request, response, () => {
                    resolve();
                });
            });
        } catch {
            respondWithError(response, 400);
        }
    };
};

export const createNodeHttpHandler = (options: OpenInEditorOptions = {}): NodeHttpHandler => {
    const handler = createOpenInEditorMiddleware(options);

    return async (request: IncomingMessage & { body?: RequestBody }, response: ServerResponse) => handler(request, response);
};

export const createExpressHandler = (options: OpenInEditorOptions = {}): UniversalHandler => createOpenInEditorMiddleware(options);
