# Graph Report - noom-frontend  (2026-08-03)

## Corpus Check
- 110 files · ~28,192 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 546 nodes · 1116 edges · 26 communities (18 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b26718bc`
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
- sidebar-content.tsx
- components.json
- routes.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- app-shell.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- post-commit
- Noom — web app
- post-checkout
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 120 edges
2. `Button()` - 31 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 13 edges
5. `NewRecordingDialog()` - 11 edges
6. `getFolderById()` - 11 edges
7. `useIsClient()` - 10 edges
8. `useRecorderStore` - 10 edges
9. `Video` - 8 edges
10. `BrandMark()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `SelectGroup()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts
- `SelectLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts
- `SelectSeparator()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts
- `SelectScrollUpButton()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts
- `SelectScrollDownButton()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (26 total, 8 thin omitted)

### Community 0 - "new-recording-dialog.tsx"
Cohesion: 0.07
Nodes (42): RecordLivePage(), SURFACE_LABEL, formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, RecordShell() (+34 more)

### Community 1 - "mock-data.ts"
Cohesion: 0.11
Nodes (34): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), PrivacyBadge(), STYLES, VideoThumb(), Tabs() (+26 more)

### Community 2 - "sign-in-form.tsx"
Cohesion: 0.09
Nodes (22): metadata, metadata, AuthScreen(), SignInForm(), SignUpForm(), TextField, TextFieldProps, Input() (+14 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "utils.ts"
Cohesion: 0.08
Nodes (38): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage() (+30 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.17
Nodes (15): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), VideoCard(), VideoListRow() (+7 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, fix-webm-duration, @hookform/resolvers, lucide-react, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.05
Nodes (43): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), Badge(), badgeVariants (+35 more)

### Community 9 - "sidebar-content.tsx"
Cohesion: 0.17
Nodes (13): dynamic, OnboardingLayout(), FEATURES, NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), PILLS (+5 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 12 - "routes.ts"
Cohesion: 0.08
Nodes (35): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+27 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+3 more)

### Community 17 - "app-shell.tsx"
Cohesion: 0.12
Nodes (16): AppLayout(), dynamic, AppShell(), Topbar(), useBreadcrumb(), Sheet(), SheetContent(), SheetDescription() (+8 more)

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
- **148 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+143 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `new-recording-dialog.tsx`, `mock-data.ts`, `sign-in-form.tsx`, `utils.ts`, `library-view.tsx`, `sidebar-content.tsx`, `app/layout.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `new-recording-dialog.tsx`, `mock-data.ts`, `sign-in-form.tsx`, `library-view.tsx`, `cn`, `sidebar-content.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _148 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `new-recording-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0746606334841629 - nodes in this community are weakly interconnected._
- **Should `mock-data.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11054421768707483 - nodes in this community are weakly interconnected._
- **Should `sign-in-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08912655971479501 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._