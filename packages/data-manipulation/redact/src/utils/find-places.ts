import type { InternalAnonymize } from "../types";
import copyError from "./copy-error";
import { appliesDirectly } from "./has-path";
import type { Place } from "./places";
import { isSamePlace, Places } from "./places";

/** An object has few different places in practice. More of them count as one that has everything of all of them. */
const MAX_PLACES = 8;

const isObject = (value: unknown): value is object => typeof value === "object" && value !== null && value.constructor !== String;

/**
 * Collects the places of all objects in the input, in the way it is filtered. An object is looked at once for each
 * different place, so the time is limited, also for circular objects.
 * @param input The value to filter.
 * @param rules All rules.
 * @returns The places of each object, and the properties of each object, so that a getter is not read once more.
 */
const findPlaces = (
    input: unknown,
    rules: InternalAnonymize[],
// eslint-disable-next-line sonarjs/cognitive-complexity -- one branch per kind of object, as in the filter
): { all: Places; contents: Map<object, object>; placesOf: Map<object, Place[]> } => {
    const all = new Places(rules);
    const contents = new Map<object, object>();
    const placesOf = new Map<object, Place[]>();
    const queue: [object, Place][] = [];

    const visit = (value: unknown, place: Place): void => {
        if (!isObject(value)) {
            return;
        }

        const places = placesOf.get(value) ?? [];

        if (places.some((known) => isSamePlace(known, place))) {
            return;
        }

        const isFull = places.length === MAX_PLACES || places[0]?.isUnion;
        const added = isFull ? all.union([...places, place]) : place;

        if (!places.some((known) => isSamePlace(known, added))) {
            placesOf.set(value, isFull ? [added] : [...places, place]);
            queue.push([value, added]);
        }
    };

    // Nothing in a value that is masked is reached this way.
    const visitChild = (value: unknown, parent: Place, key: string, isIndex = false): void => {
        const place = all.advance(parent, key);

        if (place.isUnion || all.matching(place, key, isIndex).length === 0) {
            visit(value, place);
        }
    };

    visit(input, all.start());

    for (let entry = queue.pop(); entry !== undefined; entry = queue.pop()) {
        const [object, place] = entry;

        if (Array.isArray(object)) {
            for (const [index, item] of object.entries()) {
                if (isObject(item)) {
                    visitChild(item, place, String(index), true);
                }
            }
        } else if (object instanceof Set) {
            for (const item of object) {
                visit(item, place);
            }
        } else if (object instanceof Map) {
            for (const [key, value] of object as Map<unknown, unknown>) {
                if (typeof key === "string" || key?.constructor === String) {
                    visitChild(value, place, key.toLowerCase());
                } else {
                    visit(key, all.reset(place));
                    visit(value, all.reset(place));
                }
            }
        } else {
            const isError = object instanceof Error;
            const content = (contents.get(object) ?? (isError ? copyError(object).copy : { ...object })) as Record<string, unknown>;

            contents.set(object, content);

            const passing = all.without(place, new Set(place.ruleSet.plainRules.filter((rule) => appliesDirectly(rule, content))));

            for (const key of Object.keys(content)) {
                if (isObject(content[key])) {
                    visitChild(content[key], passing, key.toLowerCase());
                }
            }

            if (isError) {
                visit(content.stack, all.advance(place, "stack"));
            }
        }
    }

    return { all, contents, placesOf };
};

export default findPlaces;
