/* eslint-disable sonarjs/no-hardcoded-ip -- the ranges are what this module is about */
import type { LookupAddress, LookupOptions } from "node:dns";
import { lookup } from "node:dns";
import { BlockList, isIP } from "node:net";

// Addresses that are not on the public internet (IANA special-purpose registries).
const PRIVATE_IPV4: [network: string, prefix: number][] = [
    ["0.0.0.0", 8],
    ["10.0.0.0", 8],
    ["100.64.0.0", 10],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.0.0.0", 24],
    ["192.0.2.0", 24],
    ["192.168.0.0", 16],
    ["198.18.0.0", 15],
    ["198.51.100.0", 24],
    ["203.0.113.0", 24],
    ["224.0.0.0", 4],
    ["240.0.0.0", 4],
];

const PRIVATE_IPV6: [network: string, prefix: number][] = [
    // ::/96 holds the unspecified address, the loopback address, and the old way to embed an IPv4 address.
    ["::", 96],
    // An IPv4 address behind a stateless translator.
    ["::ffff:0:0:0", 96],
    ["64:ff9b:1::", 48],
    ["100::", 64],
    ["2001::", 32],
    ["2001:db8::", 32],
    ["2002::", 16],
    ["fc00::", 7],
    ["fe80::", 10],
    ["fec0::", 10],
    ["ff00::", 8],
];

const privateAddresses = new BlockList();

for (const [network, prefix] of PRIVATE_IPV4) {
    // Also matches the IPv4-mapped form, `::ffff:10.0.0.1`.
    privateAddresses.addSubnet(network, prefix, "ipv4");
    // NAT64 reaches the IPv4 address in the last 32 bits. A public one is fine: it is how an IPv6-only host sends mail.
    privateAddresses.addSubnet(`64:ff9b::${network}`, 96 + prefix, "ipv6");
}

for (const [network, prefix] of PRIVATE_IPV6) {
    privateAddresses.addSubnet(network, prefix, "ipv6");
}

/**
 * Whether an IP address is not on the public internet.
 * @param address The IP address, with or without a zone (`fe80::1%eth0`).
 */
const isPrivateAddress = (address: string): boolean => {
    const [ip = ""] = address.split("%");

    return privateAddresses.check(ip, isIP(ip) === 6 ? "ipv6" : "ipv4");
};

type LookupCallback = (error: NodeJS.ErrnoException | null, address: LookupAddress[] | string, family?: number) => void;

/**
 * A `lookup` for `socket.connect` that only returns public addresses. The check belongs here: a name that is
 * checked first and resolved again for the connection can have another address by then.
 */
const lookupPublicAddress = (hostname: string, options: LookupOptions, callback: LookupCallback): void => {
    lookup(hostname, { ...options, all: true }, (error, addresses) => {
        if (error) {
            callback(error, []);

            return;
        }

        const publicAddresses = addresses.filter(({ address }) => !isPrivateAddress(address));
        const [first] = publicAddresses;

        if (!first) {
            callback(new Error("The mail server has a private address"), []);
        } else if (options.all) {
            // eslint-disable-next-line unicorn/no-null -- the signature of a Node.js callback
            callback(null, publicAddresses);
        } else {
            // eslint-disable-next-line unicorn/no-null -- the signature of a Node.js callback
            callback(null, first.address, first.family);
        }
    });
};

export { isPrivateAddress, lookupPublicAddress };
