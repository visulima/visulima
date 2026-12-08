import { durationLanguage } from "./language/en";
import validateDurationLanguage from "./language/util/validate-duration-language";
import type { DurationDigitReplacements, DurationLanguage, DurationOptions, DurationPiece, DurationUnitMeasures, DurationUnitName } from "./types";

interface InternalOptions {
    conjunction: string;
    decimal?: string;
    delimiter?: string;
    digitReplacements?: DurationDigitReplacements;
    language: DurationLanguage;
    largest?: number;
    maxDecimalPoints?: number;
    round: boolean;
    serialComma: boolean;
    spacer: string;
    timeAdverb: boolean;
    unitMeasures: DurationUnitMeasures;
    units: DurationUnitName[];
}

const toFixed = (number_: number, fixed: number): number => {
    // Non-finite values (Infinity/NaN) and exact integers have no decimal part to
    // truncate and must pass through unchanged (so callers can still render
    // "Infinity years" and large integer counts keep every digit).
    if (!Number.isFinite(number_) || fixed < 0 || Number.isInteger(number_)) {
        return number_;
    }

    // Cut the shortest round-trip decimal string, which is exact: an
    // already-truncated 8.12 (stored as 8.11999…) stays 8.12, and large counts
    // keep every digit instead of being rounded up by float spacing near 1.
    const text = String(number_);

    if (!text.includes("e")) {
        // A sum of converted pieces (1 + 34/60 + 12/3600) can land one ulp off
        // an exact count (1.5699999999999998), whose string cut would drop a
        // whole step; snap to the nearest value at this precision first. The
        // one-ulp bound keeps large counts (9999999999999.996) unsnapped.
        const nearest = Number(number_.toFixed(fixed));

        if (Math.abs(number_ - nearest) <= Math.abs(number_) * Number.EPSILON) {
            return nearest;
        }

        const [integerPart = "", fractionPart = ""] = text.split(".");

        return Number(fixed === 0 ? integerPart : `${integerPart}.${fractionPart.slice(0, fixed)}`);
    }

    // A non-integer prints in exponent notation only below 1e-6 ("1e-10"),
    // where a string cut would keep the mantissa digit and corrupt the value
    // by orders of magnitude; truncate arithmetically, snapping float noise.
    const factor = 10 ** fixed;
    const scaled = number_ * factor;
    const nearest = Math.round(scaled);
    const truncated = Math.abs(scaled - nearest) <= Math.abs(scaled) * 4 * Number.EPSILON ? nearest : Math.trunc(scaled);

    return truncated / factor;
};

// eslint-disable-next-line sonarjs/cognitive-complexity
const renderPiece = ({ unitCount, unitName }: DurationPiece, language: DurationLanguage, options: InternalOptions): string => {
    let { spacer } = options;
    const { maxDecimalPoints } = options;

    let decimal = ".";

    if (options.decimal !== undefined) {
        decimal = options.decimal;
    } else if (language.decimal !== undefined) {
        decimal = language.decimal;
    }

    let digitReplacements: DurationDigitReplacements | undefined;

    if ("digitReplacements" in options) {
        digitReplacements = options.digitReplacements;
    } else if ("_digitReplacements" in language) {
        // eslint-disable-next-line no-underscore-dangle
        digitReplacements = language._digitReplacements;
    }

    let formattedCount: string;

    let normalizedUnitCount = unitCount;

    if (maxDecimalPoints !== undefined) {
        normalizedUnitCount = toFixed(unitCount, maxDecimalPoints);
    }

    const countString = normalizedUnitCount.toString();

    // eslint-disable-next-line no-underscore-dangle
    if (!language._hideCountIf2 || normalizedUnitCount !== 2) {
        if (digitReplacements) {
            formattedCount = "";

            for (const char of countString) {
                // A large count prints in exponent notation ("1e+21"); keep characters that aren't digits.
                const replacement = char === "." ? decimal : digitReplacements[Number(char)];

                formattedCount += replacement ?? char;
            }
        } else {
            // A replacer function, so a decimal such as "$&" is inserted literally
            formattedCount = countString.replace(".", () => decimal);
        }
    } else {
        formattedCount = "";
    }

    const languageWord = language[unitName];
    let word = languageWord as string;

    if (typeof languageWord === "function") {
        word = languageWord(normalizedUnitCount);
    }

    // Never add a spacer if the count is hidden
    // eslint-disable-next-line no-underscore-dangle
    if (language._hideCountIf2 && normalizedUnitCount === 2) {
        spacer = "";
    }

    // eslint-disable-next-line no-underscore-dangle
    if (language._numberFirst) {
        return word + spacer + formattedCount;
    }

    return formattedCount + spacer + word;
};

