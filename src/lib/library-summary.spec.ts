import { describe, expect, it } from "vitest";
import { countFolders, recordingBlockedReason, toLibrarySummary } from "./library-summary";
import { countByPrivacy } from "./library-filters";
import type { Me } from "./auth/dal";
import type { Folder, Video } from "./types";

const me = (over: Partial<Me["usage"]> = {}, uploadsEnabled = true): Me =>
  ({
    usage: {
      videoCount: 3,
      maxVideos: 10,
      maxVideoDurationSec: 300,
      storageBytes: 1024,
      ...over,
    },
    uploadsEnabled,
  }) as Me;

const video = (over: Partial<Video> = {}): Video =>
  ({
    id: "v1",
    privacy: "link",
    folderId: "",
    ...over,
  }) as Video;

const folder = (id: string, children: Folder[] = []): Folder => ({
  id,
  name: id,
  parentId: null,
  depth: 1,
  videoCount: 0,
  children,
});

describe("countByPrivacy", () => {
  it("counts each visibility and the total", () => {
    expect(
      countByPrivacy([
        video({ privacy: "link" }),
        video({ privacy: "link" }),
        video({ privacy: "private" }),
        video({ privacy: "emails" }),
      ]),
    ).toEqual({ all: 4, link: 2, emails: 1, private: 1 });
  });
});

describe("countFolders", () => {
  /**
   * The quota is on the *tree*, not on the top level, so a count that stopped at
   * the roots would let someone past twenty by nesting.
   */
  it("counts the whole tree, not just the roots", () => {
    expect(countFolders([folder("a", [folder("b", [folder("c")])]), folder("d")])).toBe(4);
  });

  it("is zero for no folders", () => {
    expect(countFolders([])).toBe(0);
  });
});

describe("toLibrarySummary", () => {
  it("counts videos filed nowhere as unfiled", () => {
    const summary = toLibrarySummary(me(), [
      video({ folderId: "" }),
      video({ folderId: "work" }),
      video({ folderId: "" }),
    ]);

    expect(summary.unfiledCount).toBe(2);
  });

  it("carries the folder tree and its ceiling through", () => {
    const summary = toLibrarySummary(me(), [], { folders: [folder("a")], maxFolders: 20 });

    expect(summary.folders).toHaveLength(1);
    expect(summary.maxFolders).toBe(20);
  });

  /** A folder read that failed is an empty tree, not a crash — see `getMyFolders`. */
  it("defaults to no folders when none were supplied", () => {
    const summary = toLibrarySummary(me(), []);

    expect(summary.folders).toEqual([]);
    expect(summary.maxFolders).toBe(0);
  });
});

describe("recordingBlockedReason", () => {
  it("allows recording with slots left and uploads on", () => {
    expect(recordingBlockedReason(toLibrarySummary(me(), []))).toBeNull();
  });

  /**
   * The kill switch outranks the quota: when storage is paused nobody may
   * record, and telling a user to delete a video would be advice that does not
   * help.
   */
  it("reports the kill switch before the quota", () => {
    const summary = toLibrarySummary(me({ videoCount: 10 }, false), []);

    expect(recordingBlockedReason(summary)).toMatch(/paused/i);
  });

  it("reports a spent quota", () => {
    const summary = toLibrarySummary(me({ videoCount: 10 }), []);

    expect(recordingBlockedReason(summary)).toMatch(/all 10/i);
  });
});
