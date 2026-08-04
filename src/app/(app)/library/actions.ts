"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api/server";

/**
 * Deleting a video, as a Server Action rather than a `fetch` from the browser.
 *
 * The difference is not stylistic. Deleting changes two things the **layout**
 * renders — the sidebar's counts and the quota meter — and a client-side fetch
 * has no way to tell Next.js that. `router.refresh()` from the dialog refreshes
 * the route being left, and the navigation to `/library` that follows can then
 * be served from the client Router Cache, so the video disappears from the list
 * while the meter goes on claiming "1 of 10 videos used". Observed, not
 * theorised.
 *
 * `revalidatePath('/library', 'layout')` invalidates the layout segment and
 * everything under it, on the server, before the caller navigates — so whatever
 * renders next is built from data that already knows the video is gone.
 */
export async function deleteVideoAction(
  videoId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const response = await apiFetch(`/videos/${videoId}`, { method: "DELETE" });

  if (!response.ok && response.status !== 404) {
    // 404 is treated as success: the video is not there, which is what was asked
    // for. Anything else is a real failure the dialog should surface.
    return { ok: false, message: "Couldn't delete that video. Please try again." };
  }

  revalidatePath("/library", "layout");
  return { ok: true };
}

/**
 * Called once an upload finishes, for the same reason `deleteVideoAction`
 * revalidates: the new video changes the sidebar's counts and quota meter, and
 * `/record/processing` sits outside the `(app)` layout, so nothing about
 * navigating back into it would otherwise invalidate the cached copy from
 * before the recording.
 */
export async function revalidateLibraryAction(): Promise<void> {
  revalidatePath("/library", "layout");
}
