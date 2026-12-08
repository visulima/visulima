import type { DurationTimeAdverb, DurationUnit } from "../../../types";

/**
 * Builds a unit word function that returns `nominative(counter)` for a bare
 * duration and, inside a time adverb template, the form at `getForm(counter)`
 * in the list for that template. A template without a list keeps the plain form.
 */
const inflect
    = (nominative: (counter: number) => string, getForm: (counter: number) => number, governed: Partial<Record<DurationTimeAdverb, ReadonlyArray<string>>>): DurationUnit =>
        (counter: number, timeAdverb?: DurationTimeAdverb): string => {
            const forms = timeAdverb === undefined ? undefined : governed[timeAdverb];

            return forms === undefined ? nominative(counter) : (forms[getForm(counter)] as string);
        };

export default inflect;
