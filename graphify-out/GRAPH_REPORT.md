# Graph Report - noom-frontend  (2026-08-04)

## Corpus Check
- 137 files · ~51,781 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 713 nodes · 1533 edges · 39 communities (30 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28637846`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- settings/page.tsx
- videos.ts
- share-dialog.tsx
- devDependencies
- button.tsx
- new-recording-dialog.tsx
- compilerOptions
- dependencies
- cn
- recorder-store.ts
- components.json
- route.ts
- app-shell.tsx
- use-recording-upload.ts
- recording-banner.tsx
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
- reaction-bar.tsx
- CLAUDE.md
- capture.ts
- dialog.tsx
- badge.tsx
- upload-progress.tsx
- v/[slug]/page.tsx
- recovery-prompt.tsx
- utils.ts
- api/client.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 122 edges
2. `Button()` - 35 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 12 edges
6. `NewRecordingDialog()` - 11 edges
7. `useIsClient()` - 11 edges
8. `OpfsRecordingBuffer` - 11 edges
9. `CommentsPanel()` - 10 edges
10. `apiFetch()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `LiveBar()` --calls--> `formatClock()`  [EXTRACTED]
  src/components/recorder/recording-banner.tsx → src/lib/format.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DropdownMenuContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (39 total, 9 thin omitted)

### Community 0 - "settings/page.tsx"
Cohesion: 0.19
Nodes (12): SettingsPage(), THEME_TILES, TOGGLES, PrimaryColorSwatches(), ThemeToggle(), Switch(), subscribe(), useIsClient() (+4 more)

### Community 1 - "videos.ts"
Cohesion: 0.08
Nodes (34): metadata, generateMetadata(), OwnerVideoPage(), EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+26 more)

### Community 2 - "share-dialog.tsx"
Cohesion: 0.06
Nodes (34): metadata, metadata, AuthScreen(), SignInForm(), SignUpForm(), FormError(), TextField, TextFieldProps (+26 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.13
Nodes (24): OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, Topbar(), useBreadcrumb() (+16 more)

### Community 5 - "new-recording-dialog.tsx"
Cohesion: 0.19
Nodes (11): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, CaptureError, isCaptureSupported(), listMicrophones() (+3 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (39): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+31 more)

### Community 8 - "cn"
Cohesion: 0.21
Nodes (16): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), SelectContent(), SelectGroup() (+8 more)

### Community 9 - "recorder-store.ts"
Cohesion: 0.13
Nodes (10): OpfsRecordingBuffer, persistFinalized(), DisplaySurface, liveSessionDefaults, MediaPermissionState, RecorderPhase, RecorderState, RecordingQuality (+2 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "route.ts"
Cohesion: 0.12
Nodes (18): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+10 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.09
Nodes (36): AppLayout(), dynamic, dynamic, OnboardingLayout(), dynamic, RecordLayout(), AppShell(), NAV_ITEMS (+28 more)

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.08
Nodes (39): revalidateLibraryAction(), ProcessingStep, ApiVideo, CompletedPart, CreateVideoInput, PartUrl, uploadApi, containerOf() (+31 more)

### Community 14 - "recording-banner.tsx"
Cohesion: 0.12
Nodes (15): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), LiveBar(), RecordingBanner(), SURFACE_LABEL (+7 more)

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
Cohesion: 0.12
Nodes (15): Codebase map, Comments and views, Conventions, Deployment, Environment, Getting started, How authentication works, Noom — web app (+7 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "reaction-bar.tsx"
Cohesion: 0.27
Nodes (8): Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger(), ReactionBar(), REACTIONS

### Community 30 - "capture.ts"
Cohesion: 0.21
Nodes (14): DISPLAY_SURFACE_HINT, DisplayCaptureResult, DisplaySurface, getDisplayCapture(), getMicStream(), MIME_CANDIDATES, mixAudioTracks(), pickSupportedMimeType() (+6 more)

### Community 31 - "dialog.tsx"
Cohesion: 0.19
Nodes (8): Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DeleteDialog()

### Community 33 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 34 - "v/[slug]/page.tsx"
Cohesion: 0.10
Nodes (19): EmbedPage(), metadata, FEATURES, claimInvite(), generateMetadata(), PublicVideoPage(), BrandMark(), BrandWordmark() (+11 more)

### Community 35 - "recovery-prompt.tsx"
Cohesion: 0.42
Nodes (7): formatBytes(), RecoveryPrompt(), findRecoverableRecording(), isOpfsSupported(), RecoverableRecording, removeSession(), root()

### Community 36 - "utils.ts"
Cohesion: 0.22
Nodes (5): RadioGroup(), RadioGroupItem(), ScrollArea(), ScrollBar(), Separator()

### Community 41 - "api/client.ts"
Cohesion: 0.08
Nodes (47): Skeleton(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), Textarea(), AnalyticsPanel() (+39 more)

## Knowledge Gaps
- **175 isolated node(s):** `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works`, `Recording → uploaded`, `Comments and views` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `settings/page.tsx`, `videos.ts`, `v/[slug]/page.tsx`, `share-dialog.tsx`, `button.tsx`, `upload-progress.tsx`, `badge.tsx`, `utils.ts`, `api/client.ts`, `app-shell.tsx`, `recording-banner.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `settings/page.tsx`, `videos.ts`, `v/[slug]/page.tsx`, `share-dialog.tsx`, `recovery-prompt.tsx`, `new-recording-dialog.tsx`, `cn`, `api/client.ts`, `app-shell.tsx`, `recording-banner.tsx`, `sheet.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works` to the rest of the system?**
  _175 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `videos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07653061224489796 - nodes in this community are weakly interconnected._
- **Should `share-dialog.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06462585034013606 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12834224598930483 - nodes in this community are weakly interconnected._