import sharp from "sharp";
import { describe, expect, it } from "vitest";

import RestFetch from "../../src/handler/rest/rest-fetch";
import MemoryStorage from "../../src/storage/memory/memory-storage";
import ImageTransformer from "../../src/transformer/image-transformer";
import MediaTransformer from "../../src/transformer/media-transformer";
import getMaxOutputPixels from "../../src/transformer/output-size";
import type { ResizeOptions, TransformationStep } from "../../src/transformer/types";
import VideoTransformer from "../../src/transformer/video-transformer";
import { makeImage, seedFile } from "../__helpers__/media";

const ID = "image-file";
const SOURCE = { height: 40, width: 10 };

const setup = async (): Promise<MemoryStorage> => {
    const storage = new MemoryStorage();

    await seedFile(storage, ID, await makeImage(SOURCE.width, SOURCE.height), "image/png");

    return storage;
};

const setupSvg = async (width: string, height: string): Promise<MemoryStorage> => {
    const storage = new MemoryStorage();

    await seedFile(storage, ID, Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`), "image/svg+xml");

    return storage;
};

describe("size of transformed images", () => {
    it.each(["cover", "contain", "fill", "inside", "outside"] as const)("is never larger than calculated with fit=%s", async (fit) => {
        expect.hasAssertions();

        const transformer = new ImageTransformer(await setup());
        const sizes: ResizeOptions[] = [{ width: 60 }, { height: 60 }, { height: 20, width: 60 }, { height: 60, width: 20 }];
        const flags: ResizeOptions[] = [{}, { withoutEnlargement: true }, { withoutReduction: true }];
        const pipelines = sizes.flatMap((size) =>
            flags.flatMap((flag) =>
                [0, 30, 90].map((angle): TransformationStep[] => [
                    { options: { ...size, ...flag, fit }, type: "resize" },
                    { options: { angle }, type: "rotate" },
                ]),
            ),
        );

        await Promise.all(
            pipelines.map(async (steps) => {
                const { height, width } = await transformer.transform(ID, steps);

                // Sharp rounds each side up.
                expect((width - 2) * (height - 2), JSON.stringify(steps)).toBeLessThanOrEqual(getMaxOutputPixels(SOURCE, steps));
            }),
        );
    });

    it.each([
        ["both sides", { fit: "fill", height: 20, width: 30 }, 600],
        ["an image whose edges are cut off", { height: 20, width: 30 }, 3600],
        ["one side of a high image", { width: 100 }, 40_000],
        ["outside", { fit: "outside", height: 40, width: 100 }, 40_000],
    ] as const)("is calculated for %s", (_name, options, expected) => {
        expect.assertions(1);

        expect(getMaxOutputPixels(SOURCE, [{ options, type: "resize" }])).toBe(expected);
    });

    it("counts an affine step after the resize, and an image turned by its orientation", () => {
        expect.assertions(4);

        const resize: TransformationStep = { options: { width: 20 }, type: "resize" };

        expect(getMaxOutputPixels(SOURCE, [{ options: { matrix: [3, 0, 0, 3] }, type: "affine" }, resize])).toBe(14_400);
        expect(getMaxOutputPixels({ height: 10, width: 40 }, [{ options: {}, type: "autoOrient" }, resize])).toBe(1600);

        // Without an angle, a rotation is an autoOrient, also in front of another rotation.
        const orient = { options: {}, type: "rotate" } as unknown as TransformationStep;

        expect(getMaxOutputPixels({ height: 10, width: 40 }, [resize, orient, { options: { angle: 180 }, type: "rotate" }])).toBe(1600);
        // Only the last affine step has an effect.
        expect(
            getMaxOutputPixels(SOURCE, [
                { options: { matrix: [0.1, 0, 0, 0.1] }, type: "affine" },
                { options: { matrix: [3, 0, 0, 3] }, type: "affine" },
            ]),
        ).toBe(3600);
    });

    it.each([
        ["400x400", [["crop", 200, 300], ["rotate", 5], ["resize", 400]]],
        ["400x400", [["crop", 40, 400], ["rotate", 5], ["resize", 400]]],
        ["200x200", [["crop", 20, 200], ["rotate", 45], ["resize", 200]]],
        ["20x200", [["rotate", 45], ["resize", 200], ["rotate", 360]]],
        ["200x20", [["resize", 200], ["rotate", 45], ["resize", 200]]],
        ["200x20", [["rotate", 5], ["resize", 200], ["rotate", 80]]],
        ["400x100", [["rotate", 90], ["resize", 400], ["rotate", 45]]],
        ["400x300", [["rotate", 5], ["resize", 400], ["rotate", 80]]],
    ] as [string, [string, number, number?][]][])("is never smaller than the result of a rotation and a resize: %s %j", async (size, list) => {
        expect.assertions(1);

        const [width, height] = size.split("x").map(Number) as [number, number];
        const steps = list.map(([type, first, second]) => {
            if (type === "crop") {
                return { options: { height: second, left: 0, top: 0, width: first }, type };
            }

            return { options: type === "rotate" ? { angle: first } : { width: first }, type };
        }) as TransformationStep[];
        const storage = new MemoryStorage();

        await seedFile(storage, ID, await makeImage(width, height), "image/png");

        const result = await new ImageTransformer(storage).transform(ID, steps);

        expect((result.width - 2) * (result.height - 2)).toBeLessThanOrEqual(getMaxOutputPixels({ height, width }, steps));
    });

    it("counts both directions of an image that is turned without a resize", async () => {
        expect.assertions(6);

        const matrix: [number, number, number, number] = [1, 10, 0, 1];
        const affine: TransformationStep = { options: { matrix }, type: "affine" };
        const wide = { height: 10, width: 100 };
        const image = await sharp(await makeImage(wide.width, wide.height)).jpeg().withMetadata({ orientation: 6 }).toBuffer();
        const storage = new MemoryStorage();

        await seedFile(storage, ID, image, "image/jpeg");

        const crop: TransformationStep = { options: { height: 50, left: 0, top: 0, width: 5 }, type: "crop" };
        const turn: TransformationStep = { options: { angle: 90 }, type: "rotate" };

        for (const steps of [[{ options: {}, type: "autoOrient" } as TransformationStep, affine], [turn, affine], [affine, turn], [turn, crop, affine]]) {
            const { height, width } = await new ImageTransformer(storage).transform(ID, steps);

            // Sharp rounds each side up.
            expect((width - 2) * (height - 2), JSON.stringify(steps)).toBeLessThanOrEqual(getMaxOutputPixels(wide, steps));
        }

        const limited = new ImageTransformer(storage, { maxOutputPixels: 20_000 });

        await expect(limited.transform(ID, [{ options: {}, type: "autoOrient" }, affine])).rejects.toThrow("more than 20000 pixels");
        await expect(limited.transform(ID, [affine])).resolves.toMatchObject({ height: 10, width: 200 });
    });

    it.each([
        ["width=20&height=20&fit=fill", 200],
        ["width=20&height=21&fit=fill", 400],
        ["width=10&height=10", 200],
        ["width=11&height=10", 400],
        ["width=20", 400],
        ["width=20&height=20&fit=fill&angle=45", 400],
        // Turned first: 40x10 becomes 10 wide and 40 high, or the other way round.
        ["height=20&angle=90", 400],
        ["format=webp", 200],
    ])("answers %s with %i when 400 pixels are allowed", async (query, status) => {
        expect.assertions(1);

        const storage = await setup();
        const handler = new RestFetch({ mediaTransformer: new MediaTransformer(storage, { ImageTransformer, maxOutputPixels: 400 }), storage });
        const response = await handler.fetch(new Request(`http://localhost/files/${ID}?${query}`));

        expect(response.status).toBe(status);
    });

    it.each([
        ["width=60", 400],
        ["width=60&fit=fill", 400],
        ["width=60&height=1&fit=fill", 400],
        ["width=20&fit=fill", 200],
    ])("answers %s of an SVG with %i when 1000 pixels are allowed", async (query, status) => {
        expect.assertions(1);

        const storage = await setupSvg("10", "10");
        const handler = new RestFetch({ mediaTransformer: new MediaTransformer(storage, { ImageTransformer, maxOutputPixels: 1000 }), storage });
        const response = await handler.fetch(new Request(`http://localhost/files/${ID}?${query}`));

        expect(response.status).toBe(status);
    });

    it("counts an SVG with its exact size", () => {
        expect.assertions(3);

        const contain: TransformationStep = { options: { fit: "contain", height: 1000, width: 1000, withoutReduction: true }, type: "resize" };

        // 1.49 x 1.49 is reported as 1 x 1, and drawn with 1490 x 1490 pixels.
        expect(getMaxOutputPixels({ height: 1, width: 1 }, [contain], true)).toBeGreaterThanOrEqual(1490 * 1490);
        // Exactly the limit for an SVG of an ordinary size
        expect(getMaxOutputPixels({ height: 24, width: 24 }, [{ options: { height: 1000, width: 1000 }, type: "resize" }], true)).toBe(1_000_000);

        // 0.5 x 1.49 is reported as 1 x 1, and 300 pixels wide it is 894 high.
        expect(getMaxOutputPixels({ height: 1, width: 1 }, [{ options: { width: 300 }, type: "resize" }], true)).toBeGreaterThanOrEqual(300 * 894);
    });

    it.each([Number.NaN, 0, -1])("refuses %d as the limit", async (maxOutputPixels) => {
        expect.assertions(1);

        const storage = await setup();

        expect(() => new MediaTransformer(storage, { ImageTransformer, maxOutputPixels })).toThrow("`maxOutputPixels` must be a number above 0");
    });

    it("gives out no larger image, even if the calculation is too low", async () => {
        expect.assertions(3);

        const transformer = new ImageTransformer(await setupSvg("19.6", "50.4"), { maxOutputPixels: 2_500_000 });

        // Reported as 20 x 50, and drawn with 1000 x 2571 pixels.
        expect(getMaxOutputPixels({ height: 50, width: 20 }, [{ options: { width: 1000 }, type: "resize" }], true)).toBe(2_500_000);
        await expect(transformer.resize(ID, { width: 1000 })).rejects.toThrow("more than 2500000 pixels");
        await expect(transformer.resize(ID, { width: 900 })).resolves.toMatchObject({ width: 900 });
    });

    it.each([
        [[{ options: { fit: "contain", height: null, width: 50 }, type: "resize" }]],
        [[{ options: { fit: "fill", height: null, width: 500 }, type: "resize" }]],
        [
            [
                { options: {}, type: "rotate" },
                { options: { width: 50 }, type: "resize" },
            ],
        ],
        [[{ options: { angle: Number.NaN }, type: "rotate" }]],
    ])("refuses steps with values that sharp ignores: %j", async (steps) => {
        expect.assertions(1);

        const transformer = new ImageTransformer(await setup(), { maxOutputPixels: 1000 });

        await expect(transformer.transform(ID, steps as unknown as TransformationStep[])).rejects.toThrow("more than 1000 pixels");
    });

    it("counts the resize of the first of two crops", () => {
        expect.assertions(1);

        const crop = (width: number, height: number): TransformationStep => {
            return { options: { height, left: 0, top: 0, width }, type: "crop" };
        };

        // Sharp resizes 10 x 40 to 100 x 400, and cuts 5 x 5 out of that.
        expect(getMaxOutputPixels(SOURCE, [crop(10, 40), crop(5, 5), { options: { width: 100 }, type: "resize" }])).toBe(40_000);
    });

    it("is refused for an image transformer that does not keep to it, or none", async () => {
        expect.assertions(3);

        class OwnTransformer extends ImageTransformer {
            public override readonly enforcesMaxOutputPixels = false;
        }

        const storage = await setup();
        const message = "`maxOutputPixels` needs an `ImageTransformer` that keeps to it";

        expect(() => new MediaTransformer(storage, { ImageTransformer: OwnTransformer, maxOutputPixels: 1000 })).toThrow(message);
        expect(() => new MediaTransformer(storage, { maxOutputPixels: 1000, VideoTransformer })).toThrow(message);
        expect(() => new MediaTransformer(storage, { ImageTransformer: OwnTransformer })).not.toThrow();
    });

    it("has no limit by default", async () => {
        expect.assertions(1);

        await expect(new ImageTransformer(await setup()).resize(ID, { height: 2000, width: 2000 })).resolves.toMatchObject({ height: 2000, width: 2000 });
    });
});
