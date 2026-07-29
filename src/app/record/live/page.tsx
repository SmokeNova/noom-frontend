"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/mock-data";
import { useRecorderStore } from "@/lib/stores/recorder-store";

const CAPTURE_LABEL: Record<string, string> = {
  screen: "Full screen capture",
  tab: "Browser tab capture",
  window: "App window capture",
};

export default function RecordLivePage() {
  const router = useRouter();
  const { source, cam } = useRecorderStore();

  const [countdown, setCountdown] = useState(3);
  const [recSec, setRecSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const countdownRef = useRef<number | null>(null);
  const recordRef = useRef<number | null>(null);

  useEffect(() => {
    countdownRef.current = window.setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (countdownRef.current) window.clearInterval(countdownRef.current);
          return 0;
        }
        return c - 1;
      });
    }, 900);
    return () => {
      if (countdownRef.current) window.clearInterval(countdownRef.current);
    };
  }, []);

  useEffect(() => {
    if (countdown > 0) return;
    recordRef.current = window.setInterval(() => {
      setRecSec((s) => (paused ? s : s + 1));
    }, 1000);
    return () => {
      if (recordRef.current) window.clearInterval(recordRef.current);
    };
  }, [countdown, paused]);

  return (
    <div className="bg-scan-dark relative flex min-h-dvh items-center justify-center bg-[#0c0c10]">
      <span className="font-mono text-[11px] tracking-[0.2em] text-white/30 uppercase">
        {CAPTURE_LABEL[source]}
      </span>
      <div className="pointer-events-none absolute inset-3 rounded-[22px] border-[3px] border-primary" />

      {countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="animate-noom-pop flex size-[190px] items-center justify-center rounded-full bg-primary text-[84px] font-extrabold tracking-tight text-primary-foreground">
            {countdown}
          </div>
        </div>
      )}

      {cam && (
        <div className="absolute bottom-4 left-4 flex size-[84px] items-center justify-center rounded-full border-[3px] border-white/90 bg-[#1b1b22] sm:bottom-7.5 sm:left-7.5 sm:size-[132px] [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.09)_0_1px,transparent_1px_10px)]">
          <span className="font-mono text-[10px] tracking-[0.14em] text-white/40">CAMERA</span>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 flex max-w-[calc(100%-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/12 bg-[rgba(18,18,24,0.94)] px-3 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5 py-0 pr-3 pl-1.5">
          <span className="animate-noom-pulse size-2.5 rounded-full bg-[#ff3b46]" />
          <span className="font-mono text-[15px] text-white">{formatClock(recSec)}</span>
        </div>
        <div className="h-6.5 w-px bg-white/14" />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white"
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          onClick={() => setRecSec(0)}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white"
        >
          Restart
        </button>
        <Button
          size="lg"
          onClick={() => router.push("/record/processing")}
          className="gap-2"
        >
          <Square className="size-2.75 fill-current" strokeWidth={0} />
          Stop
        </Button>
        <Button variant="ghost" size="lg" className="text-white/60 hover:bg-white/10 hover:text-white" nativeButton={false} render={<Link href="/library" />}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
