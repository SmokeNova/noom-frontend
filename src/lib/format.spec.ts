import { afterEach, describe, expect, it, vi } from "vitest";
import { formatClock, formatClockMs, formatRelativeTime } from "./format";

afterEach(() => vi.useRealTimers());

describe("formatClock", () => {
  it("pads the seconds", () => {
    expect(formatClock(5)).toBe("0:05");
    expect(formatClock(65)).toBe("1:05");
  });

  it("rolls into minutes", () => {
    expect(formatClock(600)).toBe("10:00");
  });

  it("floors a fractional second rather than rounding up past the end", () => {
    // The player feeds it `currentTime`, which is a float, and a video that
    // ended at 9.99s must not read 0:10 against a 0:10 duration for one frame.
    expect(formatClock(9.99)).toBe("0:09");
  });

  it("survives the two values a media element really produces", () => {
    // An unmeasurable stream reports `Infinity`, and a detached element `NaN`.
    // Both used to render "NaN:NaN" in the scrubber.
    expect(formatClock(Number.NaN)).toBe("0:00");
    expect(formatClock(Number.POSITIVE_INFINITY)).toBe("0:00");
    expect(formatClock(-5)).toBe("0:00");
  });
});

describe("formatClockMs", () => {
  it("converts from the milliseconds the API speaks in", () => {
    expect(formatClockMs(93_000)).toBe("1:33");
  });
});

describe("formatRelativeTime", () => {
  const at = (iso: string) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-04T12:00:00.000Z"));
    return formatRelativeTime(iso);
  };

  it("says 'just now' for the comment somebody just posted", () => {
    expect(at("2026-08-04T11:59:50.000Z")).toBe("just now");
  });

  it("counts minutes, then hours", () => {
    expect(at("2026-08-04T11:40:00.000Z")).toBe("20 minutes ago");
    expect(at("2026-08-04T09:00:00.000Z")).toBe("3 hours ago");
  });

  it("says yesterday", () => {
    expect(at("2026-08-03T11:00:00.000Z")).toBe("yesterday");
  });

  it("switches to a date past a week — '94 days ago' is arithmetic, not information", () => {
    expect(at("2026-01-04T12:00:00.000Z")).toMatch(/Jan/);
  });
});
