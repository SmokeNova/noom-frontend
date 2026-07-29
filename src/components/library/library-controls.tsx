"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";
import { FILTER_OPTIONS, type LibraryFilter } from "@/lib/library-filters";

export function LibraryControls() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.get("q") ?? "";
  const filter = (searchParams.get("filter") as LibraryFilter | null) ?? "all";
  const view = searchParams.get("view") === "list" ? "list" : "grid";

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
            value={query}
            onChange={(e) => updateParams({ q: e.target.value || null })}
            placeholder="Search titles and transcripts"
            className="w-full flex-1 border-none bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex flex-none gap-[3px] rounded-full bg-muted p-[3px]">
          <button
            type="button"
            onClick={() => updateParams({ view: null })}
            className={cn(
              "h-9 rounded-full px-3.5 text-[13px] font-bold",
              view === "grid" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
            title="Grid view"
          >
            <LayoutGrid className="size-4" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={() => updateParams({ view: "list" })}
            className={cn(
              "h-9 rounded-full px-3.5 text-[13px] font-bold",
              view === "list" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
            title="List view"
          >
            <List className="size-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateParams({ filter: opt.id === "all" ? null : opt.id })}
              className={cn(
                "h-[34px] rounded-full border px-3.5 text-[13px] font-bold whitespace-nowrap",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
