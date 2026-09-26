"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api/server";
import { reportError } from "@/lib/observability/report-error";

/**
 * Deleting a video, as a Server Action rather than a `fetch` from the browser.
 *
 * The difference is not stylistic. Deleting changes the recording allowance in
 * the app header as well as the library grid, and a client-side fetch has no way
 * to invalidate the server-rendered layout. `router.refresh()` from the dialog
 * refreshes the route being left, while the navigation to `/library` can still
 * be served from the client Router Cache with the old allowance.
 *
 * `revalidatePath('/library', 'layout')` invalidates the layout segment and
 * everything under it, on the server, before the caller navigates — so whatever
 * renders next is built from data that already knows the video is gone.
 */
export async function deleteVideoAction(
  videoId: string,
): Promise<{ ok: true; pending: boolean } | { ok: false; message: string }> {
  let response: Response;
  try {
    response = await apiFetch(`/videos/${videoId}`, { method: "DELETE" });
  } catch (error) {
    reportError(error, {
      feature: "videos",
      operation: "delete",
      resourceId: videoId,
    });
    return { ok: false, message: "Couldn't delete that recording. Try again." };
  }

  if (!response.ok && response.status !== 404) {
    // 404 is treated as success: the video is not there, which is what was asked
    // for. Anything else is a real failure the dialog should surface.
    return { ok: false, message: "Couldn't delete that recording. Try again." };
  }

  revalidatePath("/library", "layout");
  return { ok: true, pending: response.status === 202 };
}

/**
 * Called once an upload finishes, for the same reason `deleteVideoAction`
 * revalidates: the new video changes the header's recording allowance, and
 * `/record/processing` sits outside the `(app)` layout, so nothing about
 * navigating back into it would otherwise invalidate the cached copy from
 * before the recording.
 */
export async function revalidateLibraryAction(): Promise<void> {
  revalidatePath("/library", "layout");
}
