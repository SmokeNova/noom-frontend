"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppWindow, Globe, Mic, MicOff, Monitor } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useIsClient } from "@/hooks/use-is-client";
import {
  CaptureError,
  getDisplayCapture,
  getMicStream,
  isCaptureSupported,
  listMicrophones,
  stopStream,
} from "@/lib/recorder/capture";
import {
  useRecorderStore,
  type RecordingQuality,
  type RecordingSource,
} from "@/lib/stores/recorder-store";
import { useRecordingDefaultsStore } from "@/lib/stores/recording-defaults-store";
import { reportError } from "@/lib/observability/report-error";

const SOURCES: {
  value: RecordingSource;
  label: string;
  icon: typeof Monitor;
}[] = [
  { value: "screen", label: "Full screen", icon: Monitor },
  { value: "tab", label: "Browser tab", icon: Globe },
  { value: "window", label: "App window", icon: AppWindow },
];

/**
 * 720p and 1080p, and no 4K.
 *
 * A five-minute take is capped at 150 MB by `maxVideoBytes`, and the bitrate is
 * fixed at 2.5 Mbps regardless of resolution — so asking for 3840×2160 never
 * bought more detail, it spent the same bits over four times the pixels and
 * gave back a softer picture along with four times the encode cost on the one
 * machine that cannot afford it, the user's. A menu item that can only make the
 * result worse is not a choice.
 */
const QUALITIES: { value: RecordingQuality; label: string }[] = [
  { value: "720p", label: "720p" },
  { value: "1080p", label: "1080p" },
];

/** Sentinel for "microphone on, but we don't know (or don't need) a specific device" -
 * the browser picks its own default until a grant tells us which one it actually chose. */
const MIC_DEFAULT = "default";
const MIC_OFF = "off";

const TRIGGER_CLASS =
  "h-10 w-full rounded-full px-3.5 text-[13px] font-semibold data-[size=default]:h-10";

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-border py-3 first:border-t-0 first:pt-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13.5px] font-bold">{label}</span>
        {hint && (
          <span className="text-wrap-pretty text-[11.5px] text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
      <div className="flex w-[176px] flex-none justify-end">{children}</div>
    </div>
  );
}

