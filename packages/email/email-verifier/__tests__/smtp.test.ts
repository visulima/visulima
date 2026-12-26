/* eslint-disable sonarjs/no-hardcoded-ip -- addresses are what the last tests are about */
import type { LookupAddress } from "node:dns";
import type { AddressInfo, Server, Socket } from "node:net";
import { createServer } from "node:net";

import { afterEach, describe, expect, it, vi } from "vitest";

// Force the MX lookup to resolve to our local mock server; the SMTP port is
// supplied per call via the `port` option.
vi.mock(import("../src/checks/mx"), () => {
    return {
        checkMxRecords: vi.fn<
            () => Promise<{ domainResolves: boolean; records: { exchange: string; priority: number }[]; resolvedVia: string; valid: boolean }>
        >(() =>
            Promise.resolve({
                domainResolves: true,
                records: [{ exchange: "127.0.0.1", priority: 10 }],
                resolvedVia: "mx",
                valid: true,
            }),
        ),
    };
});

const lookup = vi.hoisted(() => vi.fn<(hostname: string, options: unknown, callback: (error: Error | null, addresses: LookupAddress[]) => void) => void>());

vi.mock(import("node:dns"), async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, lookup: lookup as unknown as typeof original.lookup };
});

// eslint-disable-next-line import/first
import { verifySmtp } from "../src/checks/smtp";
// eslint-disable-next-line import/first
import { isPrivateAddress } from "../src/internal/private-address";

const LINE_SPLIT_REGEX = /\r?\n/;

/**
 * A reply for a single RCPT TO, chosen by recipient and (1-based) connection count.
 */
type RcptResponder = (recipient: string, connectionCount: number) => string;

const startMockSmtp = async (rcpt: RcptResponder): Promise<{ port: number; server: Server }> => {
    let connectionCount = 0;

    const server = createServer((socket) => {
        connectionCount += 1;
        const thisConnection = connectionCount;

        socket.on("error", () => {
            // The client destroys the socket after QUIT, which surfaces as an
            // ECONNRESET on the server side — swallow it so it is not an uncaught
            // exception on platforms that emit it (e.g. darwin).
        });
        socket.write("220 mock ESMTP ready\r\n");

        socket.on("data", (data) => {
            for (const rawLine of data.toString().split(LINE_SPLIT_REGEX)) {
                const line = rawLine.trim();

                if (line.length === 0) {
                    continue;
                }

                if (line.startsWith("EHLO")) {
                    // Multi-line reply exercises the reply parser.
                    socket.write("250-mock greets you\r\n250 OK\r\n");
                } else if (line.startsWith("HELO") || line.startsWith("MAIL FROM")) {
                    socket.write("250 OK\r\n");
                } else if (line.startsWith("RCPT TO")) {
                    const recipient = line.slice(line.indexOf("<") + 1, line.lastIndexOf(">"));

                    socket.write(`${rcpt(recipient, thisConnection)}\r\n`);
                } else if (line.startsWith("QUIT")) {
                    socket.write("221 Bye\r\n");
                    socket.end();
                }
            }
        });
    });

    await new Promise<void>((resolve) => {
        server.listen(0, "127.0.0.1", () => {
            resolve();
        });
    });

    return { port: (server.address() as AddressInfo).port, server };
};

describe("verifySmtp (input sanitization)", () => {
    it.each([
        ["heloHost", { heloHost: "evil\r\nMAIL FROM:<a@b.c>" }],
        ["fromEmail", { fromEmail: "a@b.c>\r\nRCPT TO:<victim@b.c>" }],
    ])("rejects CRLF injection in %s without opening a connection", async (field, options) => {
        expect.assertions(2);

        const result = await verifySmtp("user@example.com", options);

        expect(result.valid).toBe(false);
        expect(result.error).toContain(`Invalid ${field}`);
    });
});

