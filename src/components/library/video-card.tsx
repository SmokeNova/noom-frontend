import Link from "next/link";
import { VideoThumb } from "./video-thumb";
import { PrivacyBadge } from "./privacy-badge";
import { VideoStatusBadge } from "./video-status-badge";
import type { Video } from "@/lib/types";

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link
      href={`/library/${video.id}`}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-card p-3 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-22px_rgba(10,10,20,0.45)]"
    >
      <div className="relative">
        <VideoThumb
          code={video.code}
          src={video.thumbnailUrl}
          alt={video.title}
          showPlay
          className="aspect-video rounded-xl"
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2">
          <div className="flex items-start justify-between gap-2">
            <PrivacyBadge privacy={video.privacy} />
            <VideoStatusBadge status={video.status} />
          </div>
          <span className="self-end rounded-full bg-black/80 px-2.5 py-1 font-mono text-[11px] text-white">
            {video.durationLabel}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 px-1 pb-1">
        <span className="line-clamp-2 text-[15px] leading-snug font-bold tracking-tight text-wrap-pretty">
          {video.title}
        </span>
        <span className="font-mono text-[12px] text-muted-foreground">
          {video.createdAtLabel} · {video.views} views
        </span>
      </div>
    </Link>
  );
}
