import type { AffineOptions, CropOptions, ResizeOptions, RotateOptions, TransformationStep } from "./types";

interface Size {
    height: number;
    width: number;
}

const resize = (source: Size, { fit, height, width, withoutReduction }: ResizeOptions, isTurned: boolean): Size => {
    if (width === undefined && height === undefined) {
        return source;
    }

    const scaleX = (width ?? 0) / source.width;
    const scaleY = (height ?? 0) / source.height;
    let size: Size;

    if (width !== undefined && height !== undefined && fit !== "outside") {
        const longest = Math.max(height, width);

        // The image is fitted into the turned box, and can then be larger than the box itself.
        size = fit === "contain" && isTurned ? { height: longest, width: longest } : { height, width };
    } else if (fit === "fill") {
        size = { height: height ?? source.height, width: width ?? source.width };
    } else {
        // The side that is not given follows the other one.
        const scale = Math.max(scaleX, scaleY);

        size = { height: source.height * scale, width: source.width * scale };
    }

    return withoutReduction ? { height: Math.max(size.height, source.height), width: Math.max(size.width, source.width) } : size;
};

const rotate = ({ height, width }: Size, { angle }: RotateOptions): Size => {
    const radians = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));

    return { height: width * sin + height * cos, width: width * cos + height * sin };
};

const affine = ({ height, width }: Size, { matrix }: AffineOptions): Size => {
    const [a, b, c, d] = matrix.flat().map((value) => Math.abs(value)) as [number, number, number, number];

    return { height: width * c + height * d, width: width * a + height * b };
};

const swap = ({ height, width }: Size): Size => {
    return { height: width, width: height };
};

/** With `cover`, sharp enlarges the whole image before it cuts off the edges. */
const beforeCut = (source: Size, options: ResizeOptions, isTurned: boolean): Size =>
    resize(source, options.fit === "cover" ? { ...options, fit: "outside" } : options, isTurned);

const countPixels = (source: Size, steps: TransformationStep[], isSvg: boolean): number => {
    // Sharp turns an image by 90 degrees before the other steps, wherever that step is. So both directions count.
    const isTurned = steps.some(({ options, type }) => type === "autoOrient" || (type === "rotate" && Math.abs((options as RotateOptions).angle) % 180 === 90));
    const inBothDirections = (candidates: Size[]): Size[] => (isTurned ? candidates.flatMap((size) => [size, swap(size)]) : candidates);
    const area = ({ height, width }: Size): number => Math.round(width) * Math.round(height);
    const { height: h, width: w } = source;
    // The size of an SVG is rounded, and sharp uses the exact one. That only matters for a small one.
    let sizes = inBothDirections(
        isSvg && Math.min(h, w) < 16
            ? [source, { height: h + 0.5, width: Math.max(w - 0.5, 0.5) }, { height: Math.max(h - 0.5, 0.5), width: w + 0.5 }]
            : [source],
    );
    // Of several resizes, sharp applies the last one to the image before the first, with some options of the others.
    // One behind a rotation can apply to the rotated image, or to the image without the rotation.
    let resizeInputs = sizes;
    let isCropped = false;
    let isResized = false;
    let merged: ResizeOptions = {};
    let pixels = 0;

    for (const { options, type } of steps) {
        switch (type) {
            case "affine": {
                sizes = sizes.map((size) => affine(size, options as AffineOptions));
                resizeInputs = isResized ? resizeInputs : sizes;
                break;
            }
            case "crop": {
                sizes = inBothDirections([options as CropOptions]);

                // Of several crops in front of a resize, sharp applies the later ones after it.
                if (!isResized) {
                    resizeInputs = isCropped ? [...resizeInputs, ...sizes] : sizes;
                }

                isCropped = true;
                break;
            }
            case "resize": {
                const own: ResizeOptions = Object.fromEntries(
                    Object.entries({ ...options, fit: (options as ResizeOptions).fit ?? "cover" }).filter(([, value]) => value !== undefined && value !== null),
                );

                merged = { ...merged, ...own };
                isResized = true;

                const inputs = inBothDirections(resizeInputs);
                const variants = [own, merged];

                // Sharp draws an SVG with the same scale for both sides. `fill` does not always correct that, and
                // `withoutReduction` keeps it.
                if (isSvg && (own.fit === "fill" || merged.withoutReduction)) {
                    variants.push({ ...own, fit: "outside" }, { ...merged, fit: "outside" });
                }

                pixels = Math.max(pixels, ...inputs.flatMap((size) => variants.map((variant) => area(beforeCut(size, variant, isTurned)))));
                sizes = inputs.flatMap((size) => variants.map((variant) => resize(size, variant, isTurned)));
                break;
            }
            case "rotate": {
                resizeInputs = [...resizeInputs, ...resizeInputs.map((size) => rotate(size, options as RotateOptions))];
                // Sharp can crop after the rotation, so the image without it counts on.
                sizes = [...sizes, ...sizes.map((size) => rotate(size, options as RotateOptions))];
                break;
            }
            default: {
                continue;
            }
        }

        pixels = Math.max(pixels, ...sizes.map((size) => area(size)));
    }

    return pixels;
};

/**
 * Upper limit for the pixels of the images that the steps produce, known before anything is decoded.
 * It does not repeat every rule of sharp: where the result depends on the order in which sharp works,
 * the larger one counts, and `withoutEnlargement` is ignored.
 * @param source Size of the original image
 * @param allSteps Steps to apply
 * @param isSvg Whether the original image is an SVG
 * @returns Width times height
 */
const getMaxOutputPixels = (source: Size, allSteps: TransformationStep[], isSvg = false): number => {
    // A rotation without an angle turns the image by its orientation, also if another rotation follows.
    const steps = allSteps.map((step): TransformationStep =>
        step.type === "rotate" && typeof (step.options as Partial<RotateOptions>).angle !== "number" ? { options: {}, type: "autoOrient" } : step,
    );
    // Of several rotations and of several affine steps, sharp only applies the last one. It does so where the first
    // rotation is, when a resize or a crop follows that, and applies an affine step after a resize, wherever it is.
    const firstRotation = steps.find(({ type }) => type === "rotate");
    const lastRotation = steps.findLast(({ type }) => type === "rotate");
    const lastAffine = steps.findLast(({ type }) => type === "affine");
    const withRotationAt = (place: TransformationStep | undefined): TransformationStep[] =>
        steps
            .filter((step) => (step.type !== "rotate" || step === place) && (step.type !== "affine" || step === lastAffine))
            .map((step) => (step === place && lastRotation ? lastRotation : step));
    const orders = [...new Set([firstRotation, lastRotation])].map((place) => withRotationAt(place));
    const affineLast = lastAffine ? orders.map((order) => [...order.filter((step) => step !== lastAffine), lastAffine]) : [];

    return Math.max(...[...orders, ...affineLast].map((order) => countPixels(source, order, isSvg)));
};

export default getMaxOutputPixels;
