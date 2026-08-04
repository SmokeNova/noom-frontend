"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/format";
import type { Chapter, VideoStatus } from "@/lib/types";

const SPEEDS = [1, 1.25, 1.5, 2, 0.5] as const;
const SEEK_STEP_SEC = 5;

/**
 * The owner's player, driven by a real `<video>` and a presigned URL.
 *
 * `t` is owned by the page, not by this component, because the transcript and
 * chapter lists seek by writing to it. That makes the element a controlled
 * input over a value it also produces, and the two directions have to be kept
 * apart or they feed each other: `timeupdate` writes whole seconds up, and a
 * write coming back down is only applied to the element when it disagrees with
 * where playback already is. Without that second test every `timeupdate` would
 * seek the element to the position it was already at, which stutters audio and
 * defeats the browser's own buffering.
 *
 * `src` is nullable and that is a real state rather than an error: a video that
 * is still uploading, or whose upload failed, has no object to sign, and the
 * API sends null instead of a URL that would 404 (see `signPlayback`).
 */
export function VideoPlayer({
  src,
  poster,
  status,
  code,
  durationSeconds,
  chapters,
  commentMarkers = [],
  t,
  setT,
  playing,
  setPlaying,
  tracking,
}: {
  src: string | null;
  poster: string | null;
  status: VideoStatus;
  code: string;
  durationSeconds: number;
  chapters: Chapter[];
  /** Seconds at which a timestamped comment sits, drawn on the scrubber (§10.1). */
  commentMarkers?: { id: string; t: number }[];
  t: number;
  setT: (t: number) => void;
  playing: boolean;
  setPlaying: (playing: boolean) => void;
  /**
   * View tracking, when the page wants it (§11.2). Optional because the
   * player is also used where there is nothing to count — the embed's own
   * page opens its session, and the recorder's preview counts nothing at all.
   */
  tracking?: {
    onPlay: () => void;
    onPause: () => void;
    onEnded: () => void;
    onTimeUpdate: (positionMs: number) => void;
  };
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  /** The last whole second this component pushed up, so it can ignore the echo. */
  const emittedRef = useRef(0);

  const [duration, setDuration] = useState(durationSeconds);
  const [speed, setSpeed] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [buffered, setBuffered] = useState(0);

  const seekTo = useCallback(
    (seconds: number) => {
      const el = videoRef.current;
      const clamped = Math.max(0, Math.min(seconds, duration));
      if (el) el.currentTime = clamped;
      emittedRef.current = Math.floor(clamped);
      setT(Math.floor(clamped));
    },
    [duration, setT],
  );

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      // A rejected `play()` is normal — an autoplay policy, or the element being
      // torn down mid-promise — and must not surface as an unhandled rejection.
      void el.play().catch(() => setPlaying(false));
    } else {
      el.pause();
    }
  }, [setPlaying]);

  /**
   * Seeks from outside — a transcript line, a chapter — reach the element here.
   * The one-second tolerance is what stops the component's own `timeupdate`
   * echo from being mistaken for one of them.
   */
  useEffect(() => {
    const el = videoRef.current;
    if (!el || t === emittedRef.current) return;
    if (Math.abs(el.currentTime - t) < 1) return;
    el.currentTime = t;
  }, [t]);

  useEffect(() => {
    const el = videoRef.current;
    if (el) el.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === shellRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  /**
   * Keyboard shortcuts, scoped to the player's own shell rather than the window.
   * A page-wide listener would swallow the space bar while somebody is typing a
   * comment, which is a worse bug than not having the shortcut.
   */
  function onKeyDown(event: React.KeyboardEvent) {
    if (!src) return;
    const handled: Record<string, () => void> = {
      " ": togglePlay,
      k: togglePlay,
      ArrowLeft: () => seekTo((videoRef.current?.currentTime ?? t) - SEEK_STEP_SEC),
      ArrowRight: () => seekTo((videoRef.current?.currentTime ?? t) + SEEK_STEP_SEC),
      f: () => void toggleFullscreen(),
      m: () => setMuted((m) => !m),
    };
    const action = handled[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    await shellRef.current?.requestFullscreen().catch(() => undefined);
  }

  function scrub(event: React.MouseEvent<HTMLDivElement>) {
    if (!src) return;
    const rect = event.currentTarget.getBoundingClientRect();
    seekTo(((event.clientX - rect.left) / rect.width) * duration);
  }

  const progress = duration > 0 ? Math.min(100, (t / duration) * 100) : 0;
  const bufferedPercent = duration > 0 ? Math.min(100, (buffered / duration) * 100) : 0;

  return (
    <div
      ref={shellRef}
      onKeyDown={onKeyDown}
      // Focusable so the shortcuts above have somewhere to land, but not a tab
      // stop — the controls below are already in the tab order.
      tabIndex={-1}
      className="overflow-hidden rounded-[22px] border border-border bg-[#0c0c10] outline-none"
    >
      <div className="relative flex aspect-video items-center justify-center">
        {src && !failed ? (
          <video
            ref={videoRef}
            src={src}
            poster={poster ?? undefined}
            playsInline
            muted={muted}
            className="size-full bg-black"
            onClick={togglePlay}
            onPlay={() => {
              setPlaying(true);
              tracking?.onPlay();
            }}
            onPause={() => {
              setPlaying(false);
              tracking?.onPause();
            }}
            onEnded={() => {
              setPlaying(false);
              tracking?.onEnded();
            }}
            onError={() => setFailed(true)}
            onLoadedMetadata={(e) => {
              /**
               * The container's own duration wins over the row's, which is the
               * recorder's wall clock. They usually agree; when they don't, the
               * scrubber has to match the thing being scrubbed. `Infinity` is
               * what a browser reports for a stream it cannot measure, and is
               * the one value that must not be believed.
               */
              const real = e.currentTarget.duration;
              if (Number.isFinite(real) && real > 0) setDuration(real);
            }}
            onProgress={(e) => {
              const ranges = e.currentTarget.buffered;
              if (ranges.length) setBuffered(ranges.end(ranges.length - 1));
            }}
            onTimeUpdate={(e) => {
              /**
               * Whole seconds only. `timeupdate` fires four times a second and
               * `t` drives the transcript and chapter lists, so emitting the raw
               * float would re-render both of them on every tick to move a
               * highlight that only changes once a second.
               */
              // Tracking gets the raw float: the furthest position reached is
              // analytics, and rounding it down loses the last second of every
              // completed view.
              tracking?.onTimeUpdate(e.currentTarget.currentTime * 1000);

              const whole = Math.floor(e.currentTarget.currentTime);
              if (whole === emittedRef.current) return;
              emittedRef.current = whole;
              setT(whole);
            }}
          />
        ) : (
          <div className="bg-scan-dark flex size-full flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="font-mono text-[11px] tracking-[0.18em] text-white/40 uppercase">
              {code}
            </span>
            <span className="text-wrap-pretty text-[12.5px] font-semibold text-white/55">
              {failed
                ? "This recording couldn't be loaded — the link may have expired. Refresh the page."
                : PLACEHOLDER_BY_STATUS[status]}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5 bg-[#0c0c10] px-4 pt-3 pb-3.5">
        <div
          onClick={scrub}
          role="presentation"
          className={cn("relative h-1.5 rounded-full bg-white/15", src && "cursor-pointer")}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-white/20"
            style={{ width: `${bufferedPercent}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-primary"
            style={{ width: `${progress}%` }}
          />
          {chapters.map((c, i) => (
            <div
              key={i}
              title={c.title}
              className="absolute top-[-3px] h-3 w-[3px] rounded-full bg-white/75"
              style={{ left: `${duration > 0 ? (c.t / duration) * 100 : 0}%` }}
            />
          ))}
          {/*
            Comment markers sit *below* the bar and chapter markers above it, so
            two things that mean different things never stack into one ambiguous
            tick. `pointer-events-none` because the whole bar is the scrub
            target, and a dot that swallowed the click would make the one moment
            somebody most wants to jump to the one they cannot.
          */}
          {commentMarkers.map((marker) => (
            <div
              key={marker.id}
              className="pointer-events-none absolute -bottom-[5px] size-[7px] rounded-full bg-amber-400 ring-2 ring-[#0c0c10]"
              style={{
                left: `${duration > 0 ? Math.min(100, (marker.t / duration) * 100) : 0}%`,
                transform: "translateX(-50%)",
              }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={togglePlay}
            disabled={!src || failed}
            aria-label={playing ? "Pause" : "Play"}
            className="size-8.5 rounded-full bg-white text-[#0c0c10] hover:bg-white/90 hover:text-[#0c0c10]"
          >
            {playing ? (
              <Pause className="size-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 size-3.5 fill-current" />
            )}
          </Button>
          <span className="font-mono text-[12.5px] whitespace-nowrap text-white/80">
            {formatClock(t)} / {formatClock(Math.round(duration))}
          </span>
          <div className="flex-1" />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setMuted((m) => !m)}
            disabled={!src || failed}
            aria-label={muted ? "Unmute" : "Mute"}
            className={PILL_CLASS}
          >
            {muted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setSpeed(SPEEDS[(SPEEDS.findIndex((s) => s === speed) + 1) % SPEEDS.length])
            }
            disabled={!src || failed}
            aria-label="Playback speed"
            className={cn(PILL_CLASS, "w-auto px-2.5 text-[11.5px] font-bold")}
          >
            {speed}x
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void toggleFullscreen()}
            disabled={!src || failed}
            aria-label={fullscreen ? "Exit full screen" : "Full screen"}
            className={PILL_CLASS}
          >
            {fullscreen ? <Minimize className="size-3.5" /> : <Maximize className="size-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  );
}

const PILL_CLASS =
  "size-8 rounded-full bg-white/12 text-white hover:bg-white/20 hover:text-white disabled:opacity-40";

/**
 * Why there is nothing to play. Each of these is a state the library can
 * genuinely be in, and saying which one it is beats a dead play button.
 */
const PLACEHOLDER_BY_STATUS: Record<VideoStatus, string> = {
  draft: "This recording was never uploaded.",
  uploading: "Still uploading — this page will play it once it lands.",
  processing: "Still processing.",
  ready: "This recording isn't available right now.",
  failed: "The upload for this recording failed, so there's nothing to play.",
  deleted: "This recording has been deleted.",
};
