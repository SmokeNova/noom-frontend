"use client";

import { useState } from "react";
import { VideoPlayer } from "./video-player";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import type { ApiWatchVideo } from "@/lib/api/client";

/**
 * The embed's whole UI.
 *
 * Views are still counted — an embedded play is a play, and it is the one place
 * a Loom-style link genuinely gets watched by people who never see the watch
 * page. The heartbeat rides the anonymous cookie the API sets, which in a
 * cross-site iframe means one identity per browser rather than per person; that
 * is the honest limit of counting anything from inside somebody else's page.
 */
export function EmbedPlayer({ video }: { video: ApiWatchVideo }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tracking = useViewTracking(video.slug, true);

  return (
    <div className="flex h-dvh flex-col bg-[#0c0c10]">
      <VideoPlayer
        src={video.playbackUrl}
        poster={video.thumbnailUrl}
        status="ready"
        code={video.slug.slice(0, 6).toUpperCase()}
        durationSeconds={Math.round(video.durationMs / 1000)}
        chapters={[]}
        t={t}
        setT={setT}
        playing={playing}
        setPlaying={setPlaying}
        tracking={tracking}
      />

      <div className="flex min-w-0 items-center justify-between gap-3 px-3.5 py-2">
        <span className="truncate text-[12.5px] font-bold text-white/85">{video.title}</span>
        {/*
          `target="_blank"` because this is inside somebody else's page —
          navigating the iframe would replace the embed with a full watch page in
          a frame it was never sized for.
        */}
        <a
          href={`/v/${video.slug}`}
          target="_blank"
          rel="noreferrer"
          className="flex-none font-mono text-[10.5px] tracking-[0.14em] text-white/45 uppercase hover:text-white/70"
        >
          Watch on Noom
        </a>
      </div>
    </div>
  );
}
