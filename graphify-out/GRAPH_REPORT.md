# Graph Report - noom-frontend  (2026-08-10)

## Corpus Check
- 181 files · ~85,733 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 899 nodes · 2162 edges · 47 communities (39 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7bd9d520`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public-video-view.tsx
- use-recording-upload.ts
- utils.ts
- devDependencies
- button.tsx
- processing/page.tsx
- compilerOptions
- dependencies
- settings-view.tsx
- recovery-prompt.tsx
- components.json
- dal.ts
- app-shell.tsx
- account-section.tsx
- server.ts
- { signIn, signUp, signOut }
- AGENTS.md
- api/client.ts
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- folder-tree.tsx
- post-commit
- Noom — web app
- post-checkout
- new-recording-dialog.tsx
- CLAUDE.md
- videos.ts
- dialog.tsx
- transcript-panel.tsx
- cn
- sign-in-form.tsx
- owner-video-view.tsx
- comments-panel.tsx
- watch.ts
- folder-dialog.tsx
- recording-banner.tsx
- format.ts
- share-dialog.tsx
- toast.tsx
- v/[slug]/page.tsx
- recorder-store.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 164 edges
2. `Button()` - 52 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 15 edges
6. `getMyFolders` - 14 edges
7. `plural()` - 14 edges
8. `Noom — web app` - 14 edges
9. `flattenFolders()` - 13 edges
10. `useRecorderStore` - 13 edges

## Surprising Connections (you probably didn't know these)
- `DatePicker()` --references--> `react`  [EXTRACTED]
  src/components/ui/date-picker.tsx → package.json
- `CalendarDayButton()` --references--> `react`  [EXTRACTED]
  src/components/ui/calendar.tsx → package.json
- `FolderLink()` --calls--> `cn()`  [EXTRACTED]
  src/components/app-shell/folder-tree.tsx → src/lib/utils.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (47 total, 8 thin omitted)

### Community 0 - "public-video-view.tsx"
Cohesion: 0.40
Nodes (6): PublicVideoView(), isActive(), TranscriptList(), toChapters(), toTranscriptLines(), TranscriptLine

### Community 1 - "use-recording-upload.ts"
Cohesion: 0.08
Nodes (41): revalidateLibraryAction(), useTranscriptPreference(), ProcessingStep, ApiVideo, CompletedPart, CreateVideoInput, PartUrl, uploadApi (+33 more)

### Community 2 - "utils.ts"
Cohesion: 0.27
Nodes (6): AiTranscriptsSection(), Badge(), badgeVariants, QuotaMeter(), Switch(), meApi

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.08
Nodes (39): RootError(), NotFound(), signedInUser(), OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, WatchError() (+31 more)

### Community 5 - "processing/page.tsx"
Cohesion: 0.18
Nodes (15): formatBytes(), RecordProcessingPage(), LibraryControls(), useRecordingFolders(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel() (+7 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (44): @base-ui/react, better-auth, class-variance-authority, clsx, date-fns, @hookform/resolvers, lucide-react, mediabunny (+36 more)

### Community 8 - "settings-view.tsx"
Cohesion: 0.08
Nodes (27): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), SettingsView(), THEME_TILES, TOGGLES (+19 more)

### Community 9 - "recovery-prompt.tsx"
Cohesion: 0.20
Nodes (9): formatBytes(), RecoveryPrompt(), findRecoverableRecording(), OpfsRecordingBuffer, persistFinalized(), RecoverableRecording, removeSession(), root() (+1 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "dal.ts"
Cohesion: 0.08
Nodes (31): AppLayout(), dynamic, metadata, SettingsPage(), dynamic, OnboardingLayout(), OnboardingTranscriptsPage(), FEATURES (+23 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.19
Nodes (8): AppShell(), Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 13 - "account-section.tsx"
Cohesion: 0.12
Nodes (18): AccountSection(), LoadingScreen(), SIZES, Spinner(), SpinnerSize, toast, SuggestedTitle(), transcriptsApi (+10 more)

### Community 14 - "server.ts"
Cohesion: 0.10
Nodes (21): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+13 more)

### Community 17 - "api/client.ts"
Cohesion: 0.13
Nodes (11): ApiChapter, ApiError, ApiErrorDetail, ApiMe, ApiTranscriptSegment, commentsApi, foldersApi, UpdateVideoInput (+3 more)

### Community 24 - "folder-tree.tsx"
Cohesion: 0.13
Nodes (16): containsPath(), FolderLink(), FolderRow(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+8 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.10
Nodes (20): Codebase map, Comments and views, Conventions, Deployment, Environment, Error handling, and the crash that was not obvious, Folders and the library, Getting started (+12 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "new-recording-dialog.tsx"
Cohesion: 0.16
Nodes (16): NewRecordingDialog(), QUALITIES, SOURCES, CaptureError, DISPLAY_SURFACE_HINT, DisplayCaptureResult, DisplaySurface, getDisplayCapture() (+8 more)

### Community 30 - "videos.ts"
Cohesion: 0.07
Nodes (48): FolderPage(), generateMetadata(), FoldersPage(), metadata, metadata, generateMetadata(), OwnerVideoPage(), dynamic (+40 more)

### Community 31 - "dialog.tsx"
Cohesion: 0.19
Nodes (9): Dialog(), DialogBody(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle() (+1 more)

### Community 32 - "transcript-panel.tsx"
Cohesion: 0.15
Nodes (19): messageFor(), STAGE_LABEL, TranscriptPanel(), ApiTranscript, watchTranscriptApi, extractAudio(), ExtractAudioError, ExtractAudioFailure (+11 more)

### Community 33 - "cn"
Cohesion: 0.14
Nodes (19): STEPS, UploadProgress(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+11 more)

### Community 34 - "sign-in-form.tsx"
Cohesion: 0.07
Nodes (35): metadata, metadata, AuthScreen(), SignInForm(), SignUpForm(), TextField, authClient, AuthClientError (+27 more)

### Community 35 - "owner-video-view.tsx"
Cohesion: 0.23
Nodes (12): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), ChaptersList(), isActive(), PLACEHOLDER_BY_STATUS (+4 more)

### Community 36 - "comments-panel.tsx"
Cohesion: 0.33
Nodes (11): CommentsPanel(), countAll(), ApiComment, applyReaction(), flattenComments(), commentsKey(), useComments(), useDeleteComment() (+3 more)

### Community 38 - "watch.ts"
Cohesion: 0.24
Nodes (9): EmbedPage(), metadata, generateMetadata(), EmbedPlayer(), ApiWatchVideo, getWatchVideo, WatchResult, watchResultForStatus() (+1 more)

### Community 39 - "folder-dialog.tsx"
Cohesion: 0.27
Nodes (7): countLabel(), FolderDialog(), FolderDialogMode, TextFieldProps, Input(), Label(), PasswordInput

### Community 40 - "recording-banner.tsx"
Cohesion: 0.29
Nodes (11): LiveBar(), RecordingBanner(), SURFACE_LABEL, MIME_CANDIDATES, mixAudioTracks(), pickSupportedMimeType(), stopStream(), isOpfsSupported() (+3 more)

### Community 41 - "format.ts"
Cohesion: 0.09
Nodes (23): LibrarySkeleton(), DatePicker(), Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger() (+15 more)

### Community 43 - "share-dialog.tsx"
Cohesion: 0.29
Nodes (10): API_VISIBILITY, GRANT_STATE_LABEL, PRIVACY_OPTIONS, ShareDialog(), accessApi, ApiAccessGrant, copyText(), relativeShareUrl() (+2 more)

### Community 44 - "toast.tsx"
Cohesion: 0.18
Nodes (6): ToastAction(), ToastClose(), ToastContent(), ToastDescription(), ToastTitle(), ToastViewport()

### Community 45 - "v/[slug]/page.tsx"
Cohesion: 0.33
Nodes (6): claimInvite(), PublicVideoPage(), ExpiredGate(), PasswordGate(), SignInGate(), watchApi

### Community 46 - "recorder-store.ts"
Cohesion: 0.25
Nodes (7): DisplaySurface, liveSessionDefaults, MediaPermissionState, RecorderPhase, RecordingQuality, RecordingSource, setupDefaults

## Knowledge Gaps
- **198 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+193 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `public-video-view.tsx`, `utils.ts`, `button.tsx`, `processing/page.tsx`, `dependencies`, `settings-view.tsx`, `dal.ts`, `app-shell.tsx`, `account-section.tsx`, `folder-tree.tsx`, `videos.ts`, `dialog.tsx`, `owner-video-view.tsx`, `comments-panel.tsx`, `folder-dialog.tsx`, `recording-banner.tsx`, `format.ts`, `share-dialog.tsx`, `toast.tsx`?**
  _High betweenness centrality (0.275) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Why does `react` connect `dependencies` to `format.ts`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _198 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-recording-upload.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0797979797979798 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07539682539682539 - nodes in this community are weakly interconnected._