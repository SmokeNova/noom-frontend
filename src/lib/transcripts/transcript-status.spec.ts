import { describe, expect, it } from "vitest";
import {
  isRetryable,
  toChapters,
  toTranscriptLines,
  transcriptErrorMessage,
} from "./transcript-status";

/**
 * The last hop of the AI model into the UI, and the reason it is worth a test:
 * every branch is a different sentence a user reads at the exact moment
 * something did not work, and a browser pass would only ever exercise the one
 * failure it happened to cause.
 */
describe("transcriptErrorMessage", () => {
  it.each([
    ["no_audio", /no audio/i],
    ["no_speech", /speech/i],
    ["too_large", /too long/i],
    ["unusable_output", /unreadable/i],
    ["timed_out", /too long/i],
    ["ai_disabled", /aren't available/i],
    ["ai_busy", /moment/i],
    ["provider_error", /went wrong/i],
  ])("explains %s", (code, pattern) => {
    expect(transcriptErrorMessage(code)).toMatch(pattern);
  });

  /**
   * A code this build has never heard of is a newer API, not a bug. Saying
   * something generic beats rendering `undefined` or an empty panel.
   */
  it.each([undefined, null, "some_future_code"])("falls back for %s", (code) => {
    expect(transcriptErrorMessage(code)).toMatch(/went wrong/i);
  });
});

describe("isRetryable", () => {
  /**
   * The distinction the button depends on. Offering "Try again" for a recording
   * with no speech in it spends a request against a daily quota to be told the
   * same thing — and teaches the user the button does not work.
   */
  it.each(["no_audio", "no_speech", "too_large"])("hides the retry for %s", (code) => {
    expect(isRetryable(code)).toBe(false);
  });

  it.each(["provider_error", "timed_out", "unusable_output", "ai_busy", undefined])(
    "offers a retry for %s",
    (code) => {
      expect(isRetryable(code)).toBe(true);
    },
  );
});

describe("toTranscriptLines", () => {
  /**
   * The API's segments know when they end; the panel only seeks to where they
   * start. Adapting here is the same seam `toVideo` is for the library.
   */
  it("keeps the start time and drops the end", () => {
    expect(
      toTranscriptLines([
        { start: 0, end: 2.5, text: "Hello" },
        { start: 2.5, end: 6, text: "there" },
      ]),
    ).toEqual([
      { t: 0, text: "Hello" },
      { t: 2.5, text: "there" },
    ]);
  });

  it("survives an empty transcript", () => {
    expect(toTranscriptLines([])).toEqual([]);
  });
});

describe("toChapters", () => {
  it("renames start to t", () => {
    expect(toChapters([{ start: 12, title: "Setup" }])).toEqual([{ t: 12, title: "Setup" }]);
  });
});
