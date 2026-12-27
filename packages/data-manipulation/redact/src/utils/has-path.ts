// eslint-disable-next-line import/no-extraneous-dependencies,e18e/ban-dependencies
import { hasProperty } from "dot-prop";

import type { InternalAnonymize } from "../types";

// A key such as `user[password]`, which names a URL parameter, is not a path. It resolves nowhere.
const hasPath = (value: Record<string, unknown>, path: string): boolean => {
    try {
        return hasProperty(value, path);
    } catch {
        return false;
    }
};

/** Whether a plain rule finds its key in the object itself. It is applied there, and not passed on to the values in it. */
const appliesDirectly = (modifier: InternalAnonymize, value: Record<string, unknown>): boolean =>
    !modifier.wildcard && !modifier.deep && hasPath(value, modifier.key);

export { appliesDirectly };

export default hasPath;
