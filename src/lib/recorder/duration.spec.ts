import { describe, expect, it } from "vitest";
import { RECORDING } from "./capture";
import { durationForUpload } from "./duration";

describe("durationForUpload", () => {
  const limit = RECORDING.maxDurationSec * 1000;

  it("normalizes MediaRecorder's small automatic-stop overrun", () => {
    expect(durationForUpload(limit + 200)).toBe(limit);
    expect(durationForUpload(limit + 1_000)).toBe(limit);
  });

  it("does not conceal a meaningfully over-limit recording", () => {
    expect(durationForUpload(limit - 1)).toBe(limit - 1);
    expect(durationForUpload(limit + 1_001)).toBe(limit + 1_001);
  });
});
