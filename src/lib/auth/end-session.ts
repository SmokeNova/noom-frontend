"use client";

import { signOut } from "./client";
import { reportError } from "@/lib/observability/report-error";
import { notify } from "@/lib/toast";

/** Sign out through one path so every account menu handles failures the same way. */
export async function endSession(): Promise<boolean> {
  try {
    const { error } = await signOut();
    if (error)
      throw new Error(error.message || "The session could not be ended");
    return true;
  } catch (error) {
    reportError(error, { feature: "auth", operation: "sign_out" });
    notify.error("Couldn’t sign you out.", {
      description:
        "Your session is still active. Check your connection and try again.",
      id: "sign-out-failed",
    });
    return false;
  }
}
