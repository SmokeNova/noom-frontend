import { describe, expect, it } from "vitest";
import { watchResultForStatus } from "./watch-result";

/**
 * The last hop of §9.4 into the UI. Each branch is a different screen a stranger
 * sees, and getting one wrong either hides a video from someone who should see
 * it or offers a password box to someone a password will not help.
 */
describe("watchResultForStatus", () => {
  it("sends a 401 to the sign-in screen", () => {
    expect(watchResultForStatus(401, "auth_required")).toEqual({ state: "auth_required" });
  });

  it("sends a 410 to the expired screen", () => {
    expect(watchResultForStatus(410, "link_expired")).toEqual({ state: "expired" });
  });

  it("sends a password 403 to the password screen", () => {
    expect(watchResultForStatus(403, "password_required")).toEqual({
      state: "password_required",
    });
  });

  it("does not offer a password box for a 403 that means something else", () => {
    // The route sends exactly one kind of 403 today. Branching on the status
    // alone would render a password form for whatever the next one turns out to
    // be — a box that cannot possibly help, in place of an honest 404.
    expect(watchResultForStatus(403, "comments_disabled")).toEqual({ state: "not_found" });
    expect(watchResultForStatus(403, undefined)).toEqual({ state: "not_found" });
  });

  it("collapses a 404 to not_found", () => {
    expect(watchResultForStatus(404, "video_not_found")).toEqual({ state: "not_found" });
  });

  it("collapses anything unrecognised to not_found — showing less, never more", () => {
    for (const status of [400, 429, 500, 502, 504]) {
      expect(watchResultForStatus(status, undefined)).toEqual({ state: "not_found" });
    }
  });
});
