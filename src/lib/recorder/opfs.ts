import { reportError } from "@/lib/observability/report-error";

/**
 * Crash-safe buffering for a recording in progress (IMPLEMENTATION_PLAN §6.5).
 *
 * `MediaRecorder` hands us a `Blob` every second. Keeping ~95 MB of those in an
 * array works right up until the tab is killed, at which point a five-minute
 * take is gone with no trace that it ever existed. Streaming them into the
 * Origin Private File System instead costs one `write()` per chunk and buys two
 * things: the memory is the browser's problem rather than ours, and a file
 * survives the tab that wrote it — which is what makes "Recover unsaved
 * recording" possible on the next load.
 *
 * OPFS is origin-private and invisible in any file picker. Nothing here touches
 * the user's real filesystem.
 */

/** Everything this module writes is named `rec-<sessionId>[.suffix]`. */
const PREFIX = "rec-";

/** Marks the remuxed output, so recovery can tell a finished file from a raw one. */
const FINAL_SUFFIX = ".final";

/**
 * Session files older than this are offered for recovery; anything older still
 * is swept. Six hours is long enough to survive a crash and a lunch break, short
 * enough that a forgotten recording does not sit in the user's storage quota
 * forever.
 */
const RECOVERY_MAX_AGE_MS = 6 * 60 * 60 * 1000;

export function isOpfsSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.storage?.getDirectory === "function" &&
    // Safari shipped `getDirectory` before `createWritable`, so the presence of
    // the directory API alone is not enough to conclude we can stream into it.
    typeof FileSystemFileHandle !== "undefined" &&
    "createWritable" in FileSystemFileHandle.prototype
  );
}

async function root(): Promise<FileSystemDirectoryHandle> {
  return navigator.storage.getDirectory();
}

/**
 * A sink for `MediaRecorder`'s `dataavailable` chunks.
 *
 * `write()` is deliberately serialised through one promise chain rather than
 * awaited by the caller: `ondataavailable` is not an async context, and firing
 * concurrent writes at a single `FileSystemWritableFileStream` interleaves them
 * into a corrupt file. Chaining keeps the chunks in the order the encoder
 * produced them, which for a media container is the only order that plays.
 */
export class OpfsRecordingBuffer {
  private writable: FileSystemWritableFileStream | null = null;
  private queue: Promise<void> = Promise.resolve();
  private bytesWritten = 0;
  private failed = false;

  private constructor(
    readonly sessionId: string,
    private readonly handle: FileSystemFileHandle,
  ) {}

  static async open(sessionId: string): Promise<OpfsRecordingBuffer> {
    const dir = await root();
    const handle = await dir.getFileHandle(`${PREFIX}${sessionId}`, {
      create: true,
    });
    const buffer = new OpfsRecordingBuffer(sessionId, handle);
    buffer.writable = await handle.createWritable();

    // Ask the browser not to evict this under storage pressure. Best-effort: a
    // refusal is not a reason to fail the recording, it just means the file is
    // evictable, which it would have been anyway.
    void navigator.storage.persist?.().catch(() => undefined);

    return buffer;
  }

  /** Queues a chunk. Never throws — a failed write must not kill the recording. */
  write(chunk: Blob): void {
    if (this.failed || !this.writable) return;
    this.queue = this.queue
      .then(async () => {
        await this.writable?.write(chunk);
        this.bytesWritten += chunk.size;
      })
      .catch((error) => {
        // Out of quota, or the file was evicted. The in-memory chunks the
        // recorder store also keeps are the fallback, so mark this dead and stop
        // trying rather than logging once per second for the rest of the take.
        this.failed = true;
        reportError(error, {
          feature: "recorder",
          operation: "write_recording_buffer",
          level: "warning",
        });
      });
  }

  get size(): number {
    return this.bytesWritten;
  }

  get isHealthy(): boolean {
    return !this.failed;
  }

  /**
   * Flushes and returns the recording as a `File`.
   *
   * A `File` from OPFS is backed by disk rather than by an ArrayBuffer, so
   * slicing it for upload reads lazily — the 95 MB never has to be resident.
   * Returns null if any write failed, so the caller falls back to the chunks it
   * kept in memory rather than uploading a truncated file.
   */
  async close(type: string): Promise<File | null> {
    await this.queue;
    try {
      await this.writable?.close();
    } catch {
      this.failed = true;
    }
    this.writable = null;
    if (this.failed) return null;

    const file = await this.handle.getFile();
    return new File([file], this.handle.name, {
      type,
      lastModified: file.lastModified,
    });
  }