export function NewRecordingDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const mounted = useIsClient();
  const micOnByDefault = useRecordingDefaultsStore((s) => s.micOn);

  const source = useRecorderStore((s) => s.source);
  const setSource = useRecorderStore((s) => s.setSource);
  const mic = useRecorderStore((s) => s.mic);
  const sysAudio = useRecorderStore((s) => s.sysAudio);
  const setSysAudio = useRecorderStore((s) => s.setSysAudio);
  const quality = useRecorderStore((s) => s.quality);
  const setQuality = useRecorderStore((s) => s.setQuality);
  const micPermission = useRecorderStore((s) => s.micPermission);
  const micDevices = useRecorderStore((s) => s.micDevices);
  const micDeviceId = useRecorderStore((s) => s.micDeviceId);
  const micStream = useRecorderStore((s) => s.micStream);
  const errorMessage = useRecorderStore((s) => s.errorMessage);
  const setErrorMessage = useRecorderStore((s) => s.setErrorMessage);

  const [starting, setStarting] = useState(false);
  const supported = mounted && isCaptureSupported();

  // Align the mic toggle with Settings > Recording defaults each time the dialog is
  // reopened, so the panel is a real default rather than a one-shot seed.
  useEffect(() => {
    if (!open) return;
    useRecorderStore.getState().setMic(micOnByDefault);
  }, [open, micOnByDefault]);

  const requestMic = useCallback(async () => {
    // Re-check against live state, not the calling effect's render closure: the
    // defaults-seeding effect runs in the same commit and may already have turned the mic
    // off, which would make this request stale before it is even issued.
    const start = useRecorderStore.getState();
    if (!start.mic || start.micStream || start.micPermission !== "idle") return;
    const requestedId = start.micDeviceId;
    start.setMicPermission("requesting");
    try {
      const stream = await getMicStream(requestedId);
      // Discard a stale grant if the user turned the mic off or switched device while
      // this request was in flight - and hand the permission state back to "idle", or the
      // next legitimate request is blocked by a "requesting" that never resolves.
      const cur = useRecorderStore.getState();
      if (!cur.mic || cur.micDeviceId !== requestedId) {
        stopStream(stream);
        if (cur.micPermission === "requesting") cur.setMicPermission("idle");
        return;
      }
      cur.setMicStream(stream);
      cur.setMicPermission("granted");
      let mics: MediaDeviceInfo[];
      try {
        mics = await listMicrophones();
      } catch (error) {
        // The granted stream still works. Device labels are a convenience, so
        // an enumeration failure must not turn a valid grant into "denied".
        reportError(error, {
          feature: "recorder",
          operation: "list_microphones",
          level: "warning",
        });
        return;
      }
      cur.setMicDevices(mics);
      // Without a deviceId constraint the browser picks its own default, which isn't
      // necessarily mics[0]. Seed it from the track we actually got so the dropdown can't
      // name a different mic than the one being recorded.
      const grantedId = stream.getAudioTracks()[0]?.getSettings().deviceId;
      if (
        grantedId &&
        grantedId !== requestedId &&
        mics.some((d) => d.deviceId === grantedId)
      ) {
        cur.setMicDeviceId(grantedId);
      }
    } catch (error) {
      if (!(error instanceof CaptureError) || error.kind === "other") {
        reportError(error, {
          feature: "recorder",
          operation: "request_microphone",
          level: "warning",
        });
      }
      useRecorderStore.getState().setMicPermission("denied");
    }
  }, []);

  useEffect(() => {
    if (!open || !supported) return;
    if (mic && !micStream && micPermission === "idle") void requestMic();
  }, [open, supported, mic, micStream, micPermission, requestMic]);

  function handleMicChange(next: string) {
    const s = useRecorderStore.getState();
    if (next === MIC_OFF) {
      s.setMic(false);
      return;
    }
    if (next !== MIC_DEFAULT && next !== s.micDeviceId) {
      // Release the device we're switching away from, or its in-use indicator lingers.
      stopStream(s.micStream);
      s.setMicStream(null);
      s.setMicPermission("idle");
      s.setMicDeviceId(next);
    }
    s.setMic(true);
  }

  /** Dismissing the dialog without starting must hand the mic back to the OS. */
  function handleOpenChange(next: boolean) {
    if (!next) {
      const s = useRecorderStore.getState();
      stopStream(s.micStream);
      s.setMicStream(null);
      s.setMicPermission("idle");
      s.setErrorMessage(null);
      setStarting(false);
    }
    onOpenChange(next);
  }

  async function handleStart() {
    setErrorMessage(null);
    setStarting(true);
    try {
      const { stream, resolvedSurface, gotSystemAudio } =
        await getDisplayCapture({
          source,
          quality,
          systemAudio: sysAudio,
        });
      const s = useRecorderStore.getState();
      /**
       * A finished take still in the store means this is "Record again", pressed
       * from `/record/processing`. That is the one place a new recording has to
       * move the user: the old preview would otherwise stay on screen, under a
       * banner recording something else. Everywhere else, setting
       * `displayStream` is the whole of starting — the banner in the root layout
       * is watching for it, and the user stays on the page they pressed the
       * button from, which is usually the one they are about to record.
       */
      const replacingPreviousTake = s.recordedBlob !== null;

      s.setDisplayStream(stream);
      s.setResolvedSource(resolvedSurface);
      s.setGotSystemAudio(gotSystemAudio);
      // Close without handleOpenChange: the mic stream is the recording's, not the
      // dialog's, from here on.
      setStarting(false);
      onOpenChange(false);

      if (replacingPreviousTake) {
        router.push("/library");
        // Dropped only after the navigation is queued, and dropped at all
        // because it is the largest thing this store holds — up to ~100 MB of
        // a take the user has just chosen to replace.
        s.setRecordedResult(null, null, 0);
      }
    } catch (err) {
      if (!(err instanceof CaptureError) || err.kind === "other") {
        reportError(err, { feature: "recorder", operation: "start_capture" });
      }
      setErrorMessage(
        err instanceof CaptureError && err.kind === "cancelled"
          ? "Screen sharing was cancelled. Pick a source and try again."
          : "Couldn't start screen recording. Try again.",
      );
      setStarting(false);
    }
  }

  const micItems = [
    { value: MIC_OFF, label: "Off" },
    ...(micDevices.length > 0
      ? micDevices.map((d, i) => ({
          value: d.deviceId,
          label: d.label || `Microphone ${i + 1}`,
        }))
      : [{ value: MIC_DEFAULT, label: "System default" }]),
  ];
  const micValue = !mic ? MIC_OFF : (micDeviceId ?? MIC_DEFAULT);
  const micHint = !mic
    ? "Microphone off"
    : micPermission === "requesting"
      ? "Requesting access…"
      : micPermission === "denied"
        ? "Allow microphone access in your browser settings."
        : "Included in the recording";

  const SourceIcon = SOURCES.find((s) => s.value === source)?.icon ?? Monitor;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[440px] gap-0 rounded-3xl p-6">
        {/* Everything scrolls: the four setting rows plus a permission notice
            overflow a short laptop window in landscape. */}
        <DialogBody className="gap-5">
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-[21px] font-extrabold tracking-tight">
              New recording
            </DialogTitle>
            <DialogDescription className="text-[13px]">
              {supported
                ? "Choose what to capture, then start. You can pause at any time."
                : "Screen recording isn't supported here."}
            </DialogDescription>
          </div>

          {!supported ? (
            <>
              <p className="text-[13px] text-muted-foreground text-wrap-pretty">
                Use a desktop version of Chrome or Edge to record your screen.
              </p>
              <Button size="lg" onClick={() => handleOpenChange(false)}>
                Got it
              </Button>
            </>
          ) : (
            <>
              <div className="flex flex-col">
                <SettingRow
                  label="Capture"
                  hint="You'll choose the exact source in your browser."
                >
                  <Select
                    items={SOURCES}
                    value={source}
                    onValueChange={(next) => setSource(next as RecordingSource)}
                  >
                    <SelectTrigger
                      aria-label="What to capture"
                      className={TRIGGER_CLASS}
                    >
                      <SourceIcon
                        className="size-4 text-muted-foreground"
                        strokeWidth={2.25}
                      />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SOURCES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SettingRow>

                <SettingRow label="Microphone" hint={micHint}>
                  <Select
                    items={micItems}
                    value={micValue}
                    onValueChange={(next) => handleMicChange(String(next))}
                  >
                    <SelectTrigger
                      aria-label="Microphone"
                      className={TRIGGER_CLASS}
                    >
                      {mic ? (
                        <Mic
                          className="size-4 text-muted-foreground"
                          strokeWidth={2.25}
                        />
                      ) : (
                        <MicOff
                          className="size-4 text-muted-foreground"
                          strokeWidth={2.25}
                        />
                      )}
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {micItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SettingRow>

                <SettingRow
                  label="System audio"
                  hint="Also select “Share audio” in the browser picker."
                >
                  <Switch
                    checked={sysAudio}
                    onCheckedChange={setSysAudio}
                    aria-label="Include system audio"
                  />
                </SettingRow>

                <SettingRow label="Quality" hint="Higher means a bigger file.">
                  <Select
                    items={QUALITIES}
                    value={quality}
                    onValueChange={(next) =>
                      setQuality(next as RecordingQuality)
                    }
                  >
                    <SelectTrigger
                      aria-label="Recording quality"
                      className={TRIGGER_CLASS}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QUALITIES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </SettingRow>
              </div>

              {errorMessage && (
                <span className="text-[12px] font-semibold text-destructive">
                  {errorMessage}
                </span>
              )}

              <div className="flex gap-2.5">
                <Button
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="lg"
                  className="flex-1 gap-2"
                  onClick={handleStart}
                  disabled={starting || micPermission === "requesting"}
                >
                  <span className="size-2.5 rounded-full bg-current" />
                  {starting ? "Starting…" : "Start recording"}
                </Button>
              </div>
            </>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
