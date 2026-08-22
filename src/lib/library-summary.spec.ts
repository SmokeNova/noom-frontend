import { describe, expect, it } from "vitest";
import { countByPrivacy } from "./library-filters";
import { recordingBlockedReason, toLibrarySummary } from "./library-summary";
import type { Me } from "./auth/dal";
import type { Video } from "./types";

const me = (over: Partial<Me["usage"]> = {}, uploadsEnabled = true): Me =>
  ({
    usage: {
      videoCount: 3,
      maxVideos: 10,
      maxVideoDurationSec: 300,
      storageBytes: 1024,
      transcriptCount: 2,
      maxTranscripts: 10,
      ...over,
    },
    uploadsEnabled,
  }) as Me;

const video = (privacy: Video["privacy"]): Video => ({ id: crypto.randomUUID(), privacy }) as Video;

describe("countByPrivacy", () => {
  it("counts the two supported visibility states and total", () => {
    expect(countByPrivacy([video("link"), video("link"), video("private")])).toEqual({
      all: 3,
      link: 2,
      private: 1,
    });
  });
});

describe("recordingBlockedReason", () => {
  it("allows recording with slots left and uploads on", () => {
    expect(recordingBlockedReason(toLibrarySummary(me()))).toBeNull();
  });

  it("reports the kill switch before quota", () => {
    expect(recordingBlockedReason(toLibrarySummary(me({ videoCount: 10 }, false)))).toMatch(/paused/i);
  });

  it("reports a spent quota", () => {
    expect(recordingBlockedReason(toLibrarySummary(me({ videoCount: 10 })))).toMatch(/all 10/i);
  });
});
