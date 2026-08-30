import { beforeEach, describe, expect, it, vi } from "vitest";

const captureException = vi.hoisted(() => vi.fn(() => "event-id"));
vi.mock("@sentry/nextjs", () => ({ captureException }));

import { reportError } from "./report-error";

describe("reportError", () => {
  beforeEach(() => captureException.mockClear());

  it("reports an unexpected failure with stable context", () => {
    const error = Object.assign(new Error("Database unavailable"), {
      status: 503,
      code: "internal_error",
    });

    expect(
      reportError(error, {
        feature: "library",
        operation: "load",
        status: 503,
        code: "internal_error",
        route: "/videos/1b9d770e-4d11-4d2b-91bb-bb56f2019988",
      }),
    ).toBe("event-id");

    expect(captureException).toHaveBeenCalledWith(
      error,
      expect.objectContaining({
        tags: { feature: "library", operation: "load", code: "internal_error" },
        contexts: {
          failure: expect.objectContaining({
            route: "/videos/[id]",
            status: 503,
          }),
        },
      }),
    );
  });

  it("does not report expected refusals, cancellation, or one object twice", () => {
    reportError(
      Object.assign(new Error("Not found"), { status: 404, code: "not_found" }),
      {
        feature: "watch",
        operation: "load",
      },
    );
    reportError(new DOMException("Cancelled", "AbortError"), {
      feature: "upload",
      operation: "send",
    });

    const repeated = new Error("boom");
    reportError(repeated, { feature: "app", operation: "render" });
    reportError(repeated, { feature: "app", operation: "boundary" });

    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException).toHaveBeenCalledWith(repeated, expect.any(Object));
  });
});
