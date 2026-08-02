# Graph Report - noom-frontend  (2026-08-02)

## Corpus Check
- 92 files · ~23,196 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 458 nodes · 927 edges · 30 communities (22 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3950b6da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- record/page.tsx
- mock-data.ts
- utils.ts
- devDependencies
- settings/page.tsx
- library-view.tsx
- compilerOptions
- dependencies
- cn
- sidebar-content.tsx
- components.json
- dialog.tsx
- dropdown-menu.tsx
- sheet.tsx
- avatar.tsx
- popover.tsx
- progress.tsx
- badge.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- tabs.tsx
- post-commit
- README.md
- post-checkout
- radio-group.tsx
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 121 edges
2. `Button()` - 29 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 13 edges
5. `getFolderById()` - 11 edges
6. `useIsClient()` - 10 edges
7. `useRecorderStore` - 10 edges
8. `RecordSetupPage()` - 9 edges
9. `useRecordingSession()` - 9 edges
10. `Video` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Avatar()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarImage()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarFallback()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarBadge()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarGroup()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (30 total, 8 thin omitted)

### Community 0 - "record/page.tsx"
Cohesion: 0.06
Nodes (50): RecordLayout(), BUBBLE_DOM_SIZE, BUBBLE_SIZE_ORDER, clamp(), clampToFrame(), RecordLivePage(), SURFACE_LABEL, QUALITIES (+42 more)

### Community 1 - "mock-data.ts"
Cohesion: 0.15
Nodes (26): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), ChaptersList(), isActive(), CommentsSection(), OwnerVideoView() (+18 more)

### Community 2 - "utils.ts"
Cohesion: 0.16
Nodes (18): OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, PrimaryColorSwatches(), ThemeToggle(), Topbar(), useBreadcrumb() (+10 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "settings/page.tsx"
Cohesion: 0.08
Nodes (25): SettingsPage(), THEME_TILES, TOGGLES, jetbrainsMono, metadata, plusJakartaSans, OnboardingConnectAiPage(), PERKS (+17 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.14
Nodes (18): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+10 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.07
Nodes (27): @base-ui/react, class-variance-authority, clsx, fix-webm-duration, lucide-react, next, next-themes, dependencies (+19 more)

### Community 8 - "cn"
Cohesion: 0.16
Nodes (16): Input(), Label(), ScrollArea(), ScrollBar(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel() (+8 more)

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

### Community 14 - "avatar.tsx"
Cohesion: 0.29
Nodes (6): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage()

### Community 15 - "popover.tsx"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 16 - "progress.tsx"
Cohesion: 0.33
Nodes (5): Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 24 - "tabs.tsx"
Cohesion: 0.40
Nodes (5): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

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
- **118 isolated node(s):** `graphify`, `Getting Started`, `Codebase map`, `Learn More`, `Deploy on Vercel` (+113 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `record/page.tsx`, `mock-data.ts`, `utils.ts`, `settings/page.tsx`, `library-view.tsx`, `sidebar-content.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `sheet.tsx`, `avatar.tsx`, `popover.tsx`, `progress.tsx`, `badge.tsx`, `tabs.tsx`, `radio-group.tsx`?**
  _High betweenness centrality (0.261) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `record/page.tsx`, `mock-data.ts`, `settings/page.tsx`, `library-view.tsx`, `cn`, `sidebar-content.tsx`, `dialog.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Why does `useThemeStore` connect `settings/page.tsx` to `utils.ts`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `graphify`, `Getting Started`, `Codebase map` to the rest of the system?**
  _118 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `record/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06246799795186892 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `settings/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0782051282051282 - nodes in this community are weakly interconnected._