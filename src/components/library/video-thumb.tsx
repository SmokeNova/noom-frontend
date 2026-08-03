import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A video's poster frame, or the prototype's placeholder when there isn't one.
 *
 * `<img>` rather than `next/image`: the URL is a presigned GET at a storage host
 * that rotates, so it can be neither allow-listed in `next.config` nor usefully
 * cached by the optimizer — and routing every thumbnail through Vercel's image
 * optimizer would spend a metered free-tier resource to re-encode a JPEG we
 * already sized at 640px when we made it.
 */
export function VideoThumb({
  code,
  src,
  alt,
  className,
  showPlay = false,
}: {
  /** Shown when there is no poster, so the tile is never blank. */
  code: string;
  src?: string | null;
  alt?: string;
  className?: string;
  showPlay?: boolean;
}) {
  return (
    <div
      className={cn(
        "bg-scan relative flex items-center justify-center overflow-hidden bg-muted",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- see the note above
        <img src={src} alt={alt ?? ""} className="size-full object-cover" loading="lazy" />
      ) : (
        <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          {code}
        </span>
      )}
      {showPlay && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/10">
          <div className="flex size-11 items-center justify-center rounded-full bg-white/90 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            <Play className="ml-0.5 size-4.5 fill-current text-black" />
          </div>
        </div>
      )}
    </div>
  );
}