// eslint-disable-next-line sonarjs/cognitive-complexity
const getPieces = (ms: number, options: InternalOptions): DurationPiece[] => {
    const { unitMeasures, units } = options;
    const largest = options.largest ?? Number.POSITIVE_INFINITY;

    // Get the counts for each unit. Doesn't round or truncate anything.
    // For example, might create an object like `{ y: 7, m: 6, w: 0, d: 5, h: 23.99 }`.
    const unitCounts: Partial<Record<DurationUnitName, number>> = {};

    let unitName: DurationUnitName;
    let index: number;
    let unitCount: number;
    let msRemaining: number = ms;

    // eslint-disable-next-line no-plusplus
    for (index = 0; index < units.length; index++) {
        unitName = units[index] as DurationUnitName;

        const unitMs = unitMeasures[unitName];
        const isLast = index === units.length - 1;

        unitCount = isLast ? msRemaining / unitMs : Math.floor(msRemaining / unitMs);

        unitCounts[unitName] = unitCount;

        msRemaining -= unitCount * unitMs;
    }

    if (options.round) {
        // Update counts based on the `largest` option.
        // For example, if `largest === 2` and `unitCount` is `{ y: 7, m: 6, w: 0, d: 5, h: 23.99 }`,
        // updates to something like `{ y: 7, m: 6.2 }`.
        let unitsRemainingBeforeRound = largest;

        // eslint-disable-next-line no-plusplus
        for (index = 0; index < units.length; index++) {
            unitName = units[index] as DurationUnitName;

            unitCount = unitCounts[unitName] as number;

            if (unitCount === 0) {
                continue;
            }

            // eslint-disable-next-line no-plusplus
            unitsRemainingBeforeRound--;

            // "Take" the rest of the units into this one.
            if (unitsRemainingBeforeRound === 0) {
                // Sum the smaller units in milliseconds and divide once: adding each fraction
                // separately accumulates enough error to round an exact half down.
                let smallerUnitsMs = 0;

                // eslint-disable-next-line @typescript-eslint/naming-convention,no-underscore-dangle,no-plusplus
                for (let index_ = index + 1; index_ < units.length; index_++) {
                    // eslint-disable-next-line no-underscore-dangle
                    const smallerUnitName = units[index_] as DurationUnitName;

                    smallerUnitsMs += (unitCounts[smallerUnitName] as number) * unitMeasures[smallerUnitName];

                    unitCounts[smallerUnitName] = 0;
                }

                unitCounts[unitName] = unitCount + smallerUnitsMs / unitMeasures[unitName];

                break;
            }
        }

        // Round the last piece (which should be the only non-integer).
        //
        // This can be a little tricky if the last piece "bubbles up" to a larger
        // unit. For example, "3 days, 23.99 hours" should be rounded to "4 days".
        // It can also require multiple passes. For example, "6 days, 23.99 hours"
        // should become "1 week".
        // eslint-disable-next-line no-plusplus
        for (index = units.length - 1; index >= 0; index--) {
            unitName = units[index] as DurationUnitName;

            unitCount = unitCounts[unitName] as number;

            if (unitCount === 0) {
                continue;
            }

            const rounded = Math.round(unitCount);

            unitCounts[unitName] = rounded;

            if (index === 0) {
                break;
            }

            const previousUnitName: DurationUnitName = units[index - 1] as DurationUnitName;

            const previousUnitMs = unitMeasures[previousUnitName];

            const amountOfPreviousUnit = Math.floor((rounded * unitMeasures[unitName]) / previousUnitMs);

            if (amountOfPreviousUnit) {
                unitCounts[previousUnitName] = (unitCounts[previousUnitName] ?? 0) + amountOfPreviousUnit;

                unitCounts[unitName] = 0;
            } else {
                break;
            }
        }
    }

    const result: DurationPiece[] = [];

    // eslint-disable-next-line no-plusplus
    for (index = 0; index < units.length && result.length < largest; index++) {
        unitName = units[index] as DurationUnitName;

        unitCount = unitCounts[unitName] as number;

        // If the result is not rounded, and `largest` option has been set, aggregate the rest and apply the
        // `maxDecimalPoints` to truncate the decimals
        if (unitCount && !options.round && result.length === largest - 1) {
            // eslint-disable-next-line @typescript-eslint/naming-convention,no-underscore-dangle
            let index_;
            let remainder = 0;

            // eslint-disable-next-line no-plusplus
            for (index_ = index + 1, units.length; index_ < units.length; index_++) {
                // eslint-disable-next-line no-underscore-dangle
                const remainderUnitName = units[index_] as DurationUnitName;

                remainder += (unitCounts[remainderUnitName] as number) * (options.unitMeasures[remainderUnitName] / options.unitMeasures[unitName]);
            }

            unitCount += remainder;

            if (options.maxDecimalPoints !== undefined) {
                unitCount = toFixed(unitCount, options.maxDecimalPoints);
            }
        }

        if (unitCount) {
            result.push({ unitCount, unitName });
        }
    }

    return result;
};

