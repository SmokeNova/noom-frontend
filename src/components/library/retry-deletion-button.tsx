"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVideoAction } from "@/app/(app)/library/actions";
import { Button } from "@/components/ui/button";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import { notify } from "@/lib/toast";

export function RetryDeletionButton({ videoId }: { videoId: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { me: invalidateMe } = useAppDataInvalidation();

  async function retry() {
    setBusy(true);
    try {
      const result = await deleteVideoAction(videoId);
      if (!result.ok) {
        notify.error(result.message);
      } else if (result.pending) {
        notify.info("Storage cleanup is still in progress.");
      } else {
        notify.success("Recording deleted.");
        await invalidateMe();
      }
      router.refresh();
    } catch {
      notify.error("Couldn't retry deletion. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <Button variant="ghost" size="xs" disabled={busy} onClick={() => void retry()}>
    {busy ? "Checking…" : "Retry"}
  </Button>;
}
