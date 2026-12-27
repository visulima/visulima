import type { InternalAnonymize } from "../types";

/** Whether the mask of a rule shows nothing of the value. A censor can. */
const isConstant = ({ remove, replacement }: InternalAnonymize): boolean => Boolean(remove) || typeof replacement !== "function";

/** The rule with its default mask instead of a censor. */
const toConstant = (rule: InternalAnonymize): InternalAnonymize => {
    return { ...rule, replacement: `<${rule.key.toUpperCase()}>`, userReplacement: false };
};

export { isConstant, toConstant };
