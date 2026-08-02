# Graph Report - noom-frontend  (2026-08-02)

## Corpus Check
- 91 files · ~21,115 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 442 nodes · 901 edges · 30 communities (21 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f8d14a7d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- new-recording-dialog.tsx
- mock-data.ts
- utils.ts
- devDependencies
- button.tsx
- library-view.tsx
- compilerOptions
- dependencies
- cn
- sidebar-content.tsx
- components.json
- dialog.tsx
- dropdown-menu.tsx
- sheet.tsx
- app/layout.tsx
- popover.tsx
- AGENTS.md
- badge.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- progress.tsx
- post-commit
- README.md
- post-checkout
- scroll-area.tsx
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 119 edges
2. `Button()` - 29 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 13 edges
5. `NewRecordingDialog()` - 11 edges
6. `getFolderById()` - 11 edges
7. `useIsClient()` - 10 edges
8. `useRecorderStore` - 10 edges
9. `Video` - 8 edges
10. `BrandMark()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DropdownMenuContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (30 total, 9 thin omitted)

### Community 0 - "new-recording-dialog.tsx"
Cohesion: 0.09
Nodes (35): RecordLayout(), RecordLivePage(), SURFACE_LABEL, formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES (+27 more)

### Community 1 - "mock-data.ts"
Cohesion: 0.13
Nodes (31): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants (+23 more)

### Community 2 - "utils.ts"
Cohesion: 0.15
Nodes (6): Input(), Label(), Separator(), Skeleton(), Switch(), Textarea()

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "button.tsx"
Cohesion: 0.10
Nodes (28): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage() (+20 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.14
Nodes (19): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.07
Nodes (27): @base-ui/react, class-variance-authority, clsx, fix-webm-duration, lucide-react, next, next-themes, dependencies (+19 more)

### Community 8 - "cn"
Cohesion: 0.18
Nodes (18): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), RadioGroup(), RadioGroupItem() (+10 more)

### Community 9 - "sidebar-content.tsx"
Cohesion: 0.15
Nodes (12): metadata, FEATURES, NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), GoogleIcon(), PILLS (+4 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "dialog.tsx"
Cohesion: 0.17
Nodes (10): Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DeleteDialog() (+2 more)

### Community 12 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (9): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+1 more)

### Community 13 - "sheet.tsx"
Cohesion: 0.17
Nodes (8): AppShell(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 14 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+3 more)

### Community 15 - "popover.tsx"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 24 - "progress.tsx"
Cohesion: 0.33
Nodes (5): Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "README.md"
Cohesion: 0.40
Nodes (4): Codebase map, Deploy on Vercel, Getting Started, Learn More

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

## Knowledge Gaps
- **116 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+111 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `new-recording-dialog.tsx`, `mock-data.ts`, `utils.ts`, `button.tsx`, `library-view.tsx`, `sidebar-content.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `sheet.tsx`, `app/layout.tsx`, `popover.tsx`, `badge.tsx`, `progress.tsx`, `scroll-area.tsx`?**
  _High betweenness centrality (0.244) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `new-recording-dialog.tsx`, `mock-data.ts`, `library-view.tsx`, `cn`, `sidebar-content.tsx`, `dialog.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `useThemeStore` connect `button.tsx` to `app/layout.tsx`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _116 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `new-recording-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `mock-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12659698025551683 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._