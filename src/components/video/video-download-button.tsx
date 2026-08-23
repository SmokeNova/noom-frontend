"use client";

import { useState, type ComponentProps } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { watchApi } from "@/lib/api/client";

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

  async function download() {
    setDownloading(true);
    try {
      const { url } = await watchApi.download(slug);
      window.location.href = url;
    } catch {
      toast.add({
        type: "error",
        title: "Couldn't download the recording",
        description: "Couldn't prepare this recording. Try again.",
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
