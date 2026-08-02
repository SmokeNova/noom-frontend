# Graph Report - .  (2026-08-02)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 442 nodes · 915 edges · 24 communities (18 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cefacee3`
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
- app/layout.tsx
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

## Communities (24 total, 6 thin omitted)

### Community 0 - "record/page.tsx"
Cohesion: 0.07
Nodes (44): RecordLayout(), RecordLivePage(), QUALITIES, RecordSetupPage(), SOURCES, formatBytes(), RecordProcessingPage(), CaptureError (+36 more)

### Community 1 - "mock-data.ts"
Cohesion: 0.13
Nodes (30): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants (+22 more)

### Community 2 - "utils.ts"
Cohesion: 0.09
Nodes (26): OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, BUBBLE_DOM_SIZE, BUBBLE_SIZE_ORDER, clamp(), clampToFrame() (+18 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "settings/page.tsx"
Cohesion: 0.11
Nodes (21): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, PrimaryColorSwatches(), ThemeToggle(), Topbar() (+13 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.13
Nodes (20): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+12 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.07
Nodes (27): @base-ui/react, class-variance-authority, clsx, fix-webm-duration, lucide-react, next, next-themes, dependencies (+19 more)

### Community 8 - "cn"
Cohesion: 0.14
Nodes (18): Input(), Label(), RadioGroup(), RadioGroupItem(), ScrollArea(), ScrollBar(), SelectContent(), SelectGroup() (+10 more)

### Community 9 - "sidebar-content.tsx"
Cohesion: 0.15
Nodes (12): metadata, FEATURES, NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), GoogleIcon(), PILLS (+4 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+3 more)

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

## Knowledge Gaps
- **113 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+108 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `record/page.tsx`, `mock-data.ts`, `utils.ts`, `settings/page.tsx`, `library-view.tsx`, `sidebar-content.tsx`, `app/layout.tsx`, `dropdown-menu.tsx`, `sheet.tsx`, `avatar.tsx`, `popover.tsx`, `progress.tsx`, `badge.tsx`?**
  _High betweenness centrality (0.280) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `record/page.tsx`, `mock-data.ts`, `settings/page.tsx`, `library-view.tsx`, `cn`, `sidebar-content.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `useThemeStore` connect `settings/page.tsx` to `app/layout.tsx`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _113 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `record/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07003367003367003 - nodes in this community are weakly interconnected._
- **Should `mock-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12692307692307692 - nodes in this community are weakly interconnected._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09487179487179487 - nodes in this community are weakly interconnected._