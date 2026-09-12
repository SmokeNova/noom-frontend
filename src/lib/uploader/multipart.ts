"use client";

import {
  ApiError,
  uploadApi,
  videosApi,
  type ApiVideo,
  type CompletedPart,
  type CreateVideoInput,
  type PartUrl,
} from "@/lib/api/client";
import { reportError } from "@/lib/observability/report-error";

/**
 * Uploading a finalized recording (IMPLEMENTATION_PLAN §4.3 steps 7–11, §8.2).
 *
 * The bytes go **straight from this tab to the storage bucket**. The API is only
 * ever asked "may I, and where" — it mints a presigned PUT per part and never
 * sees a video byte, which is what lets a 95 MB upload coexist with a 512 MB
 * free instance.
 *
 * Three things here are not negotiable, each for a concrete reason:
 *
 *  1. **Slice at exactly the server's boundaries.** Every part is `partSize`
 *     except the last, because the bucket requires equal parts. More than that:
 *     each URL is signed with its exact `Content-Length`, so a slice that is a
 *     byte off is refused with `403 SignatureDoesNotMatch` — a failure that
 *     looks exactly like a credentials problem and is not one.
 *  2. **XHR, not `fetch`.** `fetch` cannot report upload progress. For a
 *     five-minute recording on a domestic connection that is the difference
 *     between a progress bar and a spinner that lies for a minute.
 *  3. **Read `ETag` off every response.** `CompleteMultipartUpload` needs them,
 *     and cross-origin JavaScript can only read the header because the bucket's
 *     CORS policy exposes it. If `getResponseHeader('ETag')` ever returns null,
 *     the bucket's CORS is wrong — nothing in this file can fix it.
 */

/** Three at a time: enough to saturate a domestic uplink, few enough to stay polite. */
const CONCURRENCY = 3;

/** Per part. A part is 8 MiB; giving up on the first blip would be absurd. */
const MAX_ATTEMPTS = 3;

const RETRY_BASE_MS = 800;

export type UploadPhase =
  "creating" | "preparing" | "uploading" | "finishing" | "done";

export interface UploadProgress {
  phase: UploadPhase;
  /** 0–1 across the byte total, not the part count — parts are not equal. */
  progress: number;
  uploadedBytes: number;
  totalBytes: number;
}

export interface UploadRecordingInput extends Omit<
  CreateVideoInput,
  "sizeBytes"
> {
  /** The finalized recording. A disk-backed `File` from OPFS slices lazily. */
  data: Blob;
  /** JPEG poster frame, uploaded alongside. Optional — a video without one is fine. */
  poster?: Blob | null;
  onProgress?: (progress: UploadProgress) => void;
  signal?: AbortSignal;
}

export class UploadCancelledError extends Error {
  constructor() {
    super("Upload cancelled");
    this.name = "UploadCancelledError";
  }
}

/**
 * Runs the whole sequence and resolves with the `ready` video.
 *
 * On failure it tries to abort the upload server-side before rethrowing, so the
 * reservation is released now rather than in an hour and the user's quota slot
 * comes straight back. Best-effort: if that call also fails, the sweeper is the
 * backstop (§15.3).
 */
export async function uploadRecording(
  input: UploadRecordingInput,
): Promise<ApiVideo> {
  const { data, poster, onProgress, signal, ...metadata } = input;
  const totalBytes = data.size;

  const report = (phase: UploadPhase, uploadedBytes: number) =>
    onProgress?.({
      phase,
      progress: totalBytes === 0 ? 1 : Math.min(uploadedBytes / totalBytes, 1),
      uploadedBytes,
      totalBytes,
    });

  report("creating", 0);
  throwIfAborted(signal);

  /**
   * Not inside the try/abort below on purpose: if this throws there is no video
   * to abort, and the errors it raises — `507 storage_full`, `503
   * storage_paused`, `quota_videos_exceeded` — are the ones the UI most needs to
   * surface verbatim.
   */
  const video = await videosApi.create({ ...metadata, sizeBytes: totalBytes });

  try {
    report("preparing", 0);
    throwIfAborted(signal);
    const init = await uploadApi.init(video.id);

    const parts = await uploadAllParts({
      videoId: video.id,
      data,
      init,
      signal,
      onBytes: (uploadedBytes) => report("uploading", uploadedBytes),
    });

    report("finishing", totalBytes);
    throwIfAborted(signal);

    const hasThumbnail = poster
      ? await uploadPoster(video.id, poster, signal)
      : false;
    const ready = await uploadApi.complete(video.id, parts, hasThumbnail);

    report("done", totalBytes);
    return ready;
  } catch (error) {
    await uploadApi.abort(video.id).catch(() => undefined);
    throw error;
  }
}

