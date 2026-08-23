"use client";

import { useState } from "react";
import { MediaChromePlayer } from "./media-chrome-player";
import type { Chapter, VideoStatus } from "@/lib/types";

/** Owner/public adapter around the shared Media Chrome player. */
export function VideoPlayer({
  src,
  poster,
  status,
  code,
  durationSeconds,
  chapters,
  t,
  setT,
  tracking,
}: {
  src: string | null;
  poster: string | null;
  status: VideoStatus;
  code: string;
  durationSeconds: number;
  chapters: Chapter[];
  t: number;
  setT: (t: number) => void;
  tracking?: {
    onPlay: () => void;
    onPause: () => void;
    onEnded: () => void;
    onTimeUpdate: (positionMs: number) => void;
  };
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-[#0c0c10]">
      {src && failedSrc !== src ? (
        <MediaChromePlayer
          key={src}
          src={src}
          poster={poster}
          durationHintSeconds={durationSeconds}
          chapters={chapters}
          t={t}
          setT={setT}
          onPlay={tracking?.onPlay}
          onPause={tracking?.onPause}
          onEnded={tracking?.onEnded}
          onTimeUpdate={tracking?.onTimeUpdate}
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div className="bg-scan-dark flex aspect-video size-full flex-col items-center justify-center gap-2 px-6 text-center">
          <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 uppercase">
            {code}
          </span>
          <span className="text-wrap-pretty text-[12.5px] font-semibold text-white/55">
            {src && failedSrc === src
              ? "This recording couldn't be loaded. Refresh the page and try again."
              : PLACEHOLDER_BY_STATUS[status]}
          </span>
        </div>
      )}
    </div>
  );
}

const PLACEHOLDER_BY_STATUS: Record<VideoStatus, string> = {
  draft: "This recording wasn't uploaded.",
  uploading: "Still uploading — playback will be ready when it finishes.",
  processing: "Still processing.",
  ready: "This recording isn't available right now.",
  failed: "The upload failed, so there's nothing to play.",
  deleted: "This recording has been deleted.",
};
