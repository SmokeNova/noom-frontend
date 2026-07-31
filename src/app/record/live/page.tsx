"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/mock-data";
import { useRecorderStore } from "@/lib/stores/recorder-store";
import { useRecordingSession } from "@/lib/recorder/use-recording-session";
import { BUBBLE_SIZE_FRACTIONS, type BubblePosition, type BubbleSize } from "@/lib/recorder/compositor";

const SURFACE_LABEL: Record<string, string> = {
  monitor: "Full screen capture",
  window: "App window capture",
  browser: "Browser tab capture",
};

const BUBBLE_DOM_SIZE: Record<BubbleSize, string> = {
  sm: "size-[64px] sm:size-[96px]",
  md: "size-[84px] sm:size-[132px]",
  lg: "size-[108px] sm:size-[168px]",
};

const BUBBLE_SIZE_ORDER: BubbleSize[] = ["sm", "md", "lg"];

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// The bordered inset-3 frame is the cosmetic stand-in for "this is the recorded area" -
// clamping against its own aspect keeps the bubble visually circular and fully on-screen
// here, matching (though not pixel-perfect against, if the actual capture's aspect ratio
// differs from the viewport's) how the compositor positions it in the real recording.
function clampToFrame(position: BubblePosition, size: BubbleSize, frameRect: DOMRect): BubblePosition {
  const diameterFracY = BUBBLE_SIZE_FRACTIONS[size];
  const diameterFracX = diameterFracY * (frameRect.height / frameRect.width);
  return {
    x: clamp(position.x, 0, 1 - diameterFracX),
    y: clamp(position.y, 0, 1 - diameterFracY),
  };
}

export default function RecordLivePage() {
  const router = useRouter();
  const resolvedSource = useRecorderStore((s) => s.resolvedSource);
  const source = useRecorderStore((s) => s.source);

  // One-time arrival guard: only /record hands off a live displayStream. Direct
  // navigation/back-button here without one sends the user back to set up.
  const checkedArrival = useRef(false);
  useEffect(() => {
    if (checkedArrival.current) return;
    checkedArrival.current = true;
    if (!useRecorderStore.getState().displayStream) router.replace("/record");
  }, [router]);

  const {
    countdown,
    elapsedSec,
    bubblePosition,
    bubbleSize,
    setBubble,
    paused,
    ended,
    nearLimit,
    remainingSec,
    displayStream,
    camStream,
    pause,
    resume,
    stop,
    restart,
    cancel,
  } = useRecordingSession();

  const label = SURFACE_LABEL[resolvedSource ?? ""] ?? SURFACE_LABEL[source] ?? "Screen capture";

  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{ startClientX: number; startClientY: number; startPos: BubblePosition } | null>(null);

  function onBubblePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = { startClientX: e.clientX, startClientY: e.clientY, startPos: bubblePosition };
  }
  function onBubblePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current || !frameRef.current) return;
    const frameRect = frameRef.current.getBoundingClientRect();
    const dxNorm = (e.clientX - dragState.current.startClientX) / frameRect.width;
    const dyNorm = (e.clientY - dragState.current.startClientY) / frameRect.height;
    const next = clampToFrame(
      { x: dragState.current.startPos.x + dxNorm, y: dragState.current.startPos.y + dyNorm },
      bubbleSize,
      frameRect
    );
    setBubble(next, bubbleSize);
  }
  function onBubblePointerUp() {
    dragState.current = null;
  }

  function handleSizeChange(nextSize: BubbleSize) {
    const frameRect = frameRef.current?.getBoundingClientRect();
    const nextPos = frameRect ? clampToFrame(bubblePosition, nextSize, frameRect) : bubblePosition;
    setBubble(nextPos, nextSize);
  }

  if (!displayStream) return null;

  return (
    <div className="bg-scan-dark relative flex min-h-dvh items-center justify-center bg-[#0c0c10]">
      <span className="font-mono text-[11px] tracking-[0.2em] text-white/30 uppercase">
        {label}
      </span>
      <div ref={frameRef} className="pointer-events-none absolute inset-3 rounded-[22px] border-[3px] border-primary" />

      {countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="animate-noom-pop flex size-[190px] items-center justify-center rounded-full bg-primary text-[84px] font-extrabold tracking-tight text-primary-foreground">
            {countdown}
          </div>
        </div>
      )}

      {ended && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <span className="text-sm font-bold text-white">Wrapping up…</span>
        </div>
      )}

      {camStream && (
        <div className="pointer-events-none absolute inset-3">
          <div
            className="absolute"
            style={{ left: `${bubblePosition.x * 100}%`, top: `${bubblePosition.y * 100}%` }}
          >
            <div className="pointer-events-auto absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 gap-1 rounded-full border border-white/12 bg-[rgba(18,18,24,0.94)] p-1 backdrop-blur-md">
              {BUBBLE_SIZE_ORDER.map((sz) => (
                <Button
                  key={sz}
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleSizeChange(sz)}
                  aria-label={`${sz === "sm" ? "Small" : sz === "md" ? "Medium" : "Large"} camera bubble`}
                  className={cn(
                    "size-6 rounded-full text-[10px] font-bold uppercase text-white/70 hover:bg-white/15 hover:text-white",
                    bubbleSize === sz &&
                      "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  )}
                >
                  {sz[0]}
                </Button>
              ))}
            </div>
            <div
              onPointerDown={onBubblePointerDown}
              onPointerMove={onBubblePointerMove}
              onPointerUp={onBubblePointerUp}
              className={cn(
                "pointer-events-auto touch-none overflow-hidden rounded-full border-[3px] border-white/90 bg-[#1b1b22]",
                BUBBLE_DOM_SIZE[bubbleSize]
              )}
            >
              <video
                ref={(el) => {
                  if (el && el.srcObject !== camStream) el.srcObject = camStream;
                }}
                muted
                autoPlay
                playsInline
                className="size-full scale-x-[-1] object-cover"
              />
            </div>
          </div>
        </div>
      )}

      {nearLimit && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-destructive px-4 py-1.5 text-[12.5px] font-bold text-white">
          {remainingSec}s left
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 flex max-w-[calc(100%-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/12 bg-[rgba(18,18,24,0.94)] px-3 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5 py-0 pr-3 pl-1.5">
          <span className="animate-noom-pulse size-2.5 rounded-full bg-[#ff3b46]" />
          <span className="font-mono text-[15px] text-white">{formatClock(elapsedSec)}</span>
        </div>
        <div className="h-6.5 w-px bg-white/14" />
        <Button
          variant="ghost"
          size="lg"
          disabled={countdown > 0 || ended}
          onClick={() => (paused ? resume() : pause())}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white hover:bg-white/22 hover:text-white disabled:opacity-40"
        >
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          disabled={countdown > 0 || ended}
          onClick={restart}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white hover:bg-white/22 hover:text-white disabled:opacity-40"
        >
          Restart
        </Button>
        <Button size="lg" disabled={countdown > 0 || ended} onClick={stop} className="gap-2">
          <Square className="size-2.75 fill-current" strokeWidth={0} />
          Stop
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={cancel}
          className="text-white/60 hover:bg-white/10 hover:text-white"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
