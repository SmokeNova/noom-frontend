# Graph Report - noom-frontend  (2026-08-03)

## Corpus Check
- 110 files · ~28,084 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 546 nodes · 1098 edges · 30 communities (21 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d03487f6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- new-recording-dialog.tsx
- mock-data.ts
- sign-in-form.tsx
- devDependencies
- utils.ts
- library-view.tsx
- compilerOptions
- dependencies
- cn
- dialog.tsx
- components.json
- dropdown-menu.tsx
- routes.ts
- sidebar-content.tsx
- settings/page.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- app-shell.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- popover.tsx
- post-commit
- Noom — web app
- post-checkout
- badge.tsx
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 113 edges
2. `Button()` - 31 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 13 edges
5. `getFolderById()` - 11 edges
6. `NewRecordingDialog()` - 10 edges
7. `useRecorderStore` - 10 edges
8. `Video` - 8 edges
9. `useIsClient()` - 8 edges
10. `Noom — web app` - 7 edges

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
Cohesion: 0.07
Nodes (41): dynamic, RecordLivePage(), SURFACE_LABEL, NewRecordingDialog(), QUALITIES, SOURCES, RecordShell(), SelectContent() (+33 more)

### Community 1 - "mock-data.ts"
Cohesion: 0.11
Nodes (34): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), PrivacyBadge(), STYLES, VideoThumb(), Tabs() (+26 more)

### Community 2 - "sign-in-form.tsx"
Cohesion: 0.11
Nodes (19): metadata, metadata, AuthScreen(), SignInForm(), SignUpForm(), FormError(), authClient, AuthClientError (+11 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "utils.ts"
Cohesion: 0.10
Nodes (29): OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, formatBytes(), RecordProcessingPage() (+21 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.18
Nodes (14): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), VideoCard(), VideoListRow() (+6 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, fix-webm-duration, @hookform/resolvers, lucide-react, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.14
Nodes (18): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), Progress(), ProgressIndicator() (+10 more)

### Community 9 - "dialog.tsx"
Cohesion: 0.17
Nodes (10): Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DeleteDialog() (+2 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (9): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+1 more)

### Community 12 - "routes.ts"
Cohesion: 0.07
Nodes (40): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+32 more)

### Community 13 - "sidebar-content.tsx"
Cohesion: 0.13
Nodes (16): dynamic, FEATURES, NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), PILLS, ProductShowcase() (+8 more)

### Community 14 - "settings/page.tsx"
Cohesion: 0.08
Nodes (23): SettingsPage(), THEME_TILES, TOGGLES, jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider() (+15 more)

### Community 17 - "app-shell.tsx"
Cohesion: 0.21
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 24 - "popover.tsx"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.20
Nodes (9): Codebase map, Conventions, Deployment, Environment, Getting started, How authentication works, Noom — web app, Routes (+1 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

## Knowledge Gaps
- **148 isolated node(s):** `dynamic`, `dynamic`, `dynamic`, `Environment`, `Routes` (+143 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `new-recording-dialog.tsx`, `mock-data.ts`, `utils.ts`, `library-view.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `sidebar-content.tsx`, `settings/page.tsx`, `app-shell.tsx`, `popover.tsx`, `badge.tsx`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `new-recording-dialog.tsx`, `mock-data.ts`, `sign-in-form.tsx`, `library-view.tsx`, `cn`, `dialog.tsx`, `sidebar-content.tsx`, `settings/page.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **What connects `dynamic`, `dynamic`, `dynamic` to the rest of the system?**
  _148 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `new-recording-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07088989441930618 - nodes in this community are weakly interconnected._
- **Should `mock-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11054421768707483 - nodes in this community are weakly interconnected._
- **Should `sign-in-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10591133004926108 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._