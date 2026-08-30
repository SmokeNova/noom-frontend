import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  CanvasSink,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  WebMOutputFormat,
} from "mediabunny";
import { reportError } from "@/lib/observability/report-error";

/**
 * The step that makes seeking work (IMPLEMENTATION_PLAN §6.6).
 *
 * `MediaRecorder` writes its container header before it knows how long the
 * recording will be, so what comes out has **no duration and no seek index**:
 * WebM's `Info/Duration` is missing or `Infinity` and `Cues` is absent; MP4 gets
 * a `moov` atom at the *end*, so a player has to fetch the whole file before it
 * can show a scrubber. Symptom either way is `0:00`/`Infinity` on the timeline
 * and seeking that is broken or linear-scan slow.
 *
 * mediabunny fixes it by **remuxing** — reading the packets out of one container
 * and writing them into a fresh one with correct headers. No re-encode, so a
 * five-minute recording takes seconds rather than minutes and the quality is
 * bit-identical.
 *
 * ── The one decision worth explaining ───────────────────────────────────────
 *
 * **A WebM recording stays WebM.** The plan floats remuxing WebM→MP4 "cheaply"
 * (§6.4), and that is not what it would be: WebM carries VP8/VP9 and MP4 carries
 * H.264, so there is no packet-copy path between them — it is a full transcode,
 * minutes of pegged CPU on the user's machine for a container swap. Since Chrome
 * and Edge (the browsers §6.3 declares supported for recording) and Safari all
 * record H.264/MP4 already, the transcode would only ever run for Firefox, and
 * only to remove a caveat Firefox users do not have: they can play the WebM they
 * just recorded. So each container is remuxed into itself, and the mime type the
 * recorder produced is what gets stored.
 *
 * Everything here is best-effort by construction. A recording that cannot be
 * remuxed is still a recording, and losing a five-minute take to a demuxer edge
 * case would be a far worse outcome than a scrubber that seeks imprecisely.
 */

export interface FinalizedRecording {
  /** Remuxed if that worked, otherwise exactly what `MediaRecorder` produced. */
  data: Blob;
  mimeType: string;
  /** Read out of the container, so it is the real duration rather than a timer's. */
  durationMs: number;
  width: number | null;
  height: number | null;
  /** JPEG poster frame, or null if no frame could be decoded. */
  poster: Blob | null;
  /** False when the remux was skipped or failed — the file plays, seeking may be rough. */
  remuxed: boolean;
}

export type FinalizeStage = "remuxing" | "poster";

export interface FinalizeOptions {
  /** `progress` is 0–1 within `stage`. */
  onProgress?: (stage: FinalizeStage, progress: number) => void;
  /**
   * The recorder's own wall-clock measurement, used only when the container
   * cannot be read. It is the less accurate of the two — it counts how long the
   * user held the button, not how much media was encoded — but a slightly wrong
   * duration beats `0:00` on the library card.
   */
  fallbackDurationMs?: number;
}

const JPEG_QUALITY = 0.72;

/**
 * Ceilings on the two steps that can hang rather than fail.
 *
 * Both go through WebCodecs, and a `VideoDecoder` asked for a codec the machine
 * cannot actually decode does not reject — it simply never emits a frame, and
 * the promise waiting on it never settles. Observed for real: VP9 in headless
 * Chromium, where the poster pass sat forever and left the Save button disabled
 * with the progress bar at 0%.
 *
 * A recording is not worth losing to that. Past these, finalize gives up on the
 * step and carries on with what it has — the raw capture still uploads and still
 * plays; only the seek index or the thumbnail is missing.
 *
 * Generous relative to the work: a 95 MB remux is seconds, and 60 s of margin
 * costs nothing on the path where it succeeds.
 */
const REMUX_TIMEOUT_MS = 90_000;
const PROBE_TIMEOUT_MS = 20_000;

/** Where to grab the poster from: far enough in to have content, early enough to be quick. */
const POSTER_AT_FRACTION = 0.25;
const POSTER_MAX_SECONDS = 3;

export async function finalizeRecording(
  raw: Blob,
  recordedMimeType: string,
  options: FinalizeOptions = {},
): Promise<FinalizedRecording> {
  const container = containerOf(recordedMimeType);

  let working = raw;
  let remuxed = false;

  try {
    options.onProgress?.("remuxing", 0);
    const output = await withTimeout(
      remux(working, container, (p) => options.onProgress?.("remuxing", p)),
      REMUX_TIMEOUT_MS,
      null,
    );
    if (output) {
      working = output;
      remuxed = true;
    }
  } catch {
    // Fall through with the original blob. See the note at the top of the file.
  }
  options.onProgress?.("remuxing", 1);

  options.onProgress?.("poster", 0);
  const probed = await withTimeout(probe(working), PROBE_TIMEOUT_MS, {
    durationMs: 0,
    width: null,
    height: null,
    poster: null,
  });
  options.onProgress?.("poster", 1);

  return {
    data: working,
    mimeType: container === "webm" ? "video/webm" : "video/mp4",
    durationMs: probed.durationMs || (options.fallbackDurationMs ?? 0),
    width: probed.width,
    height: probed.height,
    poster: probed.poster,
    remuxed,
  };
}

