import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  canEncodeAudio,
  Conversion,
  Input,
  OggOutputFormat,
  Output,
} from "mediabunny";

/**
 * Pulls the audio track out of a recording, as Opus in an Ogg container.
 *
 * `IMPLEMENTATION_PLAN.md` §12.2 step 3 called this "not optional" because the
 * transcription API caps its input at 25 MB while a five-minute 720p recording
 * is ~95 MB. Moving generation to our own server did not make it optional — it
 * made it *more* load-bearing, for two reasons the plan could not have had:
 *
 *  - **The API is a 512 MB / 0.1 CPU instance whose whole viability rests on
 *    video bytes never passing through it** (§2.4.2). This is the one request in
 *    the app that sends media to our own API rather than to the bucket, and it
 *    is affordable only because what it sends is ~1.2 MB.
 *  - **Everything the browser sends goes through the Next.js `/api/*` route**,
 *    which on Vercel is a serverless function with a hard 4.5 MB request-body
 *    limit that no configuration raises. Mono Opus at 32 kbps leaves nearly 4×
 *    headroom; the raw recording would not fit by a factor of twenty.
 *
 * ── The parameters, and why each is the smallest defensible value ───────────
 *
 * **Mono**, because a screen recording's audio is one person talking into one
 * microphone, and a second identical channel is a doubling of size for nothing.
 * **32 kbps**, which is Opus's comfortable floor for intelligible speech — well
 * below music quality and well above the point where a transcriber starts
 * guessing. **16 kHz**, because speech energy lives under 8 kHz and the model
 * resamples to something like this anyway; sending 48 kHz would be paying to
 * transmit silence above the range.
 *
 * Together: 300 s × 32 kbps / 8 ≈ 1.2 MB.
 */

/** Mirrors the API's `MAX_AUDIO_BYTES`. Refuse locally rather than get a 413. */
export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

const AUDIO_BITRATE = 32_000;
const SAMPLE_RATE = 16_000;

/**
 * Extraction is a decode-and-re-encode, not a remux — there is no packet-copy
 * path from AAC or Opus-in-WebM into a fresh Ogg stream — so it is real work on
 * the user's CPU. It is still an order of magnitude cheaper than the video
 * remux next door, and the same failure mode applies: a `AudioDecoder` handed a
 * codec the machine cannot actually decode never emits a frame and never
 * settles (see `finalize.ts`).
 */
const EXTRACT_TIMEOUT_MS = 120_000;

export type ExtractAudioFailure =
  | "no_audio"
  | "unsupported"
  | "too_large"
  | "failed";

export class ExtractAudioError extends Error {
  constructor(readonly reason: ExtractAudioFailure, message: string) {
    super(message);
    this.name = "ExtractAudioError";
  }
}

export interface ExtractAudioOptions {
  /** 0–1. Called as the conversion runs. */
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

/**
 * Returns an `audio/ogg` blob, or throws `ExtractAudioError` with a reason the
 * caller can turn into a sentence.
 *
 * Every failure here is *recoverable* by construction: the recording itself is
 * untouched, and a transcript is an addition to it rather than part of it. So
 * nothing in this file is allowed to reject in a way that could lose an upload
 * — the callers treat a throw as "no transcript this time".
 */
export async function extractAudio(
  video: Blob,
  options: ExtractAudioOptions = {},
): Promise<Blob> {
  if (!(await canEncodeAudio("opus", { numberOfChannels: 1, sampleRate: SAMPLE_RATE }))) {
    throw new ExtractAudioError(
      "unsupported",
      "This browser cannot encode Opus, so the audio cannot be prepared here.",
    );
  }

  const input = new Input({ source: new BlobSource(video), formats: ALL_FORMATS });

  /**
   * Checked before the conversion rather than inferred from an empty result:
   * a recording with no microphone and no system audio is an ordinary thing to
   * have made, and "there is nothing to transcribe" is a different message from
   * "something went wrong".
   */
  const track = await input.getPrimaryAudioTrack().catch(() => null);
  if (!track) {
    throw new ExtractAudioError("no_audio", "This recording has no audio track.");
  }

  const output = new Output({ format: new OggOutputFormat(), target: new BufferTarget() });

  const conversion = await Conversion.init({
    input,
    output,
    // The whole point. Without this the video track is carried across too and
    // the result is the recording again, in a different container.
    video: { discard: true },
    audio: {
      codec: "opus",
      bitrate: AUDIO_BITRATE,
      numberOfChannels: 1,
      sampleRate: SAMPLE_RATE,
    },
  });

  if (!conversion.isValid) {
    throw new ExtractAudioError("unsupported", "This recording's audio could not be converted.");
  }

  if (options.onProgress) conversion.onProgress = options.onProgress;
  options.signal?.addEventListener("abort", () => conversion.cancel(), { once: true });

  await withTimeout(conversion.execute(), EXTRACT_TIMEOUT_MS);

  const buffer = output.target.buffer;
  if (!buffer || buffer.byteLength === 0) {
    throw new ExtractAudioError("failed", "No audio came out of the conversion.");
  }

  if (buffer.byteLength > MAX_AUDIO_BYTES) {
    throw new ExtractAudioError(
      "too_large",
      "This recording's audio is too large to send for transcription.",
    );
  }

  return new Blob([buffer], { type: "audio/ogg" });
}

async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new ExtractAudioError("failed", "Preparing the audio took too long.")),
          ms,
        );
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