const formatPieces = (allPieces: DurationPiece[], options: InternalOptions, ms: number): string => {
    const { language, maxDecimalPoints, units } = options;

    const smallestUnitName = units.at(-1) as DurationUnitName;

    if (allPieces.length === 0) {
        return renderPiece({ unitCount: 0, unitName: smallestUnitName }, language, options);
    }

    // Like other pieces with a count of 0, pieces truncated to 0 aren't shown
    let pieces = maxDecimalPoints === undefined ? allPieces : allPieces.filter((piece) => toFixed(piece.unitCount, maxDecimalPoints) !== 0);

    // A nonzero duration whose pieces all truncate to 0 still gets its time adverb
    if (pieces.length === 0) {
        pieces = [{ unitCount: 0, unitName: smallestUnitName }];
    }

    const { conjunction, serialComma } = options;

    let delimiter = ", ";

    if (options.delimiter !== undefined) {
        delimiter = options.delimiter;
    } else if (language.delimiter !== undefined) {
        delimiter = language.delimiter;
    }

    // timeAdverb part
    let adverb = "";

    if (options.timeAdverb && ms !== 0) {
        adverb = language.future ?? "";

        if (ms < 0) {
            adverb = language.past ?? "";
        }
    }

    const renderedPieces: string[] = pieces.map((piece) => renderPiece(piece, language, options));

    let result: string;

    if (!conjunction || pieces.length === 1) {
        result = renderedPieces.join(delimiter);
    } else if (pieces.length === 2) {
        result = renderedPieces.join(conjunction);
    } else {
        result = renderedPieces.slice(0, -1).join(delimiter) + (serialComma ? "," : "") + conjunction + (renderedPieces.at(-1) ?? "");
    }

    if (adverb) {
        // A replacer function, so "$&" in a decimal or digit replacement is inserted literally
        result = adverb.replace("%s", () => result);
    }

    return result;
};

const duration = (milliseconds: number, options?: DurationOptions): string => {
    if (Number.isNaN(milliseconds)) {
        throw new TypeError("Expected a valid number");
    }

    if (typeof milliseconds !== "number") {
        throw new TypeError("Expected a number for milliseconds input");
    }

    const config: InternalOptions = {
        conjunction: "",
        language: durationLanguage,
        round: false,
        serialComma: true,
        spacer: " ",
        timeAdverb: false,
        unitMeasures: {
            d: 86_400_000,
            h: 3_600_000,
            m: 60_000,
            mo: 2_629_746_000, // 365.2425 / 12 = 30.436875 days
            ms: 1,
            s: 1000,
            w: 604_800_000,
            y: 31_556_952_000, // 365 + 1/4 - 1/100 + 1/400 (actual leap day rules) = 365.2425 days
        },
        units: ["w", "d", "h", "m", "s"],
        ...options,
    };

    if (config.units.length === 0) {
        throw new TypeError("The `units` option must contain at least one unit.");
    }

    validateDurationLanguage(config.language);

    // Has the nice side effect of converting things to numbers. For example,
    // converts `"123"` and `Number(123)` to `123`.
    const absTime = Math.abs(milliseconds);

    const pieces = getPieces(absTime, config);

    return formatPieces(pieces, config, milliseconds);
};

export default duration;
