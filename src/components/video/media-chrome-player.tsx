"use client";

import { useEffect, useRef, useState } from "react";
import {
  MediaControlBar,
  MediaController,
  MediaFullscreenButton,
  MediaLoadingIndicator,
  MediaMuteButton,
  MediaPipButton,
  MediaPlaybackRateButton,
  MediaPlayButton,
  MediaSeekBackwardButton,
  MediaSeekForwardButton,
  MediaTimeDisplay,
  MediaTimeRange,
  MediaVolumeRange,
} from "media-chrome/react";
import type { Chapter } from "@/lib/types";
import { cn } from "@/lib/utils";

const PLAYBACK_RATES = [0.5, 1, 1.25, 1.5, 2];

/**
 * The shared control layer for signed recordings and the local processing
 * preview. Media Chrome owns the controls; Noom keeps the native video element
 * and its events so transcript seeking and analytics retain their exact
 * semantics.
 */
export function MediaChromePlayer({
  src,
  poster,
  durationHintSeconds = 0,
  chapters = [],
  t,
  setT,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onError,
  className,
}: {
  src: string;
  poster?: string | null;
  durationHintSeconds?: number;
  chapters?: Chapter[];
  t: number;
  setT: (seconds: number) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (positionMs: number) => void;
  onError?: () => void;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const emittedRef = useRef(0);
  const [duration, setDuration] = useState(durationHintSeconds);

  /**
   * Transcript and chapter clicks write `t` from outside the player. Ignore the
   * whole-second value the video just emitted or playback would seek on every
   * `timeupdate` and stutter.
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video || t === emittedRef.current) return;
    if (Math.abs(video.currentTime - t) < 1) return;
    video.currentTime = Math.max(0, Math.min(t, duration || t));
  }, [duration, t]);

  return (
    <MediaController
      defaultDuration={durationHintSeconds || undefined}
      className={cn("noom-media-controller", className)}
      aria-label="Recording player"
      tabIndex={0}
    >
      <video
        ref={videoRef}
        slot="media"
        // The upgraded Media Controller makes its slotted media element
        // programmatically focusable before React hydrates it. Accept that
        // web-component-owned `tabindex` so a hard-loaded watch page does not
        // raise a false hydration mismatch.
        suppressHydrationWarning
        src={src}
        poster={poster ?? undefined}
        preload="metadata"
        playsInline
        className="size-full bg-black object-contain"
        onPlay={onPlay}
        onPause={onPause}
        onEnded={onEnded}
        onError={onError}
        onLoadedMetadata={(event) => {
          const measured = event.currentTarget.duration;
          if (Number.isFinite(measured) && measured > 0) setDuration(measured);
        }}
        onTimeUpdate={(event) => {
          const current = event.currentTarget.currentTime;
          onTimeUpdate?.(current * 1000);

          const whole = Math.floor(current);
          if (whole === emittedRef.current) return;
          emittedRef.current = whole;
          setT(whole);
        }}
      />

      <MediaLoadingIndicator
        slot="centered-chrome"
        className="text-white"
        noAutohide
      />

      <MediaControlBar className="noom-media-control-bar">
        <MediaPlayButton />
        <MediaSeekBackwardButton seekOffset={10} className="noom-media-seek-control" />
        <MediaSeekForwardButton seekOffset={10} className="noom-media-seek-control" />
        <MediaTimeDisplay showDuration noToggle />

        <div className="noom-media-timeline">
          <MediaTimeRange />
          {duration > 0 && (
            <div className="pointer-events-none absolute inset-x-3 top-1/2 z-10 h-3 -translate-y-1/2">
              {chapters
                .filter((chapter) => chapter.t >= 0 && chapter.t <= duration)
                .map((chapter, index) => (
                  <span
                    key={`${chapter.t}-${index}`}
                    aria-hidden
                    className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full bg-white/80"
                    style={{ left: `${(chapter.t / duration) * 100}%` }}
                  />
                ))}
            </div>
          )}
        </div>

        <MediaMuteButton />
        <MediaVolumeRange className="noom-media-volume" />
        <MediaPlaybackRateButton rates={PLAYBACK_RATES} />
        <MediaPipButton />
        <MediaFullscreenButton />
      </MediaControlBar>
    </MediaController>
  );
}
