# Graph Report - noom-frontend  (2026-08-03)

## Corpus Check
- 120 files · ~39,006 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 639 nodes · 1302 edges · 35 communities (26 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d9ef9df`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- new-recording-dialog.tsx
- owner-video-view.tsx
- sign-up-form.tsx
- devDependencies
- utils.ts
- library-view.tsx
- compilerOptions
- dependencies
- cn
- dialog.tsx
- components.json
- videos.ts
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
- onboarding-defaults.tsx
- avatar.tsx
- badge.tsx
- upload-progress.tsx
- brand-mark.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 119 edges
2. `Button()` - 33 edges
3. `compilerOptions` - 16 edges
4. `useRecorderStore` - 13 edges
5. `useRecordingUpload()` - 12 edges
6. `OpfsRecordingBuffer` - 11 edges
7. `useIsClient()` - 11 edges
8. `Video` - 10 edges
9. `formatClock()` - 10 edges
10. `NewRecordingDialog()` - 10 edges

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

## Communities (35 total, 9 thin omitted)

### Community 0 - "new-recording-dialog.tsx"
Cohesion: 0.08
Nodes (39): RecordLayout(), QUALITIES, RecordSetupPage(), SOURCES, formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES (+31 more)

### Community 1 - "owner-video-view.tsx"
Cohesion: 0.11
Nodes (33): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants (+25 more)

### Community 2 - "sign-up-form.tsx"
Cohesion: 0.09
Nodes (29): FormError(), TextField, TextFieldProps, Input(), Label(), authClient, AuthClientError, describeAuthError() (+21 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "utils.ts"
Cohesion: 0.09
Nodes (31): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage() (+23 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.12
Nodes (19): metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES, VideoCard(), VideoListRow() (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.17
Nodes (16): RadioGroup(), RadioGroupItem(), ScrollArea(), ScrollBar(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel() (+8 more)

### Community 9 - "dialog.tsx"
Cohesion: 0.10
Nodes (20): deleteVideoAction(), formatBytes(), RecoveryPrompt(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+12 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "videos.ts"
Cohesion: 0.10
Nodes (23): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+15 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.18
Nodes (18): AppLayout(), dynamic, AppShell(), NAV_ITEMS, SidebarContent(), AppUser, initialsOf(), toAppUser() (+10 more)

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.07
Nodes (42): revalidateLibraryAction(), ProcessingStep, ApiError, ApiVideo, CompletedPart, CreateVideoInput, PartUrl, uploadApi (+34 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.16
Nodes (11): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), ThemeProvider(), TooltipContent(), TooltipProvider(), contrastForeground() (+3 more)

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

### Community 30 - "onboarding-defaults.tsx"
Cohesion: 0.40
Nodes (4): OnboardingDefaults, OnboardingDefaultsContext, OnboardingDefaultsProvider(), suggestWorkspaceName()

### Community 31 - "avatar.tsx"
Cohesion: 0.29
Nodes (6): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage()

### Community 33 - "upload-progress.tsx"
Cohesion: 0.28
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 34 - "brand-mark.tsx"
Cohesion: 0.15
Nodes (11): metadata, FEATURES, metadata, AuthScreen(), SignUpForm(), BrandMark(), BrandWordmark(), PILLS (+3 more)

## Knowledge Gaps
- **157 isolated node(s):** `Environment`, `How authentication works`, `What is not built here yet`, `Routes`, `Stack` (+152 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `new-recording-dialog.tsx`, `upload-progress.tsx`, `brand-mark.tsx`, `sign-up-form.tsx`, `utils.ts`, `library-view.tsx`, `badge.tsx`, `owner-video-view.tsx`, `dialog.tsx`, `app-shell.tsx`, `app/layout.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `popover.tsx`, `avatar.tsx`?**
  _High betweenness centrality (0.195) - this node is a cross-community bridge._
- **Why does `Button()` connect `utils.ts` to `new-recording-dialog.tsx`, `owner-video-view.tsx`, `brand-mark.tsx`, `sign-up-form.tsx`, `library-view.tsx`, `cn`, `dialog.tsx`, `app-shell.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `Environment`, `How authentication works`, `What is not built here yet` to the rest of the system?**
  _157 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `new-recording-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08200290275761973 - nodes in this community are weakly interconnected._
- **Should `owner-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11212121212121212 - nodes in this community are weakly interconnected._
- **Should `sign-up-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08902439024390243 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._