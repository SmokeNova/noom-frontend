"use client";

import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { videosApi, type ApiAnalytics } from "@/lib/api/client";
import { queryKeys } from "@/lib/queries/keys";
import { formatClockMs, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * What the owner sees (§11.3).
 *
 * The named-viewer list is the feature that makes Loom useful at work — knowing
 * *who* watched, not just how many — so it is built properly rather than as a
 * number. Anonymous viewers roll up into a count and stay that way: there is
 * deliberately no path from an `anonId` back to a person, and adding one would
 * turn an analytics panel into surveillance of people who never signed in.
 *
 * Client-fetched rather than server-rendered because it is behind a disclosure
 * on a page that is otherwise about the video. Somebody who never opens it
 * should not pay for the query.
 */
export function AnalyticsPanel({ videoId }: { videoId: string }) {
  const { data, isPending, isError } = useQuery({
    queryKey: queryKeys.analytics(videoId),
    queryFn: () => videosApi.analytics(videoId),
  });

  if (isPending) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <span className="text-[12.5px] text-muted-foreground">Couldn&apos;t load analytics.</span>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="Plays" value={String(data.viewCount)} />
        <Stat label="Viewers" value={String(data.uniqueViewCount)} />
        <Stat label="Average watched" value={percent(data.averageWatchThrough)} />
        <Stat label="Completion rate" value={percent(data.completionRate)} />
      </div>

      {/* An all-zero curve renders as an empty band with an axis under it,
          which reads as a chart that failed rather than a video nobody has
          watched — the "who watched" section below already says that in words. */}
      {data.retention.some((count) => count > 0) && <RetentionChart retention={data.retention} />}

      <div className="flex flex-col gap-2.5">
        <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Who watched
        </span>

        {data.namedViewers.length === 0 && data.anonymousViewers === 0 && (
          <span className="text-[13px] text-muted-foreground">
            Nobody has watched this yet. Your own views aren&apos;t counted.
          </span>
        )}

        {data.namedViewers.map((viewer) => (
          <div key={viewer.userId} className="flex items-center gap-3">
            <div className="flex size-8 flex-none items-center justify-center rounded-full border border-border bg-muted text-[11px] font-extrabold">
              {viewer.initials}
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13.5px] font-bold">{viewer.name}</span>
              <span className="font-mono text-[11.5px] text-muted-foreground">
                reached {formatClockMs(viewer.maxPositionMs)} ·{" "}
                {formatRelativeTime(viewer.lastSeenAt)}
              </span>
            </div>
            {viewer.completed && (
              <span className="flex-none rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary">
                Finished
              </span>
            )}
          </div>
        ))}

        {data.anonymousViewers > 0 && (
          <div className="flex items-center gap-3">
            <div className="flex size-8 flex-none items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
              <Users className="size-3.5" strokeWidth={2.25} />
            </div>
            <span className="text-[13px] text-muted-foreground">
              {data.anonymousViewers}{" "}
              {data.anonymousViewers === 1 ? "anonymous viewer" : "anonymous viewers"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-2xl border border-border bg-background px-3.5 py-3">
      <span className="text-[19px] font-extrabold tracking-tight tabular-nums">{value}</span>
      <span className="font-mono text-[10.5px] tracking-[0.1em] text-muted-foreground uppercase">
        {label}
      </span>
    </div>
  );
}

/**
 * A retention curve: how many viewers were still watching at each twentieth of
 * the video. Each bar is "reached at least this far", so it only ever slopes
 * down — a histogram of where people *stopped* would be spikier and much easier
 * to misread.
 */
function RetentionChart({ retention }: { retention: ApiAnalytics["retention"] }) {
  const peak = Math.max(...retention, 1);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
        Still watching
      </span>
      <div className="flex h-16 items-end gap-[3px]" role="img" aria-label="Viewer retention across the video">
        {retention.map((count, i) => (
          <div
            key={i}
            title={`${Math.round(((i + 1) / retention.length) * 100)}% in — ${count} viewer${count === 1 ? "" : "s"}`}
            className={cn(
              "flex-1 rounded-t-[3px] bg-primary/70",
              count === 0 && "bg-muted",
            )}
            // A floor of 2px so an empty bucket is visibly a bucket rather than
            // a gap in the chart.
            style={{ height: `${Math.max(2, (count / peak) * 100)}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>start</span>
        <span>end</span>
      </div>
    </div>
  );
}

function percent(value: number | null): string {
  return value === null ? "—" : `${Math.round(value * 100)}%`;
}
