import { describe, expect, it } from "vitest";
import type { ApiComment } from "@/lib/api/client";
import { applyReaction, flattenComments } from "./comment-tree";

function comment(over: Partial<ApiComment> = {}): ApiComment {
  return {
    id: "c1",
    parentId: null,
    body: "Nice one",
    timestampMs: 12_000,
    author: { id: "u1", name: "Dev Rao", initials: "DR" },
    createdAt: "2026-08-04T00:00:00.000Z",
    editedAt: null,
    reactions: [],
    canEdit: false,
    canDelete: false,
    replies: [],
    ...over,
  };
}

describe("flattenComments", () => {
  it("includes replies, so a reply's timestamp gets a scrubber marker too", () => {
    const tree = [comment({ id: "root", replies: [comment({ id: "reply", parentId: "root" })] })];
    expect(flattenComments(tree).map((c) => c.id)).toEqual(["root", "reply"]);
  });

  it("is empty for an empty thread", () => {
    expect(flattenComments([])).toEqual([]);
  });
});

describe("applyReaction", () => {
  it("adds a reaction nobody had yet, marked as mine", () => {
    const result = applyReaction(comment(), "c1", "👍", true);
    expect(result.reactions).toEqual([{ emoji: "👍", count: 1, mine: true }]);
  });

  it("increments one somebody else already left", () => {
    const start = comment({ reactions: [{ emoji: "👍", count: 3, mine: false }] });
    expect(applyReaction(start, "c1", "👍", true).reactions).toEqual([
      { emoji: "👍", count: 4, mine: true },
    ]);
  });

  it("decrements when taking mine back", () => {
    const start = comment({ reactions: [{ emoji: "👍", count: 3, mine: true }] });
    expect(applyReaction(start, "c1", "👍", false).reactions).toEqual([
      { emoji: "👍", count: 2, mine: false },
    ]);
  });

  it("removes the pill entirely at zero, rather than showing a 0", () => {
    const start = comment({ reactions: [{ emoji: "👍", count: 1, mine: true }] });
    expect(applyReaction(start, "c1", "👍", false).reactions).toEqual([]);
  });

  it("leaves other emoji alone", () => {
    const start = comment({
      reactions: [
        { emoji: "👍", count: 1, mine: false },
        { emoji: "🎉", count: 2, mine: true },
      ],
    });
    const result = applyReaction(start, "c1", "👍", true);
    expect(result.reactions).toContainEqual({ emoji: "🎉", count: 2, mine: true });
  });

  it("reaches a reply, not just the root", () => {
    // The bug this exists for: an implementation that only checked the top level
    // silently did nothing for half the comments on the page.
    const tree = comment({ id: "root", replies: [comment({ id: "reply", parentId: "root" })] });
    const result = applyReaction(tree, "reply", "❤️", true);

    expect(result.replies[0].reactions).toEqual([{ emoji: "❤️", count: 1, mine: true }]);
    expect(result.reactions).toEqual([]);
  });

  it("does not mutate the comment it was given", () => {
    // The cache holds this object; mutating it would make TanStack Query's
    // rollback restore the already-changed value.
    const start = comment({ reactions: [{ emoji: "👍", count: 1, mine: false }] });
    applyReaction(start, "c1", "👍", true);
    expect(start.reactions).toEqual([{ emoji: "👍", count: 1, mine: false }]);
  });

  it("leaves a comment that is not the target untouched", () => {
    const other = comment({ id: "other" });
    expect(applyReaction(other, "c1", "👍", true).reactions).toEqual([]);
  });
});