describe("verifySmtp (mock server)", () => {
    let active: Server | undefined;

    afterEach(async () => {
        if (active) {
            await new Promise<void>((resolve) => {
                active?.close(() => {
                    resolve();
                });
            });
            active = undefined;
        }
    });

    it("verifies a real mailbox and reports not-catch-all", async () => {
        expect.assertions(3);

        const { port, server } = await startMockSmtp((recipient) => {
            if (recipient.startsWith("verify")) {
                return "250 OK";
            }

            return recipient.length > 25 ? "550 No such user" : "250 OK";
        });

        active = server;

        const result = await verifySmtp("real@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 2000 });

        expect(result.valid).toBe(true);
        expect(result.acceptAll).toBe(false);
        expect(result.code).toBe(250);
    });

    it("detects a catch-all server (random recipient also accepted)", async () => {
        expect.assertions(2);

        const { port, server } = await startMockSmtp(() => "250 OK");

        active = server;

        const result = await verifySmtp("anyone@example.com", { allowPrivateHosts: true, catchAllProbes: 1, port, retries: 0, timeout: 2000 });

        expect(result.valid).toBe(true);
        expect(result.acceptAll).toBe(true);
    });

    it("flags a full mailbox on 452", async () => {
        expect.assertions(2);

        const { port, server } = await startMockSmtp((recipient) => {
            if (recipient.startsWith("full")) {
                return "452 4.2.2 Mailbox full";
            }

            return "250 OK";
        });

        active = server;

        const result = await verifySmtp("full@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 2000 });

        expect(result.mailboxFull).toBe(true);
        expect(result.valid).toBe(false);
    });

    it("treats a 550 as a permanent, non-deferred rejection", async () => {
        expect.assertions(3);

        const { port, server } = await startMockSmtp(() => "550 5.1.1 No such user");

        active = server;

        const result = await verifySmtp("ghost@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 2000 });

        expect(result.valid).toBe(false);
        expect(result.deferred).toBeUndefined();
        expect(result.code).toBe(550);
    });

    it("does not cache a transient deferred result but caches a definitive one", async () => {
        expect.assertions(4);

        const store = new Map<string, { deferred?: boolean; valid: boolean }>();
        const smtpCache = {
            clear: vi.fn<() => Promise<void>>(() => {
                store.clear();

                return Promise.resolve();
            }),
            delete: vi.fn<(key: string) => Promise<void>>((key) => {
                store.delete(key);

                return Promise.resolve();
            }),
            get: vi.fn<(key: string) => Promise<{ deferred?: boolean; valid: boolean } | undefined>>((key) => Promise.resolve(store.get(key))),
            set: vi.fn<(key: string, value: { deferred?: boolean; valid: boolean }, ttl: number) => Promise<void>>((key, value) => {
                store.set(key, value);

                return Promise.resolve();
            }),
        };

        // A greylist (deferred) result must not be persisted.
        const greylist = await startMockSmtp(() => "451 4.7.1 Greylisted, try later");

        active = greylist.server;

        const deferredResult = await verifySmtp("grey@example.com", { allowPrivateHosts: true, catchAllProbes: 0, port: greylist.port, retries: 0, smtpCache, timeout: 2000 });

        expect(deferredResult.deferred).toBe(true);
        expect(smtpCache.set).not.toHaveBeenCalled();

        await new Promise<void>((resolve) => {
            greylist.server.close(() => {
                resolve();
            });
        });

        // A definitive 550 rejection is cached.
        const rejected = await startMockSmtp(() => "550 5.1.1 No such user");

        active = rejected.server;

        const definitiveResult = await verifySmtp("ghost@example.com", { allowPrivateHosts: true, catchAllProbes: 0, port: rejected.port, retries: 0, smtpCache, timeout: 2000 });

        expect(definitiveResult.valid).toBe(false);
        expect(smtpCache.set).toHaveBeenCalledTimes(1);
    });

    it("retries past a transient greylist (451 then 250)", async () => {
        expect.assertions(1);

        const { port, server } = await startMockSmtp((_recipient, connectionCount) => {
            if (connectionCount === 1) {
                return "451 4.7.1 Greylisted, try later";
            }

            return "250 OK";
        });

        active = server;

        const result = await verifySmtp("grey@example.com", { allowPrivateHosts: true, catchAllProbes: 0, port, retries: 1, retryDelay: 50, timeout: 2000 });

        expect(result.valid).toBe(true);
    });

    it("parses a multi-line reply split across two TCP packets", async () => {
        expect.assertions(1);

        const server = createServer((socket) => {
            socket.on("error", () => {
                // ignore client-side resets on close
            });
            socket.write("220 mock ESMTP ready\r\n");

            socket.on("data", (data) => {
                for (const rawLine of data.toString().split(LINE_SPLIT_REGEX)) {
                    const line = rawLine.trim();

                    if (line.length === 0) {
                        continue;
                    }

                    if (line.startsWith("EHLO")) {
                        // The continuation line and the final line arrive in
                        // separate packets, exercising drain()'s re-buffering.
                        socket.write("250-mock greets you\r\n");
                        setTimeout(() => socket.write("250 OK\r\n"), 20);
                    } else if (line.startsWith("MAIL FROM")) {
                        socket.write("250 OK\r\n");
                    } else if (line.startsWith("RCPT TO")) {
                        const recipient = line.slice(line.indexOf("<") + 1, line.lastIndexOf(">"));

                        socket.write(recipient.length > 25 ? "550 No such user\r\n" : "250 OK\r\n");
                    } else if (line.startsWith("QUIT")) {
                        socket.write("221 Bye\r\n");
                        socket.end();
                    }
                }
            });
        });

        await new Promise<void>((resolve) => {
            server.listen(0, "127.0.0.1", () => {
                resolve();
            });
        });

        active = server;

        const result = await verifySmtp("real@example.com", { allowPrivateHosts: true, port: (server.address() as AddressInfo).port, retries: 0, timeout: 2000 });

        expect(result.valid).toBe(true);
    });

    it("falls through to a lower-priority MX when the first host refuses at the greeting", async () => {
        expect.assertions(2);

        // The refusing host leaves its socket half-open, which `net.Server.close`
        // would wait on forever — track and destroy sockets explicitly rather than
        // relying on the shared afterEach.
        const sockets = new Set<Socket>();
        let connectionCount = 0;

        const server = createServer((socket) => {
            sockets.add(socket);
            socket.on("close", () => sockets.delete(socket));
            socket.on("error", () => {
                // ignore client-side resets on close
            });
            connectionCount += 1;

            if (connectionCount === 1) {
                // A connection-level refusal on the highest-priority host — a
                // verdict about the prober's IP, not the mailbox.
                socket.write("554 5.7.1 Service unavailable; client host blocked\r\n");

                return;
            }

            socket.write("220 mock ESMTP ready\r\n");

            socket.on("data", (data) => {
                for (const rawLine of data.toString().split(LINE_SPLIT_REGEX)) {
                    const line = rawLine.trim();

                    if (line.length === 0) {
                        continue;
                    }

                    if (line.startsWith("EHLO")) {
                        socket.write("250-mock greets you\r\n250 OK\r\n");
                    } else if (line.startsWith("HELO") || line.startsWith("MAIL FROM")) {
                        socket.write("250 OK\r\n");
                    } else if (line.startsWith("RCPT TO")) {
                        const recipient = line.slice(line.indexOf("<") + 1, line.lastIndexOf(">"));

                        socket.write(recipient.length > 25 ? "550 No such user\r\n" : "250 OK\r\n");
                    } else if (line.startsWith("QUIT")) {
                        socket.write("221 Bye\r\n");
                        socket.end();
                    }
                }
            });
        });

        await new Promise<void>((resolve) => {
            server.listen(0, "127.0.0.1", () => {
                resolve();
            });
        });

        try {
            const result = await verifySmtp("real@example.com", { allowPrivateHosts: true, catchAllProbes: 0, mxRecords: [
                { exchange: "127.0.0.1", priority: 10 },
                { exchange: "127.0.0.1", priority: 20 },
            ], port: (server.address() as AddressInfo).port, retries: 0, timeout: 2000 });

            expect(result.valid).toBe(true);
            expect(result.code).toBe(250);
        } finally {
            for (const socket of sockets) {
                socket.destroy();
            }

            await new Promise<void>((resolve) => {
                server.close(() => {
                    resolve();
                });
            });
        }
    });
});

describe("verifySmtp (hostile server)", () => {
    const servers: Server[] = [];
    const listen = async (onConnection: (socket: Socket) => void): Promise<number> => {
        const server = createServer((socket) => {
            socket.on("error", () => {});
            onConnection(socket);
        });

        servers.push(server);

        await new Promise<void>((resolve) => {
            server.listen(0, "127.0.0.1", resolve);
        });

        return (server.address() as AddressInfo).port;
    };

    afterEach(() => {
        lookup.mockReset();

        for (const server of servers.splice(0)) {
            server.close();
        }
    });

    it.each(["127.0.0.1", "169.254.169.254", "::1", "::ffff:127.0.0.1"])("does not connect to the private address %s", async (exchange) => {
        expect.assertions(2);

        let connections = 0;
        const port = await listen(() => {
            connections += 1;
        });

        await expect(verifySmtp("user@example.com", { mxRecords: [{ exchange, priority: 1 }], port, retries: 0, timeout: 500 })).resolves.toMatchObject({
            deferred: true,
            error: "The mail server has a private address",
            valid: false,
        });
        expect(connections).toBe(0);
    });

    // An empty exchange is a "null MX" record, for which Node.js would connect to localhost.
    it.each(["mx.example.com", ""])("does not connect to the name '%s' when it has a private address", async (exchange) => {
        expect.assertions(2);

        lookup.mockImplementation((_hostname, _options, callback) => {
            // eslint-disable-next-line unicorn/no-null -- the signature of a Node.js callback
            callback(null, [{ address: "127.0.0.1", family: 4 }]);
        });

        let connections = 0;
        const port = await listen(() => {
            connections += 1;
        });

        await expect(verifySmtp("user@example.com", { mxRecords: [{ exchange, priority: 1 }], port, retries: 0, timeout: 500 })).resolves.toMatchObject({
            error: "The mail server has a private address",
        });
        expect(connections).toBe(0);
    });

    it("limits the time for a reply, not only the silence in it", async () => {
        expect.assertions(2);

        const port = await listen((socket) => {
            const timer = setInterval(() => socket.write("220-still here\r\n"), 20);

            socket.on("close", () => {
                clearInterval(timer);
            });
        });
        const start = Date.now();

        await expect(verifySmtp("user@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 200 })).resolves.toMatchObject({
            deferred: true,
            error: "SMTP socket timeout",
        });
        expect(Date.now() - start).toBeLessThan(1500);
    });

    it("stops reading a reply that does not end", async () => {
        expect.assertions(2);

        const port = await listen((socket) => {
            socket.write(`${"220-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\r\n".repeat(20_000)}220 done\r\n`);
        });
        const result = await verifySmtp("user@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 2000 });

        expect(result.error).toBe("SMTP reply too long");
        expect(result.deferred).toBe(true);
    });

    it("shortens the text of the server in an error", async () => {
        expect.assertions(2);

        const port = await listen((socket) => {
            socket.end(`554 ${"a".repeat(10_000)}\r\n`);
        });
        const result = await verifySmtp("user@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 2000 });

        expect(result.error).toContain("Unexpected greeting: 554 aaa");
        expect(result.error?.length).toBeLessThan(600);
    });

    it("tries at most five mail servers, in one time limit", async () => {
        expect.assertions(2);

        let connections = 0;
        const port = await listen((socket) => {
            connections += 1;
            socket.end("421 busy\r\n");
        });
        const mxRecords = Array.from({ length: 20 }, (_, priority) => {
            return { exchange: "127.0.0.1", priority };
        });

        await expect(verifySmtp("user@example.com", { allowPrivateHosts: true, mxRecords, port, retries: 0, timeout: 1000 })).resolves.toMatchObject({
            deferred: true,
            mxRecords,
        });
        expect(connections).toBe(5);
    });

    it.each([0, 3_000_000_000])("does not end the probe at once with the timeout %d", async (timeout) => {
        expect.assertions(1);

        const port = await listen((socket) => {
            socket.write("220 hi\r\n");
            socket.on("data", () => socket.write("250 OK\r\n"));
        });

        await expect(verifySmtp("user@example.com", { allowPrivateHosts: true, port, retries: 0, timeout })).resolves.toMatchObject({ valid: true });
    });

    it("leaves no timer behind for an invalid port", async () => {
        expect.assertions(2);

        vi.useFakeTimers({ toFake: ["clearTimeout", "setTimeout"] });

        try {
            const result = await verifySmtp("user@example.com", { allowPrivateHosts: true, port: 70_000, retries: 0, timeout: 5000 });

            expect(result.deferred).toBe(true);
            expect(vi.getTimerCount()).toBe(0);
        } finally {
            vi.useRealTimers();
        }
    });

    it("gives a slow server the full time for each reply", async () => {
        expect.assertions(1);

        const port = await listen((socket) => {
            const reply = (text: string): void => {
                setTimeout(() => socket.write(text), 150);
            };

            reply("220 hi\r\n");
            socket.on("data", () => {
                reply("250 OK\r\n");
            });
        });

        await expect(verifySmtp("user@example.com", { allowPrivateHosts: true, port, retries: 0, timeout: 400 })).resolves.toMatchObject({ acceptAll: true, valid: true });
    });
});

describe(isPrivateAddress, () => {
    it.each(["10.0.0.1", "100.64.0.1", "172.31.255.255", "192.168.1.1", "0.0.0.0", "224.0.0.1", "::", "fd00::1", "fe80::1%eth0", "::ffff:10.0.0.1", "::ffff:0:10.0.0.1", "64:ff9b::a00:1", "2002:7f00:1::"])(
        "knows that %s is private",
        (address) => {
            expect.assertions(1);
            expect(isPrivateAddress(address)).toBe(true);
        },
    );

    it.each(["1.1.1.1", "172.32.0.1", "2606:4700::1111", "::ffff:8.8.8.8", "64:ff9b::808:808"])("knows that %s is public", (address) => {
        expect.assertions(1);
        expect(isPrivateAddress(address)).toBe(false);
    });
});
