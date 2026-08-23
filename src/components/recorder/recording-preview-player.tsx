"use client";

import { useState } from "react";
import { MediaChromePlayer } from "@/components/video/media-chrome-player";

export function RecordingPreviewPlayer({
  src,
  poster,
}: {
  src: string;
  poster?: string | null;
}) {
  return <RecordingPreview key={src} src={src} poster={poster} />;
}

function RecordingPreview({
  src,
  poster,
}: {
  src: string;
  poster?: string | null;
}) {
  const [t, setT] = useState(0);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex aspect-video items-center justify-center px-6 text-center text-sm font-semibold text-white/60">
        This recording couldn&apos;t be previewed here. You can still download it.
      </div>
    );
  }

  return (
    <MediaChromePlayer
      src={src}
      poster={poster}
      t={t}
      setT={setT}
      onError={() => setFailed(true)}
    />
  );
}
