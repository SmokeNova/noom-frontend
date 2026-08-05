# Graph Report - noom-frontend  (2026-08-06)

## Corpus Check
- 175 files · ~80,207 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 880 nodes · 2023 edges · 41 communities (31 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a0c0d1ee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- transcript-panel.tsx
- multipart.ts
- utils.ts
- devDependencies
- button.tsx
- new-recording-dialog.tsx
- compilerOptions
- dependencies
- app/layout.tsx
- capture.ts
- components.json
- dal.ts
- sheet.tsx
- use-recording-upload.ts
- route.ts
- { signIn, signUp, signOut }
- AGENTS.md
- api/client.ts
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- types.ts
- post-commit
- Noom — web app
- post-checkout
- badge.tsx
- CLAUDE.md
- videos.ts
- share-dialog.tsx
- use-transcript.ts
- cn
- sign-in-form.tsx
- finalize.ts
- onboarding-progress.tsx
- date-picker.tsx
- owner-video-view.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 138 edges
2. `Button()` - 51 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 15 edges
6. `Noom — web app` - 14 edges
7. `useRecorderStore` - 12 edges
8. `apiFetch()` - 11 edges
9. `LibraryView()` - 11 edges
10. `CommentsPanel()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DatePicker()` --references--> `react`  [EXTRACTED]
  src/components/ui/date-picker.tsx → package.json
- `CalendarDayButton()` --references--> `react`  [EXTRACTED]
  src/components/ui/calendar.tsx → package.json
- `FolderLink()` --calls--> `cn()`  [EXTRACTED]
  src/components/app-shell/folder-tree.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (41 total, 10 thin omitted)

### Community 0 - "transcript-panel.tsx"
Cohesion: 0.24
Nodes (13): messageFor(), STAGE_LABEL, TranscriptPanel(), ApiChapter, ApiTranscriptSegment, isRetryable(), toChapters(), toTranscriptLines() (+5 more)

### Community 1 - "multipart.ts"
Cohesion: 0.22
Nodes (13): assertSliceMatches(), delay(), putPart(), putPartWithRetry(), sliceFor(), throwIfAborted(), uploadAllParts(), UploadAllPartsArgs (+5 more)

### Community 2 - "utils.ts"
Cohesion: 0.21
Nodes (8): AccountSection(), AiTranscriptsSection(), THEME_TILES, TOGGLES, QuotaMeter(), Separator(), Switch(), meApi

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.09
Nodes (36): RootError(), NotFound(), signedInUser(), OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, WatchError() (+28 more)

### Community 5 - "new-recording-dialog.tsx"
Cohesion: 0.15
Nodes (14): NewRecordingDialog(), QUALITIES, SOURCES, SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton() (+6 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (41): @base-ui/react, better-auth, class-variance-authority, clsx, date-fns, @hookform/resolvers, lucide-react, mediabunny (+33 more)

### Community 8 - "app/layout.tsx"
Cohesion: 0.07
Nodes (25): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), ThemeProvider(), toast, Toaster() (+17 more)

### Community 9 - "capture.ts"
Cohesion: 0.07
Nodes (38): formatBytes(), RecordProcessingPage(), LiveBar(), RecordingBanner(), SURFACE_LABEL, CaptureError, DISPLAY_SURFACE_HINT, DisplayCaptureResult (+30 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "dal.ts"
Cohesion: 0.06
Nodes (38): deleteVideoAction(), metadata, SettingsPage(), EmbedPage(), metadata, dynamic, OnboardingLayout(), OnboardingTranscriptsPage() (+30 more)

### Community 12 - "sheet.tsx"
Cohesion: 0.18
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.23
Nodes (14): revalidateLibraryAction(), useTranscriptPreference(), ProcessingStep, ApiVideo, FinalizedRecording, detailFor(), ProcessingPhase, requestTranscript() (+6 more)

### Community 14 - "route.ts"
Cohesion: 0.18
Nodes (12): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+4 more)

### Community 17 - "api/client.ts"
Cohesion: 0.15
Nodes (9): ApiError, ApiMe, CompletedPart, CreateVideoInput, PartUrl, UpdateVideoInput, uploadApi, UploadInit (+1 more)

### Community 24 - "types.ts"
Cohesion: 0.06
Nodes (46): AppLayout(), dynamic, AppShell(), containsPath(), FolderLink(), FolderRow(), FolderTree(), NAV_ITEMS (+38 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.10
Nodes (20): Codebase map, Comments and views, Conventions, Deployment, Environment, Error handling, and the crash that was not obvious, Folders and the library, Getting started (+12 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 30 - "videos.ts"
Cohesion: 0.08
Nodes (39): FolderPage(), generateMetadata(), metadata, generateMetadata(), OwnerVideoPage(), EmptyState(), LibraryControls(), LibraryView() (+31 more)

### Community 31 - "share-dialog.tsx"
Cohesion: 0.09
Nodes (26): countLabel(), FolderDialog(), FolderDialogMode, TextField, TextFieldProps, formatBytes(), RecoveryPrompt(), Dialog() (+18 more)

### Community 32 - "use-transcript.ts"
Cohesion: 0.21
Nodes (10): ApiTranscript, watchTranscriptApi, extractAudio(), ExtractAudioError, ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES, withTimeout() (+2 more)

### Community 33 - "cn"
Cohesion: 0.16
Nodes (18): STEPS, UploadProgress(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+10 more)

### Community 34 - "sign-in-form.tsx"
Cohesion: 0.07
Nodes (38): metadata, completeOnboarding(), CompleteOnboardingResult, metadata, AuthScreen(), SignInForm(), SignUpForm(), FormError() (+30 more)

### Community 35 - "finalize.ts"
Cohesion: 0.31
Nodes (10): containerOf(), FinalizeOptions, finalizeRecording(), FinalizeStage, posterFrame(), probe(), Probed, remux() (+2 more)

### Community 38 - "date-picker.tsx"
Cohesion: 0.16
Nodes (14): react, react, buttonVariants, Calendar(), CalendarDayButton(), Popover(), PopoverContent(), PopoverDescription() (+6 more)

### Community 41 - "owner-video-view.tsx"
Cohesion: 0.07
Nodes (46): LibrarySkeleton(), DatePicker(), Skeleton(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger() (+38 more)

## Knowledge Gaps
- **193 isolated node(s):** `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works`, `Recording → uploaded`, `Comments and views` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `button.tsx`, `onboarding-progress.tsx`, `date-picker.tsx`, `new-recording-dialog.tsx`, `app/layout.tsx`, `capture.ts`, `owner-video-view.tsx`, `dal.ts`, `sheet.tsx`, `types.ts`, `badge.tsx`, `videos.ts`, `share-dialog.tsx`?**
  _High betweenness centrality (0.250) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`, `date-picker.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Why does `react` connect `date-picker.tsx` to `owner-video-view.tsx`, `dependencies`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **What connects `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works` to the rest of the system?**
  _193 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08583959899749373 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._