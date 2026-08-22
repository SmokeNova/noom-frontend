"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FILTER_OPTIONS,
  isLibraryFilter,
  isLibrarySort,
  SORT_OPTIONS,
  type LibraryFilter,
} from "@/lib/library-filters";

const SEARCH_DEBOUNCE_MS = 350;

export function LibraryControls({
  counts,
}: {
  counts: Record<LibraryFilter, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const filterRaw = searchParams.get("filter") ?? undefined;
  const filter = isLibraryFilter(filterRaw) ? filterRaw : "all";
  const sortRaw = searchParams.get("sort") ?? undefined;
  const sort = isLibrarySort(sortRaw) ? sortRaw : "newest";
  const [draft, setDraft] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);
  const visibilityItems = FILTER_OPTIONS.map((option) => ({
    value: option.id,
    label: `${option.label} (${counts[option.id]})`,
  }));

  if (query !== lastQuery) {
    setLastQuery(query);
    setDraft(query);
  }

  useEffect(() => {
    if (draft === query) return;
    const timer = setTimeout(
      () => updateParams({ q: draft || null }),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, query]);

  function updateParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("view");
    params.delete("hasTranscript");
    for (const [key, value] of Object.entries(patch)) {
      if (!value) params.delete(key);
      else params.set(key, value);
    }
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <label className="relative w-full lg:max-w-[540px]">
        <span className="sr-only">Search titles and transcripts</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-4 z-10 size-4 -translate-y-1/2 text-muted-foreground"
          strokeWidth={2.25}
        />
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Search titles and transcripts"
          className="h-11 rounded-full bg-background pr-4 pl-11"
        />
      </label>

      <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:justify-end">
        <Select
          value={filter}
          items={visibilityItems}
          onValueChange={(value) =>
            updateParams({
              filter: String(value) === "all" ? null : String(value),
            })
          }
        >
          <SelectTrigger
            aria-label="Filter videos by visibility"
            className="h-11 w-full min-w-0 rounded-full bg-background px-4 data-[size=default]:h-11 sm:w-[180px]"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label} ({counts[option.id]})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sort}
          items={SORT_OPTIONS.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
          onValueChange={(value) =>
            updateParams({
              sort: String(value) === "newest" ? null : String(value),
            })
          }
        >
          <SelectTrigger
            aria-label="Sort videos"
            className="h-11 w-full min-w-0 rounded-full bg-background px-4 data-[size=default]:h-11 sm:w-[165px]"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
