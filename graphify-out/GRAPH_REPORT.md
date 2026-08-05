# Graph Report - noom-frontend  (2026-08-06)

## Corpus Check
- 175 files · ~78,257 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 876 nodes · 2020 edges · 43 communities (33 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `57917a8c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- library-view.tsx
- ai-transcripts-section.tsx
- devDependencies
- button.tsx
- library-controls.tsx
- compilerOptions
- dependencies
- account-section.tsx
- new-recording-dialog.tsx
- components.json
- v/[slug]/page.tsx
- app-shell.tsx
- use-recording-upload.ts
- settings-view.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- upload-progress.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- folder-tree.tsx
- post-commit
- Noom — web app
- post-checkout
- badge.tsx
- CLAUDE.md
- videos.ts
- share-dialog.tsx
- sidebar-content.tsx
- cn
- dal.ts
- video-card.tsx
- library-summary.ts
- reaction-bar.tsx
- skeleton.tsx
- (app)/layout.tsx
- api/client.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 139 edges
2. `Button()` - 51 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 15 edges
6. `useRecorderStore` - 12 edges
7. `apiFetch()` - 11 edges
8. `LibraryView()` - 11 edges
9. `CommentsPanel()` - 11 edges
10. `OpfsRecordingBuffer` - 11 edges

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

## Communities (43 total, 10 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.44
Nodes (4): TextFieldProps, Input(), Label(), PasswordInput

### Community 1 - "library-view.tsx"
Cohesion: 0.25
Nodes (10): metadata, EmptyState(), LibraryView(), getMyVideos, FILTER_OPTIONS, isLibraryFilter(), isLibrarySort(), LibraryFilter (+2 more)

### Community 2 - "ai-transcripts-section.tsx"
Cohesion: 0.38
Nodes (4): AiTranscriptsSection(), QuotaMeter(), Switch(), meApi

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.10
Nodes (32): RootError(), NotFound(), signedInUser(), OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, WatchError() (+24 more)

### Community 5 - "library-controls.tsx"
Cohesion: 0.23
Nodes (10): LibraryControls(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator() (+2 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (44): @base-ui/react, better-auth, class-variance-authority, clsx, date-fns, @hookform/resolvers, lucide-react, mediabunny (+36 more)

### Community 8 - "account-section.tsx"
Cohesion: 0.06
Nodes (21): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), AccountSection(), ThemeProvider(), toast, Toaster() (+13 more)

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.07
Nodes (43): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+35 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "v/[slug]/page.tsx"
Cohesion: 0.06
Nodes (39): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+31 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.19
Nodes (8): SidebarContent(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.08
Nodes (41): revalidateLibraryAction(), useTranscriptPreference(), ProcessingStep, ApiVideo, CompletedPart, CreateVideoInput, PartUrl, uploadApi (+33 more)

### Community 14 - "settings-view.tsx"
Cohesion: 0.10
Nodes (26): PrimaryColorSwatches(), ThemeToggle(), Topbar(), useBreadcrumb(), PrimaryColorProvider(), THEME_TILES, TOGGLES, subscribe() (+18 more)

### Community 17 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 24 - "folder-tree.tsx"
Cohesion: 0.14
Nodes (15): containsPath(), FolderLink(), FolderRow(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+7 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.12
Nodes (16): Codebase map, Comments and views, Conventions, Deployment, Environment, Folders and the library, Getting started, How authentication works (+8 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 30 - "videos.ts"
Cohesion: 0.18
Nodes (16): FolderPage(), generateMetadata(), generateMetadata(), OwnerVideoPage(), ApiFolder, ApiFolderTree, ApiVideoPage, flattenFolders() (+8 more)

### Community 31 - "share-dialog.tsx"
Cohesion: 0.10
Nodes (20): countLabel(), FolderDialog(), FolderDialogMode, Dialog(), DialogBody(), DialogContent(), DialogDescription(), DialogTitle() (+12 more)

### Community 32 - "sidebar-content.tsx"
Cohesion: 0.22
Nodes (9): dynamic, FEATURES, FolderTree(), NAV_ITEMS, BrandMark(), BrandWordmark(), PILLS, ProductShowcase() (+1 more)

### Community 33 - "cn"
Cohesion: 0.18
Nodes (14): OnboardingProgress(), STEPS, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+6 more)

### Community 34 - "dal.ts"
Cohesion: 0.05
Nodes (48): metadata, SettingsPage(), metadata, OnboardingLayout(), OnboardingTranscriptsPage(), dynamic, RecordLayout(), metadata (+40 more)

### Community 35 - "video-card.tsx"
Cohesion: 0.26
Nodes (8): PrivacyBadge(), STYLES, VideoListRow(), LABELS, VideoStatusBadge(), VideoThumb(), PRIVACY_LABEL, VideoPrivacy

### Community 36 - "library-summary.ts"
Cohesion: 0.27
Nodes (8): Me, countByPrivacy(), countFolders(), LibrarySummary, recordingBlockedReason(), toLibrarySummary(), Folder, Video

### Community 38 - "reaction-bar.tsx"
Cohesion: 0.24
Nodes (9): Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger(), ReactionBar(), ApiCommentReaction (+1 more)

### Community 40 - "(app)/layout.tsx"
Cohesion: 0.38
Nodes (5): AppLayout(), dynamic, AppShell(), AppUser, toAppUser()

### Community 41 - "api/client.ts"
Cohesion: 0.05
Nodes (74): VideoCard(), DatePicker(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), Textarea() (+66 more)

## Knowledge Gaps
- **190 isolated node(s):** `nextConfig`, `dynamic`, `metadata`, `plusJakartaSans`, `jetbrainsMono` (+185 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `ai-transcripts-section.tsx`, `button.tsx`, `library-controls.tsx`, `dependencies`, `account-section.tsx`, `new-recording-dialog.tsx`, `app-shell.tsx`, `settings-view.tsx`, `upload-progress.tsx`, `folder-tree.tsx`, `badge.tsx`, `share-dialog.tsx`, `sidebar-content.tsx`, `video-card.tsx`, `reaction-bar.tsx`, `skeleton.tsx`, `(app)/layout.tsx`, `api/client.ts`?**
  _High betweenness centrality (0.254) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Why does `react` connect `dependencies` to `api/client.ts`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **What connects `nextConfig`, `dynamic`, `metadata` to the rest of the system?**
  _190 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0963265306122449 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._