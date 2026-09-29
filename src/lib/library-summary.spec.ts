import { describe, expect, it } from "vitest";
import { recordingBlockedReason, toLibrarySummary } from "./library-summary";
import type { Me } from "./auth/dal";

const me = (over: Partial<Me["usage"]> = {}, uploadsEnabled = true): Me =>
  ({
    usage: {
      videoCount: 3,
      maxVideos: 10,
      maxVideoDurationSec: 300,
      transcriptCount: 2,
      maxTranscripts: 10,
      ...over,
    },
    uploadsEnabled,
  }) as Me;

describe("recordingBlockedReason", () => {
  it("allows recording with slots left and uploads on", () => {
    expect(recordingBlockedReason(toLibrarySummary(me()))).toBeNull();
  });

  it("blocks another recording while one is in progress", () => {
    expect(recordingBlockedReason(toLibrarySummary(me()), true)).toBe(
      "A recording is already in progress.",
    );
  });

  it("prioritizes an active recording over other recording limits", () => {
    expect(
      recordingBlockedReason(toLibrarySummary(me({ videoCount: 10 }, false)), true),
    ).toBe("A recording is already in progress.");
  });

  it("reports the kill switch before quota", () => {
    expect(recordingBlockedReason(toLibrarySummary(me({ videoCount: 10 }, false)))).toMatch(/paused/i);
  });

  it("reports a spent quota", () => {
    expect(recordingBlockedReason(toLibrarySummary(me({ videoCount: 10 })))).toMatch(/all 10/i);
  });
});
