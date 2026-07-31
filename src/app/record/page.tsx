"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X, Circle, Mic, Video as VideoIcon, Volume2, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { VideoThumb } from "@/components/library/video-thumb";
import { useIsClient } from "@/hooks/use-is-client";
import {
  CaptureError,
  getCameraStream,
  getDisplayCapture,
  getMicStream,
  isCaptureSupported,
  listDevices,
} from "@/lib/recorder/capture";
import {
  useRecorderStore,
  type RecordingQuality,
  type RecordingSource,
} from "@/lib/stores/recorder-store";
import { useRecordingDefaultsStore } from "@/lib/stores/recording-defaults-store";

const SOURCES: { id: RecordingSource; label: string; hint: string; code: string }[] = [
  { id: "screen", label: "Full screen", hint: "Everything you see", code: "FULL SCREEN" },
  { id: "tab", label: "Browser tab", hint: "Cleanest for demos", code: "BROWSER TAB" },
  { id: "window", label: "App window", hint: "One app only", code: "APP WINDOW" },
];

const QUALITIES: RecordingQuality[] = ["720p", "1080p", "4K"];

function MicroSpinner() {
  return (
    <span className="size-3.5 animate-noom-spin rounded-full border-2 border-current/25 border-t-current" />
  );
}

function CameraPreview({ stream }: { stream: MediaStream }) {
  return (
    <video
      ref={(el) => {
        if (el && el.srcObject !== stream) el.srcObject = stream;
      }}
      muted
      autoPlay
      playsInline
      className="size-full rounded-full object-cover"
    />
  );
}

