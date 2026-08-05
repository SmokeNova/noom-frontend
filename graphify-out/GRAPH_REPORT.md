# Graph Report - noom-frontend  (2026-08-05)

## Corpus Check
- 155 files · ~65,900 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 804 nodes · 1814 edges · 39 communities (30 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b892e409`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- videos.ts
- share-dialog.tsx
- devDependencies
- button.tsx
- dal.ts
- compilerOptions
- dependencies
- v/[slug]/page.tsx
- new-recording-dialog.tsx
- components.json
- api/client.ts
- multipart.ts
- use-recording-upload.ts
- settings-view.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- transcript-panel.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- folder-tree.tsx
- post-commit
- Noom — web app
- post-checkout
- date-picker.tsx
- CLAUDE.md
- upload-progress.tsx
- app-shell.tsx
- finalize.ts
- cn
- sidebar-content.tsx
- extract-audio.ts
- ApiError
- owner-video-view.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `Button()` - 43 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 14 edges
5. `Noom — web app` - 11 edges
6. `NewRecordingDialog()` - 11 edges
7. `CommentsPanel()` - 11 edges
8. `apiFetch()` - 11 edges
9. `OpfsRecordingBuffer` - 11 edges
10. `useRecorderStore` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DatePicker()` --references--> `react`  [EXTRACTED]
  src/components/ui/date-picker.tsx → package.json
- `CalendarDayButton()` --references--> `react`  [EXTRACTED]
  src/components/ui/calendar.tsx → package.json
- `PopoverHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/popover.tsx → src/lib/utils.ts
- `PopoverTitle()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/popover.tsx → src/lib/utils.ts
- `PopoverDescription()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/popover.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (39 total, 9 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.30
Nodes (6): TextFieldProps, Badge(), badgeVariants, Input(), Label(), PasswordInput

### Community 1 - "videos.ts"
Cohesion: 0.06
Nodes (51): AppLayout(), dynamic, FolderPage(), generateMetadata(), metadata, generateMetadata(), OwnerVideoPage(), AppShell() (+43 more)

### Community 2 - "share-dialog.tsx"
Cohesion: 0.18
Nodes (12): AiTranscriptsSection(), Switch(), API_VISIBILITY, GRANT_STATE_LABEL, PRIVACY_OPTIONS, accessApi, ApiAccessGrant, meApi (+4 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.05
Nodes (46): metadata, OnboardingProfilePage(), ROLES, PRIVACY_OPTIONS, metadata, countLabel(), FolderDialog(), Topbar() (+38 more)

### Community 5 - "dal.ts"
Cohesion: 0.12
Nodes (24): metadata, SettingsPage(), OnboardingLayout(), OnboardingTranscriptsPage(), dynamic, RecordLayout(), OnboardingTranscriptsStep(), SettingsView() (+16 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (44): @base-ui/react, better-auth, class-variance-authority, clsx, date-fns, @hookform/resolvers, lucide-react, mediabunny (+36 more)

### Community 8 - "v/[slug]/page.tsx"
Cohesion: 0.07
Nodes (33): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+25 more)

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.07
Nodes (45): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+37 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "api/client.ts"
Cohesion: 0.13
Nodes (17): SuggestedTitle(), ApiTranscript, CompletedPart, CreateVideoInput, foldersApi, PartUrl, transcriptsApi, UpdateVideoInput (+9 more)

### Community 12 - "multipart.ts"
Cohesion: 0.20
Nodes (15): uploadApi, assertSliceMatches(), delay(), putPart(), putPartWithRetry(), sliceFor(), throwIfAborted(), uploadAllParts() (+7 more)

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.18
Nodes (13): TranscriptPreferenceContext, TranscriptPreferenceProvider(), useTranscriptPreference(), ProcessingStep, ApiVideo, FinalizedRecording, detailFor(), ProcessingPhase (+5 more)

### Community 14 - "settings-view.tsx"
Cohesion: 0.08
Nodes (29): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorSwatches(), ThemeToggle(), PrimaryColorProvider(), QueryProvider(), THEME_TILES (+21 more)

### Community 17 - "transcript-panel.tsx"
Cohesion: 0.24
Nodes (8): STAGE_LABEL, TranscriptPanel(), ApiChapter, ApiTranscriptSegment, isRetryable(), toChapters(), toTranscriptLines(), transcriptErrorMessage()

### Community 24 - "folder-tree.tsx"
Cohesion: 0.13
Nodes (10): FolderDialogMode, containsPath(), FolderRow(), FolderTree(), DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuSeparator() (+2 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.12
Nodes (16): Codebase map, Comments and views, Conventions, Deployment, Environment, Folders and the library, Getting started, How authentication works (+8 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "date-picker.tsx"
Cohesion: 0.17
Nodes (15): Calendar(), DatePicker(), Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger() (+7 more)

### Community 30 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 31 - "app-shell.tsx"
Cohesion: 0.21
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 32 - "finalize.ts"
Cohesion: 0.31
Nodes (10): containerOf(), FinalizeOptions, finalizeRecording(), FinalizeStage, posterFrame(), probe(), Probed, remux() (+2 more)

### Community 33 - "cn"
Cohesion: 0.14
Nodes (21): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), RadioGroup(), RadioGroupItem() (+13 more)

### Community 34 - "sidebar-content.tsx"
Cohesion: 0.15
Nodes (14): dynamic, FEATURES, NAV_ITEMS, SidebarContent(), BrandMark(), BrandWordmark(), PILLS, ProductShowcase() (+6 more)

### Community 35 - "extract-audio.ts"
Cohesion: 0.25
Nodes (7): extractAudio(), ExtractAudioError, ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES, withTimeout(), requestTranscript()

### Community 41 - "owner-video-view.tsx"
Cohesion: 0.08
Nodes (42): Skeleton(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), Textarea(), AnalyticsPanel() (+34 more)

## Knowledge Gaps
- **185 isolated node(s):** `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works`, `Recording → uploaded`, `Comments and views` (+180 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `videos.ts`, `sidebar-content.tsx`, `share-dialog.tsx`, `button.tsx`, `new-recording-dialog.tsx`, `owner-video-view.tsx`, `settings-view.tsx`, `folder-tree.tsx`, `date-picker.tsx`, `upload-progress.tsx`, `app-shell.tsx`?**
  _High betweenness centrality (0.172) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Why does `react` connect `dependencies` to `date-picker.tsx`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **What connects `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works` to the rest of the system?**
  _185 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `videos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06164383561643835 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05228105228105228 - nodes in this community are weakly interconnected._