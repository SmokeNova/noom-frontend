# Graph Report - noom-frontend  (2026-08-03)

## Corpus Check
- 110 files · ~27,952 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 543 nodes · 1100 edges · 27 communities (19 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7fa65a40`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- new-recording-dialog.tsx
- button.tsx
- sign-in-form.tsx
- devDependencies
- profile/page.tsx
- library-view.tsx
- compilerOptions
- dependencies
- cn
- routes.ts
- components.json
- settings/page.tsx
- route.ts
- app-shell.tsx
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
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
- `SettingsPage()` --calls--> `useRecordingDefaultsStore`  [EXTRACTED]
  src/app/(app)/settings/page.tsx → src/lib/stores/recording-defaults-store.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `SheetOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/sheet.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (27 total, 8 thin omitted)

### Community 0 - "new-recording-dialog.tsx"
Cohesion: 0.09
Nodes (33): RecordLivePage(), SURFACE_LABEL, NewRecordingDialog(), QUALITIES, SOURCES, RecordShell(), CaptureError, DISPLAY_SURFACE_HINT (+25 more)

### Community 1 - "button.tsx"
Cohesion: 0.10
Nodes (39): generateMetadata(), OwnerVideoPage(), formatBytes(), RecordProcessingPage(), generateMetadata(), PublicVideoPage(), Button(), buttonVariants (+31 more)

### Community 2 - "sign-in-form.tsx"
Cohesion: 0.11
Nodes (18): metadata, metadata, AuthScreen(), SignInForm(), SignUpForm(), TextField, authClient, AuthClientError (+10 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "profile/page.tsx"
Cohesion: 0.13
Nodes (20): OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, FormError(), OnboardingDefaults (+12 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.14
Nodes (19): generateMetadata(), LibraryFolderPage(), metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, fix-webm-duration, @hookform/resolvers, lucide-react, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.05
Nodes (51): TextFieldProps, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), Badge() (+43 more)

### Community 9 - "routes.ts"
Cohesion: 0.14
Nodes (22): OnboardingLayout(), RecordLayout(), OnboardingProgress(), STEPS, getMe, Me, requireOnboardedUser(), requireOnboardingUser() (+14 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "settings/page.tsx"
Cohesion: 0.15
Nodes (15): SettingsPage(), THEME_TILES, TOGGLES, PrimaryColorSwatches(), ThemeToggle(), Topbar(), useBreadcrumb(), SignOutButton() (+7 more)

### Community 12 - "route.ts"
Cohesion: 0.12
Nodes (18): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+10 more)

### Community 13 - "app-shell.tsx"
Cohesion: 0.10
Nodes (20): AppLayout(), FEATURES, AppShell(), NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), PILLS (+12 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+3 more)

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
- **145 isolated node(s):** `Environment`, `Routes`, `Stack`, `Codebase map`, `Conventions` (+140 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `new-recording-dialog.tsx`, `button.tsx`, `profile/page.tsx`, `library-view.tsx`, `routes.ts`, `settings/page.tsx`, `app-shell.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.205) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `new-recording-dialog.tsx`, `sign-in-form.tsx`, `profile/page.tsx`, `library-view.tsx`, `cn`, `settings/page.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `Environment`, `Routes`, `Stack` to the rest of the system?**
  _145 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `new-recording-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09407665505226481 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `sign-in-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._