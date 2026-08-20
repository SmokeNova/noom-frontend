"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  FILTER_OPTIONS,
  SORT_OPTIONS,
  type LibraryFilter,
  type LibrarySort,
} from "@/lib/library-filters";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 350;

export function LibraryControls({ counts }: { counts: Record<LibraryFilter, number> }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const filter = (searchParams.get("filter") as LibraryFilter | null) ?? "all";
  const sort = (searchParams.get("sort") as LibrarySort | null) ?? "newest";
  const view = searchParams.get("view") === "list" ? "list" : "grid";
  const transcriptOnly = searchParams.get("hasTranscript") === "true";
  const [draft, setDraft] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);

  if (query !== lastQuery) {
    setLastQuery(query);
    setDraft(query);
  }

  useEffect(() => {
    if (draft === query) return;
    const timer = setTimeout(() => updateParams({ q: draft || null }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, query]);

  function updateParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-background/55 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((option) => {
          const active = filter === option.id;
          return (
            <Button
              key={option.id}
              variant="outline"
              size="sm"
              onClick={() => updateParams({ filter: option.id === "all" ? null : option.id })}
              className={cn(
                "h-[34px] gap-2 rounded-full px-3.5 text-[13px]",
                active
                  ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {option.label}
              <span className={cn("font-mono text-[10.5px]", active ? "opacity-80" : "opacity-60")}>
                {counts[option.id]}
              </span>
            </Button>
          );
        })}

        <Button
          variant="outline"
          size="sm"
          aria-pressed={transcriptOnly}
          onClick={() => updateParams({ hasTranscript: transcriptOnly ? null : "true" })}
          className={cn(
            "h-[34px] gap-1.5 rounded-full px-3.5 text-[13px]",
            transcriptOnly
              ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
              : "text-muted-foreground",
          )}
        >
          <Sparkles className="size-3.5" strokeWidth={2.25} />
          Transcript
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label className="relative min-w-0 flex-1 sm:min-w-[280px]">
          <span className="sr-only">Search titles and transcripts</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2.25} />
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search titles and transcripts"
            className="h-[42px] rounded-full bg-card pr-4 pl-10"
          />
        </label>

        <Select
          value={sort}
          items={SORT_OPTIONS.map((option) => ({ value: option.id, label: option.label }))}
          onValueChange={(value) => updateParams({ sort: String(value) === "newest" ? null : String(value) })}
        >
          <SelectTrigger aria-label="Sort videos" className="h-[42px] flex-none rounded-full px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex flex-none gap-[3px] rounded-full bg-muted p-[3px]">
          {(["grid", "list"] as const).map((mode) => {
            const Icon = mode === "grid" ? LayoutGrid : List;
            return (
              <Button
                key={mode}
                variant="ghost"
                onClick={() => updateParams({ view: mode === "grid" ? null : "list" })}
                className={cn(
                  "h-9 rounded-full px-3.5",
                  view === mode ? "bg-card shadow-sm hover:bg-card" : "text-muted-foreground",
                )}
                title={`${mode === "grid" ? "Grid" : "List"} view`}
                aria-label={`${mode === "grid" ? "Grid" : "List"} view`}
              >
                <Icon className="size-4" strokeWidth={2.25} />
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
