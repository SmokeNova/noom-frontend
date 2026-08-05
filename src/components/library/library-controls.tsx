"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, LayoutGrid, List, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type LibraryFilter,
  type LibrarySort,
} from "@/lib/library-filters";

/**
 * How long the search box waits before putting the term in the URL.
 *
 * The search is a server round trip now that it reaches transcripts, so a
 * navigation per keystroke would be a request per keystroke — against a
 * database billed by the minute it is awake (§2.3) and a free instance with 0.1
 * CPU. 350 ms is under the threshold where typing feels laggy and well over the
 * gap between keystrokes.
 */
const SEARCH_DEBOUNCE_MS = 350;

export function LibraryControls() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const filter = (searchParams.get("filter") as LibraryFilter | null) ?? "all";
  const sort = (searchParams.get("sort") as LibrarySort | null) ?? "newest";
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const transcriptOnly = searchParams.get("hasTranscript") === "true";

  /**
   * The input is controlled locally and only *reconciled* with the URL, so the
   * debounce cannot swallow a keystroke: typing updates this immediately and
   * the navigation follows. The effect below re-syncs when the URL changes for
   * a reason other than typing — a back button, or a folder link that drops the
   * search term.
   */
  const [draft, setDraft] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);

  /**
   * Adjusting state *during render* rather than in an effect — React's own
   * recipe for "reset some state when a prop changes". An effect would work and
   * would also render once with the stale value first, which here means the box
   * visibly showing the old search term for a frame after a back button.
   */
  if (query !== lastQuery) {
    setLastQuery(query);
    setDraft(query);
  }

  useEffect(() => {
    if (draft === query) return;
    const timer = setTimeout(() => updateParams({ q: draft || null }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // `updateParams` closes over the current params; re-creating it on every
    // render would restart the timer and the debounce would never fire.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, query]);

  function updateParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <div className="flex h-[42px] min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-background px-4 sm:min-w-[260px] sm:flex-none">
          <Search className="size-4 flex-none text-muted-foreground" strokeWidth={2.25} />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Search titles and transcripts"
            aria-label="Search titles and transcripts"
            className="w-full flex-1 border-none bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
          />
        </div>
        {/*
          A `<Select>` rather than four more pills: sort and visibility are
          different questions, and a row of eight pills makes them look like one.
        */}
        <Select
          value={sort}
          items={SORT_OPTIONS.map((option) => ({ value: option.id, label: option.label }))}
          onValueChange={(value) =>
            updateParams({ sort: String(value) === "newest" ? null : String(value) })
          }
        >
          <SelectTrigger aria-label="Sort" className="h-[42px] flex-none rounded-full px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-none gap-[3px] rounded-full bg-muted p-[3px]">
          <Button
            variant="ghost"
            onClick={() => updateParams({ view: null })}
            className={cn(
              "h-9 rounded-full px-3.5 text-[13px] font-bold",
              view === "grid" ? "bg-card text-foreground shadow-sm hover:bg-card" : "text-muted-foreground"
            )}
            title="Grid view"
            aria-label="Grid view"
          >
            <LayoutGrid className="size-4" strokeWidth={2.25} />
          </Button>
          <Button
            variant="ghost"
            onClick={() => updateParams({ view: "list" })}
            className={cn(
              "h-9 rounded-full px-3.5 text-[13px] font-bold",
              view === "list" ? "bg-card text-foreground shadow-sm hover:bg-card" : "text-muted-foreground"
            )}
            title="List view"
            aria-label="List view"
          >
            <List className="size-4" strokeWidth={2.25} />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <Button
              key={opt.id}
              variant="outline"
              size="sm"
              onClick={() => updateParams({ filter: opt.id === "all" ? null : opt.id })}
              /**
               * The selected pill is the accent colour, not `foreground`.
               * Hard-coding it to black/white made this the one active state in
               * the app that ignored the Settings page's primary-colour control
               * — the sidebar, the tabs and the reaction pills all follow it.
               *
               * `hover:` is overridden alongside `bg-`: the `outline` variant's
               * own hover would otherwise repaint the selected pill grey the
               * moment the pointer touched it (`AGENTS.md`).
               */
              className={cn(
                "h-[34px] rounded-full px-3.5 text-[13px] font-bold",
                active
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  : "text-muted-foreground"
              )}
            >
              {opt.label}
            </Button>
          );
        })}

        {/*
          §13.2's "has transcript" filter, set apart from the visibility pills
          because it answers a different question — those are mutually exclusive
          and this one is a toggle on top of whichever is active.
        */}
        <Button
          variant="outline"
          size="sm"
          aria-pressed={transcriptOnly}
          onClick={() => updateParams({ hasTranscript: transcriptOnly ? null : "true" })}
          className={cn(
            "ml-1 h-[34px] gap-1.5 rounded-full px-3.5 text-[13px] font-bold",
            transcriptOnly
              ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
              : "text-muted-foreground",
          )}
        >
          <Sparkles className="size-3.5" strokeWidth={2.25} />
          Has transcript
        </Button>
      </div>
    </div>
  );
}
