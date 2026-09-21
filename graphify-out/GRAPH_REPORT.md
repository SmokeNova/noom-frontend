# Graph Report - noom-frontend  (2026-09-21)

## Corpus Check
- 189 files · ~62,093 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 871 nodes · 2080 edges · 48 communities (39 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ad2061db`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- api/client.ts
- use-recording-upload.ts
- account-section.tsx
- devDependencies
- processing/page.tsx
- finalize.ts
- compilerOptions
- dependencies
- app/layout.tsx
- components.json
- useAppDataInvalidation
- reportError
- transcripts-step.tsx
- library-view.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- app-header.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- opfs.ts
- post-commit
- Noom frontend
- post-checkout
- app-shell.tsx
- CLAUDE.md
- dialog.tsx
- button.tsx
- recording-banner.tsx
- dal.ts
- email-verification-form.tsx
- settings-view.tsx
- cn
- utils.ts
- share-dialog.tsx
- multipart.ts
- skeleton.tsx
- routes.ts
- video-detail-layout.tsx
- recorder-store.ts
- sentry-privacy.ts
- capture.ts
- requireOnboardedUser

## God Nodes (most connected - your core abstractions)
1. `cn()` - 125 edges
2. `reportError()` - 48 edges
3. `Button()` - 44 edges
4. `useAppDataInvalidation()` - 19 edges
5. `useRecordingUpload()` - 17 edges
6. `compilerOptions` - 16 edges
7. `useRecorderStore` - 13 edges
8. `NewRecordingDialog()` - 11 edges
9. `formatClock()` - 11 edges
10. `plural()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `InputOTPSlot()` --references--> `react`  [EXTRACTED]
  src/components/ui/input-otp.tsx → package.json
- `AvatarBadge()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarGroup()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `AvatarGroupCount()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/avatar.tsx → src/lib/utils.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (48 total, 9 thin omitted)

### Community 0 - "api/client.ts"
Cohesion: 0.05
Nodes (68): PrivacyBadge(), STYLES, VideoCard(), LABELS, VideoStatusBadge(), VideoThumb(), AnalyticsPanel(), percent() (+60 more)

### Community 1 - "use-recording-upload.ts"
Cohesion: 0.15
Nodes (18): TranscriptPreferenceContext, useTranscriptPreference(), ProcessingStep, ApiVideo, extractAudio(), ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES (+10 more)

### Community 2 - "account-section.tsx"
Cohesion: 0.12
Nodes (18): SuggestedTitle(), VideoDownloadButtonProps, transcriptsApi, watchApi, AVATAR, AVATAR_ERROR_MESSAGE, AvatarError, prepareAvatar() (+10 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "processing/page.tsx"
Cohesion: 0.31
Nodes (5): formatBytes(), RecordProcessingPage(), RecordingPreviewPlayer(), STEPS, UploadProgress()

### Community 5 - "finalize.ts"
Cohesion: 0.31
Nodes (10): containerOf(), FinalizeOptions, finalizeRecording(), FinalizeStage, posterFrame(), probe(), Probed, remux() (+2 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, input-otp, lucide-react, media-chrome (+35 more)

### Community 8 - "app/layout.tsx"
Cohesion: 0.09
Nodes (23): jetbrainsMono, metadata, plusJakartaSans, isMaintenanceEvent(), MaintenanceEvent, MaintenanceWatcher(), QueryProvider(), ThemeProvider() (+15 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "useAppDataInvalidation"
Cohesion: 0.19
Nodes (12): AiTranscriptsSection(), DefaultVisibility, RecordingDefaultsSection(), VISIBILITY_OPTIONS, QuotaMeter(), Switch(), EditableVideoTitle(), meApi (+4 more)

### Community 12 - "reportError"
Cohesion: 0.05
Nodes (52): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+44 more)

### Community 13 - "transcripts-step.tsx"
Cohesion: 0.07
Nodes (26): metadata, dynamic, OnboardingLayout(), OnboardingTranscriptsPage(), OnboardingWorkspacePage(), FEATURES, metadata, metadata (+18 more)

### Community 14 - "library-view.tsx"
Cohesion: 0.12
Nodes (21): metadata, NewRecordingButton(), RecordingLauncherContext, RecordingLauncherValue, EmptyState(), LibraryControls(), LibraryView(), LoadingScreen() (+13 more)

### Community 17 - "app-header.tsx"
Cohesion: 0.11
Nodes (18): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), DropdownMenu(), DropdownMenuCheckboxItem() (+10 more)

### Community 24 - "opfs.ts"
Cohesion: 0.18
Nodes (9): formatBytes(), RecoveryPrompt(), findRecoverableRecording(), OpfsRecordingBuffer, persistFinalized(), RecoverableRecording, removeSession(), root() (+1 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "app-shell.tsx"
Cohesion: 0.26
Nodes (10): AppHeader(), AppShell(), AppUser, initialsOf(), toAppUser(), Me, LibrarySummary, recordingBlockedReason() (+2 more)

### Community 30 - "dialog.tsx"
Cohesion: 0.24
Nodes (8): Dialog(), DialogBody(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle()

### Community 31 - "button.tsx"
Cohesion: 0.28
Nodes (6): SignOutButton(), OnboardingNav(), PRIVACY_OPTIONS, Button(), buttonVariants, endSession()

### Community 32 - "recording-banner.tsx"
Cohesion: 0.36
Nodes (9): LiveBar(), RecordingBanner(), SURFACE_LABEL, mixAudioTracks(), stopStream(), isOpfsSupported(), newSessionId(), useRecordingSession() (+1 more)

### Community 33 - "dal.ts"
Cohesion: 0.31
Nodes (7): LoginPage(), metadata, metadata, SignUpPage(), SignUpForm(), redirectAuthenticatedUser(), SESSION_COOKIE_NAMES

### Community 34 - "email-verification-form.tsx"
Cohesion: 0.10
Nodes (39): react, react, EmailVerificationForm(), SignInForm(), FormError(), TextField, InputOTP(), InputOTPGroup() (+31 more)

### Community 35 - "settings-view.tsx"
Cohesion: 0.31
Nodes (6): ThemeToggle(), AccountSection(), SettingsView(), THEME_TILES, subscribe(), useIsClient()

### Community 36 - "cn"
Cohesion: 0.11
Nodes (24): Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue(), SelectContent(), SelectGroup(), SelectItem() (+16 more)

### Community 38 - "utils.ts"
Cohesion: 0.44
Nodes (4): TextFieldProps, Input(), Label(), PasswordInput

### Community 39 - "share-dialog.tsx"
Cohesion: 0.44
Nodes (7): PRIVACY_OPTIONS, ShareDialog(), videosApi, copyText(), relativeShareUrl(), shareUrlFor(), withoutScheme()

### Community 40 - "multipart.ts"
Cohesion: 0.13
Nodes (18): ApiError, CompletedPart, CreateVideoInput, uploadApi, assertSliceMatches(), delay(), putPart(), putPartWithRetry() (+10 more)

### Community 42 - "routes.ts"
Cohesion: 0.33
Nodes (8): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), ONBOARDING_START, PROTECTED_PREFIXES, safeNextPath(), SIGNED_IN_HOME

### Community 43 - "video-detail-layout.tsx"
Cohesion: 0.43
Nodes (6): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), VideoDetailTab

### Community 44 - "recorder-store.ts"
Cohesion: 0.29
Nodes (6): DisplaySurface, liveSessionDefaults, MediaPermissionState, RecorderPhase, RecordingSource, setupDefaults

### Community 45 - "sentry-privacy.ts"
Cohesion: 0.21
Nodes (14): onRouterTransitionStart, onRequestError, register(), sampleRate(), sentryRuntimeOptions(), sanitizeOperationPath(), sanitizePath(), sanitizeRouteText() (+6 more)

### Community 47 - "capture.ts"
Cohesion: 0.15
Nodes (16): NewRecordingDialog(), SOURCES, CaptureError, DISPLAY_SURFACE_HINT, DisplayCaptureResult, DisplaySurface, getDisplayCapture(), getMicStream() (+8 more)

### Community 50 - "requireOnboardedUser"
Cohesion: 0.17
Nodes (12): AppLayout(), dynamic, generateMetadata(), OwnerVideoPage(), metadata, SettingsPage(), dynamic, RecordLayout() (+4 more)

## Knowledge Gaps
- **198 isolated node(s):** `Product surfaces`, `Architecture`, `Errors and user feedback`, `Routes`, `Local development` (+193 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `api/client.ts`, `recording-banner.tsx`, `email-verification-form.tsx`, `settings-view.tsx`, `processing/page.tsx`, `utils.ts`, `share-dialog.tsx`, `skeleton.tsx`, `useAppDataInvalidation`, `reportError`, `transcripts-step.tsx`, `library-view.tsx`, `video-detail-layout.tsx`, `app-header.tsx`, `app-shell.tsx`, `dialog.tsx`, `button.tsx`?**
  _High betweenness centrality (0.240) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `email-verification-form.tsx`, `devDependencies`?**
  _High betweenness centrality (0.156) - this node is a cross-community bridge._
- **Why does `InputOTPSlot()` connect `email-verification-form.tsx` to `cn`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **What connects `Product surfaces`, `Architecture`, `Errors and user feedback` to the rest of the system?**
  _198 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `api/client.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05219072164948454 - nodes in this community are weakly interconnected._
- **Should `account-section.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12318840579710146 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._