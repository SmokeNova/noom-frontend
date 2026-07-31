/** Bakes the camera bubble into the recorded video (Loom-style), producing a single
 * composited video track to hand to MediaRecorder. Only used when the presenter has their
 * camera on - the recording is the raw display track otherwise, no canvas involved.
 *
 * Frames are pulled through MediaStreamTrackProcessor (WebCodecs insertable streams)
 * rather than by drawing hidden <video> elements on a requestAnimationFrame /
 * requestVideoFrameCallback loop. Both of those are tied to the page actually rendering:
 * rAF is suspended outright once the tab is backgrounded, and rVFC only fires on
 * *presented* frames, which a backgrounded (or merely invisible) <video> never produces.
 * That's the normal case for a screen recorder - the presenter immediately switches away
 * to whatever they're capturing - and the failure is silent: the canvas is never modified,
 * canvas.captureStream() therefore emits zero frames, and MediaRecorder writes a
 * perfectly valid file containing nothing but audio. MediaStreamTrackProcessor is a plain
 * data pipeline fed by the capture source itself, so it keeps delivering frames no matter
 * what the tab is doing. */

export const BUBBLE_SIZE_FRACTIONS = { sm: 0.16, md: 0.22, lg: 0.3 } as const;
export type BubbleSize = keyof typeof BUBBLE_SIZE_FRACTIONS;

/** Top-left corner of the bubble, normalized 0..1 against the recorded frame. */
export interface BubblePosition {
  x: number;
  y: number;
}

export interface CompositorHandle {
  /** Single composited video track, ready to feed into a MediaRecorder alongside the mixed audio track. */
  stream: MediaStream;
  setBubble: (position: BubblePosition, size: BubbleSize) => void;
  stop: () => void;
}

const TARGET_FPS = 30;
const MIN_COMPOSE_INTERVAL_MS = 1000 / (TARGET_FPS + 2);

/** Structural stand-in for WebCodecs' VideoFrame - it isn't in every TS DOM lib yet, and
 * all we need is its dimensions, its use as a drawImage source, and close(). */
interface FrameLike {
  readonly displayWidth: number;
  readonly displayHeight: number;
  close(): void;
}

type TrackProcessorCtor = new (init: { track: MediaStreamTrack }) => {
  readable: ReadableStream<FrameLike>;
};

function getTrackProcessorCtor(): TrackProcessorCtor | null {
  if (typeof window === "undefined") return null;
  const ctor = (window as unknown as { MediaStreamTrackProcessor?: TrackProcessorCtor })
    .MediaStreamTrackProcessor;
  return typeof ctor === "function" ? ctor : null;
}

export function isCompositingSupported(): boolean {
  return (
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function"
  );
}

/** Fallback frame source for browsers without MediaStreamTrackProcessor. Kept simple on
 * purpose: getDisplayMedia is Chromium-only in practice, and Chromium has had
 * MediaStreamTrackProcessor since 94, so this path is a safety net rather than a
 * first-class one (it inherits the background-tab throttling described above). */
function makeHiddenVideo(stream: MediaStream): HTMLVideoElement {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;
  Object.assign(video.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "2px",
    height: "2px",
    opacity: "0.01",
    pointerEvents: "none",
    zIndex: "-1",
  });
  document.body.appendChild(video);
  void video.play().catch(() => {
    // Muted programmatic playback should always be allowed; if it isn't, the fallback
    // simply keeps compositing the last frame it managed to draw.
  });
  return video;
}

