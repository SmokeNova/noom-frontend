"use client";

import { useState, type ComponentProps } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupportSession } from "@/components/auth/support-session-banner";
import { watchApi } from "@/lib/api/client";
import { messageOf, notify } from "@/lib/toast";

type VideoDownloadButtonProps = Omit<
  ComponentProps<typeof Button>,
  "children" | "onClick"
> & {
  slug: string;
  label?: string;
  iconOnly?: boolean;
};

export function VideoDownloadButton({
  slug,
  label = "Download",
  iconOnly = false,
  disabled,
  ...buttonProps
}: VideoDownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);
  const supportSession = useSupportSession();
  if (supportSession) return null;

  async function download() {
    setDownloading(true);
    try {
      const { url } = await watchApi.download(slug);
      window.location.href = url;
    } catch (error) {
      notify.error("Couldn’t download the recording.", {
        description: messageOf(
          error,
          "Noom couldn’t prepare the file. Try again.",
        ),
        id: `download-failed-${slug}`,
      });
    } finally {
      setDownloading(false);
    }
  }

  const Icon = downloading ? LoaderCircle : Download;

  return (
    <Button
      type="button"
      {...buttonProps}
      disabled={disabled || downloading}
      onClick={() => void download()}
    >
      <Icon
        className={downloading ? "size-4 animate-spin" : "size-4"}
        strokeWidth={2.25}
      />
      {!iconOnly && (downloading ? "Preparing…" : label)}
    </Button>
  );
}
