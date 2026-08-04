import Link from "next/link";
import { VideoThumb } from "./video-thumb";
import { PrivacyBadge } from "./privacy-badge";
import { VideoStatusBadge } from "./video-status-badge";
import type { Video } from "@/lib/types";

export function VideoListRow({ video }: { video: Video }) {
  return (
    <Link
      href={`/library/${video.id}`}
      className="grid grid-cols-[72px_1fr] items-center gap-4 border-b border-border px-4 py-3 last:border-b-0 hover:bg-muted sm:grid-cols-[88px_1fr_130px_110px_110px] sm:px-5"
    >
      <VideoThumb
        code={video.code}
        src={video.thumbnailUrl}
        alt={video.title}
        className="aspect-video rounded-[10px]"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[14.5px] font-bold">{video.title}</span>
          <VideoStatusBadge status={video.status} />
        </span>
        <span className="font-mono text-[11.5px] text-muted-foreground">
          {video.durationLabel}
        </span>
      </div>
      <span className="hidden justify-self-start sm:block">
        <PrivacyBadge privacy={video.privacy} />
      </span>
      <span className="hidden font-mono text-[12.5px] text-muted-foreground sm:block">
        {video.views}
      </span>
      <span className="hidden font-mono text-[12.5px] text-muted-foreground sm:block">
        {video.createdAtLabel}
      </span>
    </Link>
  );
}