interface UploadAllPartsArgs {
  videoId: string;
  data: Blob;
  init: { partSize: number; partCount: number };
  signal?: AbortSignal;
  onBytes: (uploadedBytes: number) => void;
}

async function uploadAllParts({
  videoId,
  data,
  init,
  signal,
  onBytes,
}: UploadAllPartsArgs): Promise<CompletedPart[]> {
  const partNumbers = Array.from({ length: init.partCount }, (_, i) => i + 1);
  const urls = await uploadApi.partUrls(videoId, partNumbers);
  const byPart = new Map(urls.map((url) => [url.partNumber, url]));

  const completed: CompletedPart[] = [];

  /**
   * Progress is tracked per part and summed, rather than accumulated into a
   * running total. A retried part re-uploads bytes that were already counted, so
   * a running total would sail past 100% on a flaky connection — and a progress
   * bar that overshoots is worse than one that stalls, because it destroys trust
   * in every reading before it.
   */
  const sentByPart = new Map<number, number>();
  const publish = () => {
    let sum = 0;
    for (const bytes of sentByPart.values()) sum += bytes;
    onBytes(sum);
  };

  let next = 0;
  const worker = async () => {
    while (next < partNumbers.length) {
      const partNumber = partNumbers[next++];
      const url = byPart.get(partNumber);
      if (!url)
        throw new Error(`The server minted no URL for part ${partNumber}`);

      const slice = sliceFor(data, partNumber, init.partSize);
      assertSliceMatches(slice, url);

      const etag = await putPartWithRetry(
        url,
        slice,
        videoId,
        partNumber,
        signal,
        (sent) => {
          sentByPart.set(partNumber, sent);
          publish();
        },
      );

      sentByPart.set(partNumber, slice.size);
      publish();
      completed.push({ partNumber, etag });
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, partNumbers.length) }, () =>
      worker(),
    ),
  );

  // The server sorts before completing, but sending them in order costs nothing
  // and makes the request body readable when something needs debugging.
  return completed.sort((a, b) => a.partNumber - b.partNumber);
}

/** Parts are 1-indexed; `Blob.slice` reads lazily from a disk-backed `File`. */
function sliceFor(data: Blob, partNumber: number, partSize: number): Blob {
  const start = (partNumber - 1) * partSize;
  return data.slice(start, Math.min(start + partSize, data.size));
}

/**
 * Fails loudly and locally rather than letting the bucket answer 403.
 *
 * The two sizes can only disagree if the client's slicing and the server's
 * `partSizeFor` have drifted apart, and a `SignatureDoesNotMatch` gives no hint
 * that *that* is what happened — it reads as a credentials or clock problem and
 * sends whoever is debugging it a long way in the wrong direction.
 */
function assertSliceMatches(slice: Blob, url: PartUrl): void {
  if (slice.size !== url.contentLength) {
    throw new Error(
      `Part ${url.partNumber} is ${slice.size} bytes but its URL was signed for ` +
        `${url.contentLength}. The client and server disagree about part boundaries.`,
    );
  }
}

