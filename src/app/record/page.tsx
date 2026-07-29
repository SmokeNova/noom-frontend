"use client";

import Link from "next/link";
import { X, Circle, Mic, Video as VideoIcon, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { VideoThumb } from "@/components/library/video-thumb";
import {
  useRecorderStore,
  type RecordingQuality,
  type RecordingSource,
} from "@/lib/stores/recorder-store";

const SOURCES: { id: RecordingSource; label: string; hint: string; code: string }[] = [
  { id: "screen", label: "Full screen", hint: "Everything you see", code: "FULL SCREEN" },
  { id: "tab", label: "Browser tab", hint: "Cleanest for demos", code: "BROWSER TAB" },
  { id: "window", label: "App window", hint: "One app only", code: "APP WINDOW" },
];

const QUALITIES: RecordingQuality[] = ["720p", "1080p", "4K"];

export default function RecordSetupPage() {
  const { source, setSource, mic, toggleMic, cam, toggleCam, sysAudio, toggleSysAudio, quality, setQuality } =
    useRecorderStore();

  const inputs = [
    { key: "mic", label: "Microphone", value: "MacBook Pro Mic", on: mic, icon: Mic, toggle: toggleMic },
    { key: "cam", label: "Camera", value: "FaceTime HD — bubble", on: cam, icon: VideoIcon, toggle: toggleCam },
    {
      key: "sysAudio",
      label: "System audio",
      value: sysAudio ? "Included" : "Off",
      on: sysAudio,
      icon: Volume2,
      toggle: toggleSysAudio,
    },
  ];

  return (
    <div className="flex min-h-dvh items-start justify-center px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[900px] flex-col gap-6 rounded-3xl border border-border bg-card p-6 sm:p-7.5">
        <div className="flex items-start justify-between gap-5">
          <div className="flex flex-col gap-1">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight sm:text-[26px]">
              New recording
            </h1>
            <span className="text-[13.5px] text-muted-foreground">
              Pick what to capture. You can pause anytime.
            </span>
          </div>
          <Button variant="outline" size="icon" nativeButton={false} render={<Link href="/library" />}>
            <X className="size-4" strokeWidth={2.25} />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SOURCES.map((s) => {
            const active = source === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSource(s.id)}
                className={cn(
                  "flex flex-col gap-3 rounded-[22px] border-2 p-3.5 text-left",
                  active ? "border-primary bg-primary-soft" : "border-border"
                )}
              >
                <VideoThumb code={s.code} className="aspect-[16/10] rounded-[14px]" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14.5px] font-bold">{s.label}</span>
                  <span className="text-[12.5px] text-muted-foreground">{s.hint}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {inputs.map((input) => (
            <button
              key={input.key}
              type="button"
              onClick={input.toggle}
              className={cn(
                "flex h-[62px] items-center gap-3 rounded-[20px] border px-4 text-left",
                input.on ? "border-primary" : "border-border"
              )}
            >
              <span
                className={cn(
                  "flex size-8.5 flex-none items-center justify-center rounded-full",
                  input.on ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                {input.on ? (
                  <input.icon className="size-4" strokeWidth={2.25} />
                ) : (
                  <Circle className="size-3.5" strokeWidth={2.25} />
                )}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[13.5px] font-bold">{input.label}</span>
                <span className="truncate text-[11.5px] text-muted-foreground">{input.value}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-border pt-5">
          <div className="flex items-center gap-2">
            {QUALITIES.map((q) => {
              const active = quality === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  className={cn(
                    "h-[34px] rounded-full border px-4 text-[12.5px] font-bold",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-muted-foreground"
                  )}
                >
                  {q}
                </button>
              );
            })}
          </div>
          <Button size="xl" nativeButton={false} render={<Link href="/record/live" />}>
            <span className="size-2.5 rounded-full bg-current" />
            Start recording
          </Button>
        </div>
      </div>
    </div>
  );
}