export function createCompositor(opts: {
  displayStream: MediaStream;
  camStream: MediaStream;
  initialPosition: BubblePosition;
  initialSize: BubbleSize;
}): CompositorHandle {
  const displayTrack = opts.displayStream.getVideoTracks()[0];
  const camTrack = opts.camStream.getVideoTracks()[0];
  const settings = displayTrack?.getSettings();
  // H.264 needs even dimensions for 4:2:0 chroma subsampling, and a canvas-sourced track
  // gets none of the fixups Chrome applies to its own capture pipeline.
  const canvasWidth = Math.max(2, Math.floor((settings?.width || 1920) / 2) * 2);
  const canvasHeight = Math.max(2, Math.floor((settings?.height || 1080) / 2) * 2);

  // The composited output frame.
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d", { alpha: false }) as CanvasRenderingContext2D;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Latest screen frame, held separately so a camera frame can trigger a recomposite
  // without the screen going blank. Screen capture only emits a frame when the screen
  // actually changes, so on a static screen the camera is what keeps the output moving.
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = canvasWidth;
  screenCanvas.height = canvasHeight;
  const screenCtx = screenCanvas.getContext("2d", { alpha: false }) as CanvasRenderingContext2D;
  screenCtx.fillStyle = "#000";
  screenCtx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Latest camera frame, pre-cropped to a square. Copying it out immediately means we
  // never hold a VideoFrame from the decoder's pool, which would stall the camera.
  const camCanvas = document.createElement("canvas");
  const camCtx = camCanvas.getContext("2d", { alpha: false }) as CanvasRenderingContext2D;
  let camReady = false;

  let position = opts.initialPosition;
  let size = opts.initialSize;
  let stopped = false;
  let lastComposeAt = 0;

  function compose() {
    if (stopped) return;
    ctx.drawImage(screenCanvas, 0, 0, canvasWidth, canvasHeight);

    if (camReady) {
      const diameter = BUBBLE_SIZE_FRACTIONS[size] * canvasHeight;
      const radius = diameter / 2;
      const cx = position.x * canvasWidth + radius;
      const cy = position.y * canvasHeight + radius;

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();
      // Mirror horizontally to match the live preview (a selfie mirror, not a security camera).
      ctx.translate(cx, cy);
      ctx.scale(-1, 1);
      ctx.translate(-cx, -cy);
      ctx.drawImage(camCanvas, cx - radius, cy - radius, diameter, diameter);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }

    emitFrame();
  }

  /** Both sources push into this; it caps the output at ~30fps so a 60fps camera plus a
   * busy screen don't composite twice as often as anything downstream needs. */
  function requestCompose() {
    if (stopped) return;
    const now = performance.now();
    if (now - lastComposeAt < MIN_COMPOSE_INTERVAL_MS) return;
    lastComposeAt = now;
    compose();
  }

  // captureStream(0) means "only produce a frame when I say so", tying output frames
  // exactly to our composites instead of to an internal timer that may be throttled
  // alongside the rest of a backgrounded tab.
  type ManualTrack = MediaStreamTrack & { requestFrame?: () => void };
  let canvasStream = canvas.captureStream(0);
  let manualTrack = canvasStream.getVideoTracks()[0] as ManualTrack | undefined;
  if (typeof manualTrack?.requestFrame !== "function") {
    canvasStream.getTracks().forEach((t) => t.stop());
    canvasStream = canvas.captureStream(TARGET_FPS);
    manualTrack = undefined;
  }
  function emitFrame() {
    manualTrack?.requestFrame?.();
  }

  const readers: { cancel(): Promise<void> }[] = [];
  const fallbackVideos: HTMLVideoElement[] = [];
  let fallbackIntervalId: number | null = null;

  const ProcessorCtor = getTrackProcessorCtor();
  const usingProcessor = !!ProcessorCtor && !!displayTrack && !!camTrack;

  if (usingProcessor) {
    const pump = async (track: MediaStreamTrack, onFrame: (frame: FrameLike) => void) => {
      const reader = new ProcessorCtor!({ track }).readable.getReader();
      readers.push(reader);
      try {
        while (!stopped) {
          const { value, done } = await reader.read();
          if (done || !value) break;
          try {
            onFrame(value);
          } finally {
            value.close();
          }
          requestCompose();
        }
      } catch {
        // The track ended (source stopped, device unplugged) - whatever was composited so
        // far stays on the canvas, and stop() tears the rest down.
      }
    };

    void pump(displayTrack, (frame) => {
      screenCtx.drawImage(frame as unknown as CanvasImageSource, 0, 0, canvasWidth, canvasHeight);
    });

    void pump(camTrack, (frame) => {
      const vw = frame.displayWidth;
      const vh = frame.displayHeight;
      const side = Math.min(vw, vh) || 1;
      if (camCanvas.width !== side) {
        camCanvas.width = side;
        camCanvas.height = side;
      }
      camCtx.drawImage(
        frame as unknown as CanvasImageSource,
        (vw - side) / 2,
        (vh - side) / 2,
        side,
        side,
        0,
        0,
        side,
        side
      );
      camReady = true;
    });
  } else {
    const displayVideo = makeHiddenVideo(opts.displayStream);
    const camVideo = makeHiddenVideo(opts.camStream);
    fallbackVideos.push(displayVideo, camVideo);
    fallbackIntervalId = window.setInterval(() => {
      if (displayVideo.readyState >= 2) {
        screenCtx.drawImage(displayVideo, 0, 0, canvasWidth, canvasHeight);
      }
      if (camVideo.readyState >= 2) {
        const vw = camVideo.videoWidth;
        const vh = camVideo.videoHeight;
        const side = Math.min(vw, vh) || 1;
        if (camCanvas.width !== side) {
          camCanvas.width = side;
          camCanvas.height = side;
        }
        camCtx.drawImage(camVideo, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, side, side);
        camReady = true;
      }
      requestCompose();
    }, 1000 / TARGET_FPS);
  }

  // Seed the track with a valid first frame so MediaRecorder has video from the very start,
  // before any source has delivered anything.
  compose();

  return {
    stream: canvasStream,
    setBubble: (nextPosition, nextSize) => {
      position = nextPosition;
      size = nextSize;
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      if (fallbackIntervalId !== null) window.clearInterval(fallbackIntervalId);
      readers.forEach((r) => void r.cancel().catch(() => {}));
      canvasStream.getTracks().forEach((t) => t.stop());
      fallbackVideos.forEach((v) => {
        v.pause();
        v.srcObject = null;
        v.remove();
      });
    },
  };
}

export function defaultBubblePosition(size: BubbleSize): BubblePosition {
  const margin = 0.03;
  const heightFrac = BUBBLE_SIZE_FRACTIONS[size];
  return { x: margin, y: 1 - margin - heightFrac };
}
