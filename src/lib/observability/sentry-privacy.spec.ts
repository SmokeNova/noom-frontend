import { describe, expect, it } from "vitest";
import {
  sanitizeOperationPath,
  scrubSentryEvent,
  scrubText,
} from "./sentry-privacy";

describe("Sentry privacy", () => {
  it("removes account and recording data while retaining useful diagnostics", () => {
    const event = scrubSentryEvent({
      message:
        "Request to /videos/1b9d770e-4d11-4d2b-91bb-bb56f2019988 failed for me@example.com",
      request: {
        url: "https://noom.test/watch/my-private-slug?token=secret",
        headers: { cookie: "session=secret" },
        cookies: { session: "secret" },
        data: { title: "Private roadmap", transcript: "spoken words" },
      },
      user: { id: "user-123", email: "me@example.com" },
      extra: {
        operation: "download",
        description: "private description",
        signedUrl: "https://bucket.test/file?token=secret",
      },
    });

    expect(event.request).toEqual({ url: "https://noom.test/watch/[slug]" });
    expect(event.user).toEqual({ id: "user-123" });
    expect(event.extra).toEqual({ operation: "download" });
    expect(event.message).toContain("/videos/[id]");
    expect(JSON.stringify(event)).not.toMatch(
      /example\.com|secret|roadmap|spoken words/i,
    );
  });

  it("turns dynamic API paths into low-cardinality operation paths", () => {
    expect(
      sanitizeOperationPath(
        "/api/videos/1b9d770e-4d11-4d2b-91bb-bb56f2019988/transcript",
      ),
    ).toBe("/videos/[id]/transcript");
    expect(sanitizeOperationPath("/watch/a-private-slug?download=1")).toBe(
      "/watch/[slug]",
    );
  });

  it("redacts credentials and addresses from exception text", () => {
    expect(scrubText("Bearer abc.def for person@example.com")).toBe(
      "Bearer [redacted] for [email]",
    );
  });
});