  /** Abandons the recording and removes its file. */
  async discard(): Promise<void> {
    try {
      await this.queue;
      await this.writable?.abort();
    } catch {
      // Already closed or aborted.
    }
    this.writable = null;
    await removeSession(this.sessionId);
  }
}

/**
 * Writes the finalized (remuxed) recording back into OPFS and hands back a
 * disk-backed `File`.
 *
 * The remuxer's output arrives as one `ArrayBuffer`, and slicing *that* for
 * upload would keep the whole video resident for the duration of the upload on
 * top of whatever the encode already cost. Round-tripping through OPFS trades
 * one sequential write for a file the uploader can slice lazily.
 */
export async function persistFinalized(
  sessionId: string,
  data: BlobPart,
  type: string,
): Promise<File | null> {
  if (!isOpfsSupported()) return null;
  try {
    const dir = await root();
    const handle = await dir.getFileHandle(
      `${PREFIX}${sessionId}${FINAL_SUFFIX}`,
      {
        create: true,
      },
    );
    const writable = await handle.createWritable();
    await writable.write(data);
    await writable.close();

    const file = await handle.getFile();
    return new File([file], handle.name, {
      type,
      lastModified: file.lastModified,
    });
  } catch (error) {
    reportError(error, {
      feature: "recorder",
      operation: "persist_finalized_recording",
      level: "warning",
    });
    return null;
  }
}

export interface RecoverableRecording {
  sessionId: string;
  /** The remuxed file if finalize got that far, otherwise the raw capture. */
  file: File;
  sizeBytes: number;
  recordedAt: number;
  /** False when only the raw `MediaRecorder` output survived. */
  finalized: boolean;
}

/**
 * Finds a recording a previous session left behind (§6.5).
 *
 * Only ever offers **one** — the most recent. A list of orphaned takes is a
 * filesystem browser, and the case this exists for is "the tab died, give me my
 * recording back", which has exactly one answer.
 */
export async function findRecoverableRecording(
  excludeSessionId?: string,
): Promise<RecoverableRecording | null> {
  if (!isOpfsSupported()) return null;

  try {
    const dir = await root();
    const cutoff = Date.now() - RECOVERY_MAX_AGE_MS;
    let best: RecoverableRecording | null = null;

    for await (const [name, handle] of dir.entries()) {
      if (!name.startsWith(PREFIX) || handle.kind !== "file") continue;

      const finalized = name.endsWith(FINAL_SUFFIX);
      const sessionId = name.slice(
        PREFIX.length,
        finalized ? -FINAL_SUFFIX.length : undefined,
      );
      if (sessionId === excludeSessionId) continue;

      const file = await (handle as FileSystemFileHandle).getFile();

      // Too old to be interesting, or empty because the recorder never produced
      // a chunk. Either way it is litter, and this is the cheapest place to
      // notice — the sweep and the scan are the same directory walk.
      if (file.lastModified < cutoff || file.size === 0) {
        await dir.removeEntry(name).catch(() => undefined);
        continue;
      }

      const candidate: RecoverableRecording = {
        sessionId,
        file,
        sizeBytes: file.size,
        recordedAt: file.lastModified,
        finalized,
      };

      // Newest wins; on a tie the finalized file wins, since a session that got
      // as far as remuxing left both and the remuxed one is the playable one.
      if (
        !best ||
        candidate.recordedAt > best.recordedAt ||
        (candidate.recordedAt === best.recordedAt &&
          candidate.finalized &&
          !best.finalized)
      ) {
        best = candidate;
      }
    }

    return best;
  } catch (error) {
    reportError(error, {
      feature: "recorder",
      operation: "scan_recoverable_recordings",
      level: "warning",
    });
    return null;
  }
}

/** Removes both files for a session — the raw capture and any remuxed output. */
export async function removeSession(sessionId: string): Promise<void> {
  if (!isOpfsSupported()) return;
  try {
    const dir = await root();
    await dir.removeEntry(`${PREFIX}${sessionId}`).catch(() => undefined);
    await dir
      .removeEntry(`${PREFIX}${sessionId}${FINAL_SUFFIX}`)
      .catch(() => undefined);
  } catch (error) {
    reportError(error, {
      feature: "recorder",
      operation: "remove_saved_session",
      level: "warning",
    });
  }
}

export function newSessionId(): string {
  return typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
