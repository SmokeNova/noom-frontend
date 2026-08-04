"use client";

import { useCallback, useEffect, useRef } from "react";
import { viewsApi } from "@/lib/api/client";

/** §11.2 step 2. Long enough to be cheap, short enough to survive a tab close. */
const HEARTBEAT_INTERVAL_MS = 15_000;

interface Progress {
  positionMs: number;
  watchedMs: number;
  completed: boolean;
}

/**
 * View sessions and heartbeats (§11.2), driven by the player.
 *
 * Three things here are load-bearing:
 *
 *  1. **The session opens on the first `play`, not on mount.** A page that
 *     someone opened and never played is not a view, and counting it would make
 *     the number on the card a measure of link previews.
 *  2. **Watched time is accumulated from wall clock while playing**, not from
 *     `currentTime`. Scrubbing to the end does not mean the video was watched,
 *     and the two numbers being different is the entire point of storing both.
 *  3. **The final flush uses `sendBeacon`.** A `fetch` issued during `pagehide`
 *     is cancelled when the document goes away — reliably, not occasionally —
 *     so the last fifteen seconds of every session would simply never be
 *     recorded.
 */
export function useViewTracking(slug: string, enabled: boolean) {
  const sessionRef = useRef<string | null>(null);
  const startingRef = useRef(false);
  const progressRef = useRef<Progress>({ positionMs: 0, watchedMs: 0, completed: false });
  /** When the current playing stretch began, or null while paused. */
  const playingSinceRef = useRef<number | null>(null);

  /** Rolls the elapsed wall clock of the current stretch into `watchedMs`. */
  const settleWatched = useCallback(() => {
    if (playingSinceRef.current === null) return;
    progressRef.current.watchedMs += Date.now() - playingSinceRef.current;
    playingSinceRef.current = Date.now();
  }, []);

  const send = useCallback(() => {
    const id = sessionRef.current;
    if (!id) return;
    settleWatched();
    const { positionMs, watchedMs, completed } = progressRef.current;
    void viewsApi
      .heartbeat(id, { positionMs: Math.round(positionMs), watchedMs: Math.round(watchedMs), completed })
      // A dropped heartbeat is a rounding error in someone's analytics, never a
      // reason to interrupt playback with an error.
      .catch(() => undefined);
  }, [settleWatched]);

  const onPlay = useCallback(async () => {
    playingSinceRef.current = Date.now();

    if (!enabled || sessionRef.current || startingRef.current) return;
    startingRef.current = true;

    try {
      // A null id is the owner watching their own video: nothing is counted, and
      // every heartbeat below short-circuits on the same null.
      const { viewSessionId } = await viewsApi.start(slug);
      sessionRef.current = viewSessionId;
    } catch {
      // Losing the session start means losing the view, not the playback.
    } finally {
      startingRef.current = false;
    }
  }, [enabled, slug]);

  const onPause = useCallback(() => {
    settleWatched();
    playingSinceRef.current = null;
    send();
  }, [send, settleWatched]);

  const onTimeUpdate = useCallback((positionMs: number) => {
    progressRef.current.positionMs = Math.max(progressRef.current.positionMs, positionMs);
  }, []);

  const onEnded = useCallback(() => {
    settleWatched();
    playingSinceRef.current = null;
    progressRef.current.completed = true;
    send();
  }, [send, settleWatched]);

  useEffect(() => {
    if (!enabled) return;

    const timer = window.setInterval(() => {
      if (playingSinceRef.current !== null) send();
    }, HEARTBEAT_INTERVAL_MS);

    /**
     * `pagehide` rather than `beforeunload`: the latter is not fired at all on
     * mobile Safari when a tab is backgrounded and then discarded, which is a
     * large share of the ways a watch page actually ends.
     */
    const flush = () => {
      const id = sessionRef.current;
      if (!id || typeof navigator.sendBeacon !== "function") return;

      settleWatched();
      const { positionMs, watchedMs, completed } = progressRef.current;
      navigator.sendBeacon(
        `/api/views/${id}/heartbeat`,
        // A `Blob` with an explicit type, because `sendBeacon` otherwise sends
        // `text/plain` and the API's JSON body parser would not touch it.
        new Blob(
          [
            JSON.stringify({
              positionMs: Math.round(positionMs),
              watchedMs: Math.round(watchedMs),
              completed,
            }),
          ],
          { type: "application/json" },
        ),
      );
    };

    window.addEventListener("pagehide", flush);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", flush);
      // Leaving by client-side navigation is a page ending too.
      flush();
    };
  }, [enabled, send, settleWatched]);

  return { onPlay, onPause, onTimeUpdate, onEnded };
}
