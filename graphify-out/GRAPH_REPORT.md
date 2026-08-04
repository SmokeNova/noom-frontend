# Graph Report - noom-frontend  (2026-08-04)

## Corpus Check
- 120 files · ~41,289 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 643 nodes · 1344 edges · 33 communities (24 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b02281fd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- avatar.tsx
- owner-video-view.tsx
- sign-in-form.tsx
- devDependencies
- utils.ts
- compilerOptions
- dependencies
- cn
- new-recording-dialog.tsx
- components.json
- route.ts
- app-shell.tsx
- use-recording-upload.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- sheet.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- dropdown-menu.tsx
- post-commit
- Noom — web app
- post-checkout
- popover.tsx
- CLAUDE.md
- badge.tsx
- upload-progress.tsx
- onboarding/layout.tsx
- tabs.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 124 edges
2. `Button()` - 32 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 13 edges
5. `useRecordingUpload()` - 13 edges
6. `useRecorderStore` - 13 edges
7. `useIsClient()` - 12 edges
8. `NewRecordingDialog()` - 11 edges
9. `OpfsRecordingBuffer` - 11 edges
10. `Video` - 10 edges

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

## Communities (33 total, 9 thin omitted)

### Community 0 - "avatar.tsx"
Cohesion: 0.29
Nodes (6): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage()

### Community 1 - "owner-video-view.tsx"
Cohesion: 0.06
Nodes (54): metadata, generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), EmptyState(), LibraryControls(), LibraryView() (+46 more)

### Community 2 - "sign-in-form.tsx"
Cohesion: 0.12
Nodes (18): TextField, TextFieldProps, Input(), Label(), authClient, AuthClientError, describeAuthError(), safeNextPath() (+10 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "utils.ts"
Cohesion: 0.07
Nodes (43): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage() (+35 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.14
Nodes (19): DialogFooter(), DialogHeader(), DialogOverlay(), RadioGroup(), RadioGroupItem(), ScrollArea(), ScrollBar(), SelectContent() (+11 more)

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.07
Nodes (46): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+38 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "route.ts"
Cohesion: 0.12
Nodes (18): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+10 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.10
Nodes (32): AppLayout(), dynamic, OnboardingLayout(), dynamic, RecordLayout(), AppShell(), NAV_ITEMS, SidebarContent() (+24 more)

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.07
Nodes (43): revalidateLibraryAction(), ProcessingStep, ApiError, ApiVideo, ApiVideoPage, CompletedPart, CreateVideoInput, PartUrl (+35 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.13
Nodes (15): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+7 more)

### Community 17 - "sheet.tsx"
Cohesion: 0.18
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (9): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+1 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.17
Nodes (11): Codebase map, Conventions, Deployment, Environment, Getting started, How authentication works, Noom — web app, Recording → uploaded (+3 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "popover.tsx"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 33 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 34 - "onboarding/layout.tsx"
Cohesion: 0.13
Nodes (13): metadata, dynamic, FEATURES, metadata, AuthScreen(), SignInForm(), SignUpForm(), BrandMark() (+5 more)

### Community 41 - "tabs.tsx"
Cohesion: 0.40
Nodes (5): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

## Knowledge Gaps
- **161 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+156 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `avatar.tsx`, `owner-video-view.tsx`, `onboarding/layout.tsx`, `sign-in-form.tsx`, `utils.ts`, `upload-progress.tsx`, `badge.tsx`, `new-recording-dialog.tsx`, `tabs.tsx`, `app-shell.tsx`, `app/layout.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `popover.tsx`?**
  _High betweenness centrality (0.199) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `owner-video-view.tsx`, `onboarding/layout.tsx`, `sign-in-form.tsx`, `cn`, `new-recording-dialog.tsx`, `app-shell.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _161 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `owner-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0645933014354067 - nodes in this community are weakly interconnected._
- **Should `sign-in-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `utils.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06820119352088662 - nodes in this community are weakly interconnected._