async function putPartWithRetry(
  url: PartUrl,
  slice: Blob,
  videoId: string,
  partNumber: number,
  signal: AbortSignal | undefined,
  onBytes: (sent: number) => void,
): Promise<string> {
  let currentUrl = url.url;
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    throwIfAborted(signal);
    try {
      return await putPart(currentUrl, slice, signal, onBytes);
    } catch (error) {
      if (error instanceof UploadCancelledError) throw error;
      lastError = error;
      onBytes(0);

      if (attempt === MAX_ATTEMPTS) break;
      await delay(RETRY_BASE_MS * 2 ** (attempt - 1), signal);

      /**
       * Re-mint on the last retry only. A part URL is valid for 15 minutes, so
       * most failures are network blips against a URL that is still perfectly
       * good — and the server allows only three mints per part, so spending one
       * on every retry would exhaust the budget before the retries did.
       */
      if (attempt === MAX_ATTEMPTS - 1) {
        const [fresh] = await uploadApi.partUrls(videoId, [partNumber]);
        if (fresh) currentUrl = fresh.url;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Part ${partNumber} failed after ${MAX_ATTEMPTS} attempts`);
}

function putPart(
  url: string,
  slice: Blob,
  signal: AbortSignal | undefined,
  onBytes: (sent: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);

    /**
     * Deliberately no `Content-Type` and no `Content-Length`. The signature
     * covers `content-length`, which the browser sets itself from the Blob and
     * forbids scripts from touching; adding an unsigned header of our own is how
     * a working presigned URL starts failing.
     */
    xhr.upload.onprogress = (event) => onBytes(event.loaded);

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(`Part upload failed with status ${xhr.status}`));
        return;
      }

      const etag = xhr.getResponseHeader("ETag");
      if (!etag) {
        // Not a transient failure and retrying will not help: the bucket's CORS
        // policy is missing `ExposeHeaders: ETag` (§8.2).
        reject(
          new Error(
            "The storage bucket did not expose an ETag header. Run `npm run storage:setup` in the API repo.",
          ),
        );
        return;
      }
      resolve(etag);
    };

    xhr.onerror = () =>
      reject(new Error("Network error while uploading a part"));
    xhr.ontimeout = () => reject(new Error("Timed out while uploading a part"));

    const onAbort = () => xhr.abort();
    signal?.addEventListener("abort", onAbort, { once: true });
    xhr.onabort = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new UploadCancelledError());
    };
    xhr.onloadend = () => signal?.removeEventListener("abort", onAbort);

    xhr.send(slice);
  });
}

/**
 * A missing poster is not a failed upload — it costs a placeholder thumbnail.
 * Returning false lets `complete` record the video without one, and the server
 * `HeadObject`s the key before writing `thumbnailKey` regardless.
 */
async function uploadPoster(
  videoId: string,
  poster: Blob,
  signal: AbortSignal | undefined,
): Promise<boolean> {
  try {
    const { url } = await uploadApi.thumbnailUrl(videoId);
    const response = await fetch(url, {
      method: "PUT",
      body: poster,
      headers: { "content-type": "image/jpeg" },
      signal,
    });
    if (!response.ok) {
      reportError(
        new Error(`Poster upload failed with status ${response.status}`),
        {
          feature: "upload",
          operation: "upload_poster",
          level: "warning",
          resourceId: videoId,
          status: response.status,
        },
      );
    }
    return response.ok;
  } catch (error) {
    reportError(error, {
      feature: "upload",
      operation: "upload_poster",
      level: "warning",
      resourceId: videoId,
    });
    return false;
  }
}

function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted) throw new UploadCancelledError();
}

function delay(ms: number, signal: AbortSignal | undefined): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new UploadCancelledError());
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** Turns an API error into something worth showing a user mid-upload. */
export function uploadErrorMessage(error: unknown): string {
  if (error instanceof UploadCancelledError) return "Upload cancelled.";

  if (error instanceof ApiError) {
    switch (error.code) {
      case "storage_full":
        return "Storage is full — new recordings are paused. Your recording is still here; try again later or download it.";
      case "storage_paused":
        return "Uploads are paused right now. Your recording is still here; try again later or download it.";
      case "quota_videos_exceeded":
        return "You have reached your recording limit. Delete one from your library to make room.";
      // Older API deployments used this code for a per-user byte quota. Keep
      // the compatibility path neutral so that obsolete storage-limit copy
      // cannot leak into the product during a staggered deployment.
      case "quota_storage_exceeded":
      case "video_too_large":
        return "That recording is too large to upload. Try a shorter take or a lower quality.";
      case "unsupported_container":
        return "This browser produced a recording format we can't store. Chrome or Edge work best.";
      case "unauthorized":
        return "Your session expired. Sign in again — your recording is still here.";
      default:
        return error.message;
    }
  }

  return error instanceof Error
    ? error.message
    : "The upload failed. Please try again.";
}
