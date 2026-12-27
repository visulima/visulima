import { stat } from "node:fs/promises";

import { getChunks, getTotalSize, isChunkedUpload, isChunkedUploadComplete } from "../../utils/chunked-upload";
import { ERRORS, throwErrorCode } from "../../utils/errors";
import RangeHasher from "../../utils/range-hasher";
import type { ConditionalOptions, DiskStorageWithChecksumOptions, OperationOptions } from "../types";
import type { File, FilePart, FileQuery } from "../utils/file";
import DiskStorage from "./disk-storage";

/** Whether chunks are missing. The status is no help: a chunk at the end of the file alone sets it to completed. */
const isUnfinished = (file: File): boolean =>
    isChunkedUpload(file) && !isChunkedUploadComplete(getChunks(file), getTotalSize(file) ?? file.size ?? Number.POSITIVE_INFINITY, undefined, false);

/**
 * Additionally calculates checksum of the file/range. `checksum: false` turns that off, leaving a
 * plain {@link DiskStorage}.
 */
class DiskStorageWithChecksum<TFile extends File = File> extends DiskStorage<TFile> {
    private readonly hashes?: RangeHasher;

    /** Finished chunked uploads whose file is being read. No lock of its own: it would count for `concurrency`. */
    private readonly reading = new Set<string>();

    /** Records of updates, which change no bytes. */
    private readonly updates = new WeakSet<File>();

    /** Records to save with the hash they have. */
    private readonly unchanged = new WeakSet<File>();

    public constructor(config: DiskStorageWithChecksumOptions<TFile>) {
        super(config);

        if (config?.checksum !== false) {
            this.hashes = new RangeHasher(config?.checksum === "sha1" ? "sha1" : "md5");
        }
    }

    public override async delete(query: FileQuery, options?: ConditionalOptions & OperationOptions): Promise<TFile> {
        const deleted = await super.delete(query, options);

        this.hashes?.delete(this.getFilePath(deleted.name));

        return deleted;
    }

    /**
     * Records the hash of the bytes stored so far with every save of an upload's metadata. A chunked upload
     * gets it when all chunks are there: before, each of them could make the server read the whole file.
     */
    public override async saveMeta(file: TFile): Promise<TFile> {
        const { hashes } = this;

        if (hashes === undefined || this.unchanged.delete(file)) {
            return super.saveMeta(file);
        }

        const path = this.getFilePath(file.name);

        if (isChunkedUpload(file)) {
            // Other instances can have written chunks, so only the file itself counts.
            hashes.delete(path);

            if (isUnfinished(file)) {
                delete file.hash;

                return super.saveMeta(file);
            }
        }

        // A completed empty file has a hash too: that of no bytes.
        if (file.bytesWritten > 0 || file.status === "completed") {
            // Rebuilt from disk when no write left it cached (e.g. after an aborted write).
            const hash = await hashes.init(path);

            file.hash = { algorithm: hashes.algorithm, value: hash.copy().digest("hex") };
        } else {
            // A fresh upload, possibly replacing an earlier one under the same name.
            hashes.delete(path);
        }

        if (file.status === "completed") {
            hashes.delete(path);
        }

        return super.saveMeta(file);
    }

    /**
     * An update changes no bytes, so the hash stays. It is only calculated when it is missing, as after the last
     * chunk was recorded.
     */
    protected override async saveUpdate(file: TFile): Promise<TFile> {
        if (file.hash !== undefined && !isUnfinished(file)) {
            this.unchanged.add(file);

            return this.saveMeta(file);
        }

        if (this.hashes === undefined || !isChunkedUpload(file)) {
            return this.saveMeta(file);
        }

        if (isUnfinished(file)) {
            this.updates.add(file);

            const saved = await this.saveMeta(file).finally(() => this.updates.delete(file));

            // The save can have merged in the last chunks, recorded by another instance.
            if (isUnfinished(file) || file.hash !== undefined) {
                return saved;
            }
        } else if (!isUnfinished(await this.meta.get(file.id))) {
            // The upload was finished before, so nothing is written to it any more.
            return this.saveMeta(file);
        }

        // A chunk that is sent again must not change the file while it is read.
        if (this.locker.has(file.id) || this.reading.has(file.id)) {
            return throwErrorCode(ERRORS.FILE_LOCKED);
        }

        this.reading.add(file.id);

        try {
            return await this.saveMeta(file);
        } finally {
            this.reading.delete(file.id);
        }
    }

    /** An update that began before the last chunk was recorded keeps the hash. After a write, it can be another one. */
    protected override mergeProgress(file: TFile, stored: TFile): void {
        super.mergeProgress(file, stored);

        if (this.updates.has(file) && !isUnfinished(stored)) {
            file.hash = stored.hash;
        }
    }

    protected override async lock(key: string): Promise<string> {
        return this.reading.has(key) ? throwErrorCode(ERRORS.FILE_LOCKED) : super.lock(key);
    }

    protected override async lazyWrite(part: File & FilePart): Promise<[number, ERRORS?]> {
        const { hashes } = this;

        if (hashes === undefined) {
            return super.lazyWrite(part);
        }

        const path = this.getFilePath(part.name);

        // The running hash covers the file from its first byte, so only a write appending at its end
        // can extend it. Any other one (an out-of-order or re-sent chunk) is hashed from disk on the next save.
        const { size } = await stat(path);

        if (isChunkedUpload(part) || part.start !== size) {
            hashes.delete(path);

            return super.lazyWrite(part);
        }

        await hashes.init(path);

        const digester = hashes.digester(path);
        let digested = 0;

        digester.on("data", (chunk: Buffer) => {
            digested += chunk.length;
        });

        const result = await super.lazyWrite(part, [digester]).catch((error: unknown) => {
            hashes.delete(path);

            throw error;
        });

        if (result[1] !== undefined || result[0] !== part.start + digested) {
            // The digester saw bytes that were truncated or only partly stored: rebuild from disk next time.
            hashes.delete(path);
        } else {
            hashes.set(path, digester.hash);
        }

        return result;
    }
}

export default DiskStorageWithChecksum;
