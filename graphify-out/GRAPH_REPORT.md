# Graph Report - noom-frontend  (2026-08-30)

## Corpus Check
- 161 files · ~57,503 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 800 nodes · 1757 edges · 48 communities (32 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `34f7069c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- reportError
- public-video-view.tsx
- utils.ts
- devDependencies
- account-section.tsx
- dal.ts
- compilerOptions
- dependencies
- toast.tsx
- requireOnboardedUser
- components.json
- server.ts
- record/layout.tsx
- settings-view.tsx
- [slug]/page.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- upload-progress.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- Int
- post-commit
- Noom frontend
- post-checkout
- Bool
- CLAUDE.md
- library-view.tsx
- Encodable
- Path
- String
- sign-in-form.tsx
- video-detail-layout.tsx
- cn
- Namespace
- api/client.ts
- skeleton.tsx
- button.tsx
- new-recording-dialog.tsx
- Int
- app-header.tsx
- route.ts
- share-dialog.tsx
- videos.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 108 edges
2. `reportError()` - 45 edges
3. `Button()` - 39 edges
4. `compilerOptions` - 16 edges
5. `useRecordingUpload()` - 14 edges
6. `OpfsRecordingBuffer` - 11 edges
7. `formatClock()` - 11 edges
8. `requireOnboardedUser()` - 10 edges
9. `scrubText()` - 10 edges
10. `removeSession()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `RecordLayout()` --calls--> `requireOnboardedUser()`  [EXTRACTED]
  src/app/record/layout.tsx → src/lib/auth/dal.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `ProgressTrack()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/progress.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (48 total, 16 thin omitted)

### Community 0 - "reportError"
Cohesion: 0.09
Nodes (34): AppError(), deleteVideoAction(), RootError(), GlobalError(), WatchError(), DeleteDialog(), onRouterTransitionStart, onRequestError (+26 more)

### Community 1 - "public-video-view.tsx"
Cohesion: 0.06
Nodes (55): PrivacyBadge(), STYLES, VideoCard(), LABELS, VideoStatusBadge(), VideoThumb(), RecordingPreviewPlayer(), AnalyticsPanel() (+47 more)

### Community 2 - "utils.ts"
Cohesion: 0.30
Nodes (6): TextFieldProps, ALL_STEPS, OnboardingProgress(), Input(), Label(), PasswordInput

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "account-section.tsx"
Cohesion: 0.19
Nodes (10): LoadingScreen(), SIZES, Spinner(), SpinnerSize, AVATAR, AVATAR_ERROR_MESSAGE, AvatarError, prepareAvatar() (+2 more)

### Community 5 - "dal.ts"
Cohesion: 0.24
Nodes (10): LoginPage(), metadata, metadata, SignUpPage(), AuthScreen(), SignInForm(), SignUpForm(), getMe (+2 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, media-chrome, mediabunny (+35 more)

### Community 8 - "toast.tsx"
Cohesion: 0.07
Nodes (15): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), ThemeProvider(), toast, Toaster(), TooltipContent() (+7 more)

### Community 9 - "requireOnboardedUser"
Cohesion: 0.33
Nodes (7): generateMetadata(), OwnerVideoPage(), metadata, SettingsPage(), SettingsView(), getMyVideo, requireOnboardedUser()

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "server.ts"
Cohesion: 0.39
Nodes (6): ApiFailure, apiFetch(), apiJson(), toUnreachable(), serverEnv, serverEnvSchema

### Community 12 - "record/layout.tsx"
Cohesion: 0.33
Nodes (5): dynamic, RecordLayout(), TranscriptPreferenceContext, TranscriptPreferenceProvider(), useTranscriptPreference()

### Community 13 - "settings-view.tsx"
Cohesion: 0.17
Nodes (11): AccountSection(), AiTranscriptsSection(), DefaultVisibility, RecordingDefaultsSection(), VISIBILITY_OPTIONS, THEME_TILES, QuotaMeter(), Switch() (+3 more)

### Community 14 - "[slug]/page.tsx"
Cohesion: 0.36
Nodes (6): generateMetadata(), PublicVideoPage(), PublicVideoView(), ApiWatchVideo, getWatchVideo, WatchResult

### Community 17 - "upload-progress.tsx"
Cohesion: 0.24
Nodes (8): ProcessingStep, STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 30 - "library-view.tsx"
Cohesion: 0.11
Nodes (24): metadata, NewRecordingButton(), RecordingLauncherContext, RecordingLauncherValue, EmptyState(), LibraryControls(), LibraryView(), SelectContent() (+16 more)

### Community 34 - "sign-in-form.tsx"
Cohesion: 0.06
Nodes (46): completeOnboarding(), CompleteOnboardingResult, OnboardingLayout(), OnboardingTranscriptsPage(), OnboardingWorkspacePage(), SignOutButton(), FormError(), TextField (+38 more)

### Community 35 - "video-detail-layout.tsx"
Cohesion: 0.43
Nodes (6): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), VideoDetailTab

### Community 36 - "cn"
Cohesion: 0.16
Nodes (16): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), DropdownMenuCheckboxItem(), DropdownMenuContent() (+8 more)

### Community 40 - "api/client.ts"
Cohesion: 0.05
Nodes (54): revalidateLibraryAction(), SuggestedTitle(), VideoDownloadButtonProps, ApiChapter, ApiError, ApiErrorDetail, ApiMe, ApiTranscriptSegment (+46 more)

### Community 45 - "button.tsx"
Cohesion: 0.14
Nodes (17): NotFound(), signedInUser(), dynamic, FEATURES, hasSession(), WatchNotFound(), BrandMark(), BrandWordmark() (+9 more)

### Community 47 - "new-recording-dialog.tsx"
Cohesion: 0.06
Nodes (50): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+42 more)

### Community 50 - "app-header.tsx"
Cohesion: 0.20
Nodes (13): AppLayout(), dynamic, AppHeader(), AppShell(), DropdownMenu(), DropdownMenuTrigger(), AppUser, initialsOf() (+5 more)

### Community 53 - "route.ts"
Cohesion: 0.20
Nodes (10): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+2 more)

### Community 55 - "share-dialog.tsx"
Cohesion: 0.29
Nodes (10): ThemeToggle(), DialogBody(), PRIVACY_OPTIONS, ShareDialog(), subscribe(), useIsClient(), copyText(), relativeShareUrl() (+2 more)

### Community 57 - "videos.ts"
Cohesion: 0.24
Nodes (7): ApiVideoPage, ApiError, formatCreatedAt(), formatDuration(), LibraryQuery, toVideo(), VideoSort

## Knowledge Gaps
- **192 isolated node(s):** `Product surfaces`, `Architecture`, `Errors and user feedback`, `Routes`, `Local development` (+187 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `public-video-view.tsx`, `utils.ts`, `sign-in-form.tsx`, `account-section.tsx`, `video-detail-layout.tsx`, `toast.tsx`, `requireOnboardedUser`, `skeleton.tsx`, `button.tsx`, `settings-view.tsx`, `new-recording-dialog.tsx`, `upload-progress.tsx`, `app-header.tsx`, `share-dialog.tsx`, `library-view.tsx`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `reportError()` connect `reportError` to `sign-in-form.tsx`, `account-section.tsx`, `api/client.ts`, `button.tsx`, `new-recording-dialog.tsx`, `route.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `reportError`, `public-video-view.tsx`, `sign-in-form.tsx`, `utils.ts`, `account-section.tsx`, `cn`, `toast.tsx`, `api/client.ts`, `settings-view.tsx`, `new-recording-dialog.tsx`, `app-header.tsx`, `share-dialog.tsx`, `library-view.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `Product surfaces`, `Architecture`, `Errors and user feedback` to the rest of the system?**
  _192 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `reportError` be split into smaller, more focused modules?**
  _Cohesion score 0.08788159111933395 - nodes in this community are weakly interconnected._
- **Should `public-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05925925925925926 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._