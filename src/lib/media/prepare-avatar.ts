"use client";

/**
 * Turning whatever somebody picked from their computer into the one shape the
 * API stores.
 *
 * **The re-encode is the feature, not an optimisation.** A profile picture
 * arrives as a 4000 × 3000 phone photo in portrait with 11 MB of JPEG behind it,
 * and it is rendered as a small circle in the app header. Uploading the original
 * would spend the storage budget the whole project is built around protecting,
 * hand the bucket an object with EXIF (which carries GPS on a phone photo),
 * and still need cropping somewhere. Doing it here means the bytes that leave
 * this tab are a square, centre-cropped, ~60 KB JPEG with no metadata — one
 * canvas draw, and every downstream problem is gone before it starts.
 *
 * Mirrors `AVATAR` in the API's `common/constants/quotas.ts`. The two are the
 * price of two repositories; the server enforces `maxBytes` regardless of what
 * this file does, because a client-side check is UX and a server-side one is the
 * control (§14.1).
 */
export const AVATAR = {
  /** The square we encode to. 2× a 256 px render on a retina panel. */
  size: 512,
  /**
   * Refused before anything is uploaded. Not a storage rule — a quality one:
   * blowing a 64 px image up into a 512 px circle looks like a mistake, and
   * saying so at the file picker is kinder than after a round trip.
   */
  minSourceSize: 240,
  quality: 0.85,
  /** The API's ceiling. Nothing this file produces comes close to it. */
  maxBytes: 2 * 1024 * 1024,
  /** What the picker accepts. The server's allow-list is the narrower one. */
  accept: "image/jpeg,image/png,image/webp,image/gif,image/avif",
  /**
   * A bound on what we will *decode*, which is a different concern from what we
   * will upload. Decoding is what allocates a width × height × 4 buffer in this
   * tab, so a deliberately enormous image is a way to crash it — and the file
   * that produces our 60 KB output could otherwise be any size at all.
   */
  maxSourceBytes: 25 * 1024 * 1024,
} as const;

export type PrepareAvatarError =
  | "not_an_image"
  | "source_too_large"
  | "too_small"
  | "decode_failed"
  | "encode_failed";

export class AvatarError extends Error {
  constructor(readonly code: PrepareAvatarError, message: string) {
    super(message);
    this.name = "AvatarError";
  }
}

export const AVATAR_ERROR_MESSAGE: Record<PrepareAvatarError, string> = {
  not_an_image: "That file isn’t an image.",
  source_too_large: "That image is too large to open. Pick one under 25 MB.",
  too_small: `That image is smaller than ${AVATAR.minSourceSize}×${AVATAR.minSourceSize}. Pick a larger one.`,
  decode_failed: "That image couldn’t be opened. It may be damaged, or in a format this browser doesn’t read.",
  encode_failed: "That image couldn’t be processed. Try a different one.",
};

export interface PreparedAvatar {
  blob: Blob;
  contentType: "image/jpeg";
  /** For the preview, and revoked by the caller when it is done. */
  previewUrl: string;
}

/**
 * Decodes `file`, centre-crops it to a square and re-encodes it as JPEG.
 *
 * `createImageBitmap` rather than an `<img>` with an object URL: it decodes off
 * the main thread, it does not need the element to be in the document, and it
 * honours EXIF orientation when asked — which is what stops a photo taken in
 * portrait arriving on its side, the single most common way avatar uploads look
 * broken.
 */
export async function prepareAvatar(file: File): Promise<PreparedAvatar> {
  if (!file.type.startsWith("image/")) {
    throw new AvatarError("not_an_image", AVATAR_ERROR_MESSAGE.not_an_image);
  }
  if (file.size > AVATAR.maxSourceBytes) {
    throw new AvatarError("source_too_large", AVATAR_ERROR_MESSAGE.source_too_large);
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new AvatarError("decode_failed", AVATAR_ERROR_MESSAGE.decode_failed);
  }

  try {
    if (Math.min(bitmap.width, bitmap.height) < AVATAR.minSourceSize) {
      throw new AvatarError("too_small", AVATAR_ERROR_MESSAGE.too_small);
    }

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR.size;
    canvas.height = AVATAR.size;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new AvatarError("encode_failed", AVATAR_ERROR_MESSAGE.encode_failed);

    /**
     * A white base, because the output is JPEG and JPEG has no alpha: a PNG with
     * a transparent background would otherwise composite onto whatever the
     * canvas initialised to, which is black. A face on a black square is a
     * strange thing to have uploaded on someone's behalf.
     */
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, AVATAR.size, AVATAR.size);
    ctx.imageSmoothingQuality = "high";

    // Centre crop: take the largest square the source contains, then scale it.
    const side = Math.min(bitmap.width, bitmap.height);
    ctx.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      AVATAR.size,
      AVATAR.size,
    );

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", AVATAR.quality),
    );
    if (!blob) throw new AvatarError("encode_failed", AVATAR_ERROR_MESSAGE.encode_failed);

    return { blob, contentType: "image/jpeg", previewUrl: URL.createObjectURL(blob) };
  } finally {
    // The decoded bitmap can be tens of megabytes and is not collected promptly.
    bitmap.close();
  }
}
