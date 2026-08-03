import type { Chapter, Comment, Folder, TranscriptLine, Video } from "./types";

/**
 * The person attached to a mock video or comment: the owner shown on the public
 * watch page, and the author of an optimistically posted comment.
 *
 * Deliberately **not** the signed-in user — that comes from the session now
 * (`toAppUser` in `lib/auth/app-user.ts`). This is placeholder data for two
 * features that are not real yet, and both call sites go real when videos
 * (Phase 2) and comments (Phase 5) do.
 */
export const MOCK_AUTHOR = { name: "Maya Kern", initials: "MK" };

export const FOLDERS: Folder[] = [
  { id: "product", name: "Product" },
  { id: "bugs", name: "Bugs" },
  { id: "updates", name: "Updates" },
];

export const VIDEOS: Video[] = [
  {
    id: "1",
    slug: "onboarding-flow-walkthrough-v3",
    title: "Onboarding flow walkthrough — v3",
    code: "ONBOARDING V3",
    durationLabel: "4:12",
    durationSeconds: 252,
    views: 38,
    createdAtLabel: "2h ago",
    privacy: "link",
    folderId: "product",
    summary:
      "Rebuilt onboarding down to three screens: email, first recording, share link. The workspace step now happens after the first video so people hit value before setup.",
  },
  {
    id: "2",
    slug: "bug-checkout-retries-twice",
    title: "Bug: checkout retries twice on slow network",
    code: "BUG CHECKOUT",
    durationLabel: "1:47",
    durationSeconds: 107,
    views: 6,
    createdAtLabel: "Yesterday",
    privacy: "emails",
    folderId: "bugs",
    summary:
      "Reproduced the double-charge report — the retry fires before the first request's response lands on a throttled connection. Needs an idempotency key on the client.",
  },
  {
    id: "3",
    slug: "weekly-update-pricing-page-shipped",
    title: "Weekly update — pricing page shipped",
    code: "WEEKLY 24",
    durationLabel: "6:03",
    durationSeconds: 363,
    views: 122,
    createdAtLabel: "3d ago",
    privacy: "link",
    folderId: "updates",
    summary:
      "Walkthrough of the new pricing page, what changed since the last review, and the open questions for next week's sync.",
  },
  {
    id: "4",
    slug: "analytics-dashboard-setup",
    title: "How I set up the analytics dashboard",
    code: "ANALYTICS SETUP",
    durationLabel: "8:31",
    durationSeconds: 511,
    views: 0,
    createdAtLabel: "4d ago",
    privacy: "private",
    folderId: "product",
    summary:
      "Step by step on wiring up the new analytics dashboard, from data source to the final chart layout.",
  },
  {
    id: "5",
    slug: "design-review-dark-mode-tokens",
    title: "Design review: dark mode tokens",
    code: "DARK MODE",
    durationLabel: "3:24",
    durationSeconds: 204,
    views: 47,
    createdAtLabel: "1w ago",
    privacy: "link",
    folderId: "product",
    summary:
      "Reviewing the proposed dark mode token set — background, card and border layers, and where the primary color needs its own soft variant.",
  },
  {
    id: "6",
    slug: "reply-to-ana-refund-edge-case",
    title: "Reply to Ana — refund edge case",
    code: "REPLY ANA",
    durationLabel: "0:58",
    durationSeconds: 58,
    views: 3,
    createdAtLabel: "1w ago",
    privacy: "emails",
    folderId: "bugs",
    summary:
      "Quick answer on the partial-refund edge case Ana flagged — walks through the two paths and which one we should ship.",
  },
  {
    id: "7",
    slug: "landing-page-copy-pass",
    title: "Landing page copy pass, out loud",
    code: "COPY PASS",
    durationLabel: "5:16",
    durationSeconds: 316,
    views: 61,
    createdAtLabel: "2w ago",
    privacy: "link",
    folderId: "updates",
    summary:
      "Reading the new landing page copy out loud to catch anything that doesn't sound natural before it ships.",
  },
  {
    id: "8",
    slug: "figma-cleanup-recording",
    title: "Recording my whole Figma cleanup",
    code: "FIGMA CLEANUP",
    durationLabel: "11:02",
    durationSeconds: 662,
    views: 12,
    createdAtLabel: "3w ago",
    privacy: "private",
    folderId: "product",
    summary:
      "An unedited pass through cleaning up the component library — renaming layers, merging duplicate variants, and archiving the old ones.",
  },
];

export const TRANSCRIPT: TranscriptLine[] = [
  { t: 0, text: "Quick walkthrough of the new onboarding — three screens instead of five." },
  { t: 14, text: "First thing you see is the single email field. No password, no plan picker." },
  { t: 41, text: "I moved the workspace step behind the first recording, so people get value first." },
  { t: 78, text: "Here is where it got interesting. The old flow lost about a third of people right here." },
  { t: 112, text: "Notice the progress dots are gone. They were making a short flow feel long." },
  { t: 148, text: "Permissions ask happens in context, right before the first capture." },
  { t: 186, text: "And the last screen is just the share link. That is the whole product in one shot." },
  { t: 224, text: "Let me know if the copy on step two feels off — I rewrote it twice." },
];

export const CHAPTERS: Chapter[] = [
  { t: 0, title: "What changed" },
  { t: 41, title: "Workspace step moved" },
  { t: 112, title: "Killing progress dots" },
  { t: 186, title: "The share link" },
];

export const COMMENTS: Comment[] = [
  {
    id: "c1",
    initials: "DR",
    name: "Dev Rao",
    atSeconds: 72,
    body: "Dropping the plan picker is the right call. Can we A/B the headline?",
  },
  {
    id: "c2",
    initials: "AS",
    name: "Ana Silva",
    atSeconds: 160,
    body: "Copy on step two reads great now. Ship it.",
  },
];

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function getVideoById(id: string): Video | undefined {
  return VIDEOS.find((v) => v.id === id);
}

export function getVideoBySlug(slug: string): Video | undefined {
  return VIDEOS.find((v) => v.slug === slug);
}

export function getFolderById(id: string): Folder | undefined {
  return FOLDERS.find((f) => f.id === id);
}

export function videoCountForFolder(folderId: string): number {
  return VIDEOS.filter((v) => v.folderId === folderId).length;
}
