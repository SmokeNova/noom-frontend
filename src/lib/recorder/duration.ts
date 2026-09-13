import { RECORDING } from "./capture";

const MAX_AUTOMATIC_STOP_OVERRUN_MS = 1_000;

/**
 * `MediaRecorder.stop()` is asynchronous. A timer that fires at the five-minute
 * boundary can therefore leave a final frame a few milliseconds past it. The
 * recording page rounds that to 5:00, but the API correctly validates raw
 * milliseconds. Normalize only that scheduler/container tail; recordings that
 * are meaningfully over the cap remain invalid.
 */
export function durationForUpload(durationMs: number): number {
  const maxDurationMs = RECORDING.maxDurationSec * 1000;
  if (
    durationMs > maxDurationMs &&
    durationMs <= maxDurationMs + MAX_AUTOMATIC_STOP_OVERRUN_MS
  ) {
    return maxDurationMs;
  }
  return durationMs;
}