/**
 * Copies every track into a fresh container of the same kind.
 *
 * `fastStart: 'in-memory'` is the MP4 half of the fix: it buffers the output so
 * the `moov` atom can be written at the *front*, which is what lets a player
 * start showing a timeline from the first range request instead of after the
 * whole download. It costs holding the file in memory once, which at a 150 MB
 * ceiling is affordable — and the caller writes the result straight back to
 * OPFS, so it does not stay resident for the upload.
 */
async function remux(
  raw: Blob,
  container: "mp4" | "webm",
  onProgress: (progress: number) => void,
): Promise<Blob | null> {
  const input = new Input({
    source: new BlobSource(raw),
    formats: ALL_FORMATS,
  });
  const output = new Output({
    format:
      container === "mp4"
        ? new Mp4OutputFormat({ fastStart: "in-memory" })
        : new WebMOutputFormat(),
    target: new BufferTarget(),
  });

  const conversion = await Conversion.init({ input, output });

  /**
   * `isValid` is false when a track cannot be carried across. Bailing to the
   * original is right: the original has every track, just a bad index — which is
   * strictly better than a well-indexed file with the audio missing.
   */
  if (!conversion.isValid) return null;

  conversion.onProgress = (progress) => onProgress(progress);
  await conversion.execute();

  const buffer = output.target.buffer;
  if (!buffer) return null;

  return new Blob([buffer], {
    type: container === "mp4" ? "video/mp4" : "video/webm",
  });
}

interface Probed {
  durationMs: number;
  width: number | null;
  height: number | null;
  poster: Blob | null;
}

/**
 * Reads duration and dimensions out of the container and grabs a poster frame.
 *
 * The duration is taken from the file rather than from the wall clock the
 * recorder kept, because they disagree: the timer measures how long the user
 * held the button, the container knows how much media actually got encoded, and
 * the scrubber is drawn from the latter.
 */
async function probe(blob: Blob): Promise<Probed> {
  const fallback: Probed = {
    durationMs: 0,
    width: null,
    height: null,
    poster: null,
  };

  try {
    const input = new Input({
      source: new BlobSource(blob),
      formats: ALL_FORMATS,
    });
    const durationSec = await input.computeDuration();
    const track = await input.getPrimaryVideoTrack();

    if (!track)
      return { ...fallback, durationMs: Math.round(durationSec * 1000) };

    const width = await track.getDisplayWidth();
    const height = await track.getDisplayHeight();

    return {
      durationMs: Math.round(durationSec * 1000),
      width,
      height,
      poster: await posterFrame(track, durationSec),
    };
  } catch {
    return fallback;
  }
}

async function posterFrame(
  track: Awaited<ReturnType<Input["getPrimaryVideoTrack"]>>,
  durationSec: number,
): Promise<Blob | null> {
  if (!track) return null;

  try {
    const sink = new CanvasSink(track, {
      // Thumbnails are shown at ~320px in the library grid; 640 wide covers a
      // 2x display and keeps the JPEG well under 100 KB, which matters because
      // every thumbnail is an object in a governed 8 GiB budget.
      width: 640,
      fit: "contain",
    });

    const at = Math.min(durationSec * POSTER_AT_FRACTION, POSTER_MAX_SECONDS);
    const wrapped = (await sink.getCanvas(at)) ?? (await sink.getCanvas(0));
    if (!wrapped) return null;

    return await toJpeg(wrapped.canvas);
  } catch {
    return null;
  }
}

function toJpeg(
  canvas: HTMLCanvasElement | OffscreenCanvas,
): Promise<Blob | null> {
  if (canvas instanceof OffscreenCanvas) {
    return canvas.convertToBlob({ type: "image/jpeg", quality: JPEG_QUALITY });
  }
  return new Promise((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
  });
}

/**
 * Resolves with `fallback` if `work` has not settled in time.
 *
 * The abandoned promise is left to run — there is no way to cancel a decode
 * mid-flight. The observed promise keeps a rejection arriving after the
 * fallback from becoming unhandled and reports that genuinely late failure.
 */
async function withTimeout<T>(
  work: Promise<T>,
  ms: number,
  fallback: T,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let expired = false;
  const expiry = new Promise<T>((resolve) => {
    timer = setTimeout(() => {
      expired = true;
      resolve(fallback);
    }, ms);
  });

  const observedWork = work.catch((error) => {
    if (expired) {
      reportError(error, {
        feature: "media",
        operation: "late_finalize_task",
        level: "warning",
      });
    }
    throw error;
  });

  try {
    return await Promise.race([observedWork, expiry]);
  } finally {
    clearTimeout(timer);
  }
}

/** `video/webm;codecs=vp9,opus` -> `webm`. Anything unrecognised is treated as MP4. */
export function containerOf(mimeType: string): "mp4" | "webm" {
  return mimeType.toLowerCase().includes("webm") ? "webm" : "mp4";
}