export default function RecordSetupPage() {
  const router = useRouter();
  const mounted = useIsClient();
  const cameraBubbleDefault = useRecordingDefaultsStore((s) => s.cameraBubble);

  const {
    source,
    setSource,
    mic,
    toggleMic,
    cam,
    toggleCam,
    sysAudio,
    toggleSysAudio,
    quality,
    setQuality,
    micPermission,
    camPermission,
    micDevices,
    camDevices,
    micDeviceId,
    camDeviceId,
    micStream,
    camStream,
    setMicStream,
    setCamStream,
    setMicPermission,
    setCamPermission,
    setMicDevices,
    setCamDevices,
    setMicDeviceId,
    setCamDeviceId,
    setDisplayStream,
    setResolvedSource,
    setGotSystemAudio,
    errorMessage,
    setErrorMessage,
    cleanupAndReset,
  } = useRecorderStore();

  const [starting, setStarting] = useState(false);
  const supported = mounted && isCaptureSupported();

  // One-time: align the camera-bubble toggle with the Settings > Recording defaults
  // choice for a fresh setup session, without fighting later manual toggles.
  const seededCamDefault = useRef(false);
  useEffect(() => {
    if (seededCamDefault.current) return;
    seededCamDefault.current = true;
    if (cam !== cameraBubbleDefault) toggleCam();
  }, [cam, cameraBubbleDefault, toggleCam]);

  const requestMic = useCallback(async () => {
    setMicPermission("requesting");
    try {
      const stream = await getMicStream(micDeviceId);
      // Discard a stale grant if the user toggled mic off or switched device
      // while this request was in flight.
      const cur = useRecorderStore.getState();
      if (!cur.mic || cur.micDeviceId !== micDeviceId) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      setMicStream(stream);
      setMicPermission("granted");
      const { mics, cams } = await listDevices();
      setMicDevices(mics);
      setCamDevices(cams);
      // Without a deviceId constraint the browser picks its own default, which isn't
      // necessarily mics[0] - the picker's fallback. Seed it from the track we actually
      // got so the dropdown can't name a different mic than the one being recorded.
      const grantedId = stream.getAudioTracks()[0]?.getSettings().deviceId;
      if (grantedId && grantedId !== micDeviceId && mics.some((d) => d.deviceId === grantedId)) {
        setMicDeviceId(grantedId);
      }
    } catch {
      setMicPermission("denied");
    }
  }, [micDeviceId, setMicStream, setMicPermission, setMicDevices, setCamDevices, setMicDeviceId]);

  const requestCam = useCallback(async () => {
    setCamPermission("requesting");
    try {
      const stream = await getCameraStream(camDeviceId);
      const cur = useRecorderStore.getState();
      if (!cur.cam || cur.camDeviceId !== camDeviceId) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      setCamStream(stream);
      setCamPermission("granted");
      const { mics, cams } = await listDevices();
      setMicDevices(mics);
      setCamDevices(cams);
      // Same as the mic: keep the picker showing the camera actually feeding the bubble.
      const grantedId = stream.getVideoTracks()[0]?.getSettings().deviceId;
      if (grantedId && grantedId !== camDeviceId && cams.some((d) => d.deviceId === grantedId)) {
        setCamDeviceId(grantedId);
      }
    } catch {
      setCamPermission("denied");
    }
  }, [camDeviceId, setCamStream, setCamPermission, setMicDevices, setCamDevices, setCamDeviceId]);

  useEffect(() => {
    if (!supported) return;
    if (mic && !micStream && micPermission === "idle") void requestMic();
  }, [supported, mic, micStream, micPermission, requestMic]);

  useEffect(() => {
    if (!supported) return;
    if (cam && !camStream && camPermission === "idle") void requestCam();
  }, [supported, cam, camStream, camPermission, requestCam]);

  async function handleStart() {
    setErrorMessage(null);
    setStarting(true);
    try {
      const { stream, resolvedSurface, gotSystemAudio } = await getDisplayCapture({
        source,
        quality,
        systemAudio: sysAudio,
      });
      setDisplayStream(stream);
      setResolvedSource(resolvedSurface);
      setGotSystemAudio(gotSystemAudio);
      router.push("/record/live");
    } catch (err) {
      setErrorMessage(
        err instanceof CaptureError && err.kind === "cancelled"
          ? "Screen sharing was cancelled — pick a source and try again."
          : "Couldn't start screen capture. Please try again."
      );
      setStarting(false);
    }
  }

  function handleCancel() {
    cleanupAndReset();
    router.push("/library");
  }

  function deviceSelect(
    kind: "mic" | "cam",
    devices: MediaDeviceInfo[],
    value: string | null,
    onChange: (id: string) => void
  ) {
    if (devices.length < 2) return null;
    // Labels stay blank until a permission is granted, so fall back to a positional name.
    const items = devices.map((d, i) => ({
      value: d.deviceId,
      label: d.label || `${kind === "mic" ? "Microphone" : "Camera"} ${i + 1}`,
    }));
    return (
      <Select
        items={items}
        value={value ?? devices[0]?.deviceId ?? ""}
        onValueChange={(next) => onChange(String(next))}
      >
        <SelectTrigger
          aria-label={kind === "mic" ? "Select microphone" : "Select camera"}
          className="w-full rounded-full px-3 text-[12px] font-medium"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (mounted && !supported) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4">
        <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border border-border bg-card p-7 text-center">
          <h1 className="text-xl font-extrabold tracking-tight">
            Screen recording isn&apos;t supported here
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Noom&apos;s recorder needs a desktop browser with screen-capture support — Chrome or
            Edge work best.
          </p>
          <Button className="mt-2" nativeButton={false} render={<Link href="/library" />}>
            Back to library
          </Button>
        </div>
      </div>
    );
  }

  const inputs = [
    {
      key: "mic" as const,
      label: "Microphone",
      icon: Mic,
      on: mic,
      toggle: toggleMic,
      permission: micPermission,
      retry: requestMic,
      devices: micDevices,
      deviceId: micDeviceId,
      onDeviceChange: (id: string) => {
        setMicStream(null);
        setMicPermission("idle");
        setMicDeviceId(id);
      },
      preview: null as React.ReactNode,
      note: null as string | null,
    },
    {
      key: "cam" as const,
      label: "Camera",
      icon: VideoIcon,
      on: cam,
      toggle: toggleCam,
      permission: camPermission,
      retry: requestCam,
      devices: camDevices,
      deviceId: camDeviceId,
      onDeviceChange: (id: string) => {
        setCamStream(null);
        setCamPermission("idle");
        setCamDeviceId(id);
      },
      preview: camStream ? <CameraPreview stream={camStream} /> : null,
      note: "Appears as a draggable bubble baked into your recording" as string | null,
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
          <Button variant="outline" size="icon" onClick={handleCancel} aria-label="Cancel and back to library">
            <X className="size-4" strokeWidth={2.25} />
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SOURCES.map((s) => {
              const active = source === s.id;
              return (
                <Button
                  key={s.id}
                  variant="outline"
                  onClick={() => setSource(s.id)}
                  className={cn(
                    "h-auto flex-col items-stretch justify-start gap-3 rounded-[22px] border-2 p-3.5 text-left whitespace-normal",
                    active
                      ? "border-primary bg-primary-soft hover:bg-primary-soft"
                      : "border-border"
                  )}
                >
                  <VideoThumb code={s.code} className="aspect-[16/10] rounded-[14px]" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14.5px] font-bold">{s.label}</span>
                    <span className="text-[12.5px] text-muted-foreground">{s.hint}</span>
                  </div>
                </Button>
              );
            })}
          </div>
          <span className="text-[11.5px] text-muted-foreground">
            Your browser will ask you to confirm — it may offer other tabs/windows too.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {inputs.map((input) => {
            const requesting = input.permission === "requesting";
            const denied = input.permission === "denied";
            return (
              <div
                key={input.key}
                className={cn(
                  "flex flex-col gap-2.5 rounded-[20px] border p-3.5",
                  input.on ? "border-primary" : "border-border"
                )}
              >
                <Button
                  variant="ghost"
                  onClick={input.toggle}
                  className="h-auto justify-start gap-3 rounded-2xl p-0 text-left whitespace-normal hover:bg-transparent"
                >
                  <span
                    className={cn(
                      "flex size-8.5 flex-none items-center justify-center overflow-hidden rounded-full",
                      input.on ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {input.preview ? (
                      input.preview
                    ) : requesting ? (
                      <MicroSpinner />
                    ) : input.on ? (
                      <input.icon className="size-4" strokeWidth={2.25} />
                    ) : (
                      <Circle className="size-3.5" strokeWidth={2.25} />
                    )}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13.5px] font-bold">{input.label}</span>
                    <span className="truncate text-[11.5px] text-muted-foreground">
                      {!input.on
                        ? "Off"
                        : requesting
                          ? "Requesting access…"
                          : denied
                            ? "Blocked by browser"
                            : input.permission === "granted"
                              ? "Ready"
                              : "Tap to enable"}
                    </span>
                  </div>
                </Button>

                {input.on && denied && (
                  <div className="flex items-center justify-between gap-2 rounded-full bg-destructive-soft px-3 py-1.5 text-[11px] text-destructive">
                    <span className="text-wrap-pretty">
                      Allow it via the icon in your address bar, then retry.
                    </span>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => void input.retry()}
                      className="h-auto flex-none gap-1 p-0 text-[11px] font-bold text-destructive hover:bg-transparent hover:text-destructive"
                    >
                      <RotateCw className="size-3" strokeWidth={2.5} />
                      Retry
                    </Button>
                  </div>
                )}

                {input.on && input.permission === "granted" && input.note && (
                  <span className="text-wrap-pretty text-[11px] text-muted-foreground">{input.note}</span>
                )}

                {input.on &&
                  input.permission === "granted" &&
                  deviceSelect(input.key, input.devices, input.deviceId, input.onDeviceChange)}
              </div>
            );
          })}

          <Button
            variant="outline"
            onClick={toggleSysAudio}
            className={cn(
              "h-[62px] justify-start gap-3 rounded-[20px] px-4 text-left whitespace-normal",
              sysAudio ? "border-primary" : "border-border"
            )}
          >
            <span
              className={cn(
                "flex size-8.5 flex-none items-center justify-center rounded-full",
                sysAudio ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
              )}
            >
              {sysAudio ? (
                <Volume2 className="size-4" strokeWidth={2.25} />
              ) : (
                <Circle className="size-3.5" strokeWidth={2.25} />
              )}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[13.5px] font-bold">System audio</span>
              <span className="truncate text-[11.5px] text-muted-foreground">
                {sysAudio ? "Included where supported" : "Off"}
              </span>
            </div>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-border pt-5">
          <div className="flex items-center gap-2">
            {QUALITIES.map((q) => {
              const active = quality === q;
              return (
                <Button
                  key={q}
                  variant="outline"
                  size="sm"
                  onClick={() => setQuality(q)}
                  className={cn(
                    "h-[34px] rounded-full px-4 text-[12.5px] font-bold",
                    active
                      ? "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background"
                      : "text-muted-foreground"
                  )}
                >
                  {q}
                </Button>
              );
            })}
          </div>
          <div className="flex flex-col items-end gap-2">
            {errorMessage && (
              <span className="text-[12px] font-semibold text-destructive">{errorMessage}</span>
            )}
            <Button
              size="xl"
              onClick={handleStart}
              disabled={starting || micPermission === "requesting" || camPermission === "requesting"}
            >
              <span className="size-2.5 rounded-full bg-current" />
              {starting ? "Starting…" : "Start recording"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
