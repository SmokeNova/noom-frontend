"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      </div>
    </div>
  );
}
