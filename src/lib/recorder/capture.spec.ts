import { afterEach, describe, expect, it, vi } from "vitest";
import { getDisplayCapture, RECORDING } from "./capture";

describe("getDisplayCapture", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("requests a capture capped at 720p", async () => {
    const getDisplayMedia = vi.fn().mockResolvedValue({
      getAudioTracks: () => [],
      getVideoTracks: () => [
        { getSettings: () => ({ displaySurface: "monitor" }) },
      ],
    } as unknown as MediaStream);

    vi.stubGlobal("navigator", { mediaDevices: { getDisplayMedia } });

    await getDisplayCapture({ source: "screen", systemAudio: false });

    expect(getDisplayMedia).toHaveBeenCalledWith(
      expect.objectContaining({
        video: expect.objectContaining({
          width: { ideal: RECORDING.video.width, max: RECORDING.video.width },
          height: { ideal: RECORDING.video.height, max: RECORDING.video.height },
          frameRate: {
            ideal: RECORDING.video.frameRate,
            max: RECORDING.video.frameRate,
          },
          resizeMode: "crop-and-scale",
        }),
      }),
    );
  });
});
