"use server";

import { revalidatePath } from "next/cache";
import { apiFetch } from "@/lib/api/server";
import { reportError } from "@/lib/observability/report-error";

/**
 * Revalidate the destination Library page before navigation. The client refreshes
 * the persistent header's allowance query after this action succeeds. Invalidating
 * the current video page would briefly render a now-missing recording.
 */
export async function deleteVideoAction(
  videoId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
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

  if (response.status !== 204 && response.status !== 404) {
    // 404 is treated as success: the video is not there, which is what was asked
    // for. Anything else is a real failure the dialog should surface.
    return { ok: false, message: "Couldn't delete that recording. Try again." };
  }

  revalidatePath("/library");
  return { ok: true };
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
