# Graph Report - noom-frontend  (2026-09-20)

## Corpus Check
- 183 files · ~60,769 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 838 nodes · 1869 edges · 45 communities (29 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `41016f29`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- library-view.tsx
- owner-video-view.tsx
- account-section.tsx
- devDependencies
- routes.ts
- auth-screen.tsx
- compilerOptions
- dependencies
- toast.tsx
- components.json
- api/client.ts
- button.tsx
- analytics-panel.tsx
- use-transcript.ts
- { signIn, signUp, signOut }
- AGENTS.md
- types.ts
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
- public-video-view.tsx
- Encodable
- Path
- String
- email-verification-form.tsx
- video-player.tsx
- cn
- Namespace
- use-recording-upload.ts
- skeleton.tsx
- reportError
- new-recording-dialog.tsx
- Int
- dal.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 110 edges
2. `reportError()` - 48 edges
3. `Button()` - 43 edges
4. `compilerOptions` - 16 edges
5. `useRecordingUpload()` - 14 edges
6. `OpfsRecordingBuffer` - 11 edges
7. `formatClock()` - 11 edges
8. `requireOnboardedUser()` - 10 edges
9. `scrubText()` - 10 edges
10. `removeSession()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `InputOTPSlot()` --references--> `react`  [EXTRACTED]
  src/components/ui/input-otp.tsx → package.json
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `SelectGroup()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/select.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (45 total, 16 thin omitted)

### Community 0 - "library-view.tsx"
Cohesion: 0.11
Nodes (22): metadata, NewRecordingButton(), RecordingLauncherValue, EmptyState(), LibraryControls(), LibraryView(), SelectContent(), SelectGroup() (+14 more)

### Community 1 - "owner-video-view.tsx"
Cohesion: 0.28
Nodes (12): DeleteDialog(), OwnerVideoView(), messageFor(), STAGE_LABEL, TranscriptPanel(), plural(), isRetryable(), toChapters() (+4 more)

### Community 2 - "account-section.tsx"
Cohesion: 0.11
Nodes (20): LoadingScreen(), SIZES, Spinner(), SpinnerSize, SuggestedTitle(), transcriptsApi, AVATAR, AVATAR_ERROR_MESSAGE (+12 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "routes.ts"
Cohesion: 0.16
Nodes (15): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), NEXT_PARAM, ONBOARDING_START, PROTECTED_PREFIXES, safeNextPath() (+7 more)

### Community 5 - "auth-screen.tsx"
Cohesion: 0.07
Nodes (22): metadata, metadata, dynamic, FEATURES, metadata, metadata, SignUpPage(), metadata (+14 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, input-otp, lucide-react, media-chrome (+35 more)

### Community 8 - "toast.tsx"
Cohesion: 0.09
Nodes (9): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), ThemeProvider(), toast, Toaster(), TooltipContent() (+1 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "api/client.ts"
Cohesion: 0.12
Nodes (14): ApiChapter, ApiError, ApiErrorDetail, ApiMe, ApiTranscriptSegment, CompletedPart, CreateVideoInput, PartUrl (+6 more)

### Community 12 - "button.tsx"
Cohesion: 0.10
Nodes (28): NotFound(), signedInUser(), completeOnboarding(), CompleteOnboardingResult, OnboardingLayout(), OnboardingTranscriptsPage(), OnboardingWorkspacePage(), hasSession() (+20 more)

### Community 13 - "analytics-panel.tsx"
Cohesion: 0.23
Nodes (11): AnalyticsPanel(), percent(), RetentionChart(), isActive(), TranscriptList(), ApiAnalytics, videosApi, formatClock() (+3 more)

### Community 14 - "use-transcript.ts"
Cohesion: 0.19
Nodes (12): ApiTranscript, watchTranscriptApi, extractAudio(), ExtractAudioError, ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES, withTimeout() (+4 more)

### Community 17 - "types.ts"
Cohesion: 0.24
Nodes (9): PrivacyBadge(), STYLES, VideoCard(), LABELS, VideoStatusBadge(), TranscriptStatus, Video, VideoPrivacy (+1 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 30 - "public-video-view.tsx"
Cohesion: 0.27
Nodes (6): VideoThumb(), ChaptersList(), isActive(), VideoDownloadButton(), VideoDownloadButtonProps, notify

### Community 34 - "email-verification-form.tsx"
Cohesion: 0.10
Nodes (34): react, react, EmailVerificationForm(), FormError(), TextField, TextFieldProps, Input(), InputOTP() (+26 more)

### Community 35 - "video-player.tsx"
Cohesion: 0.27
Nodes (6): RecordingPreviewPlayer(), MediaChromePlayer(), PLAYBACK_RATES, PLACEHOLDER_BY_STATUS, VideoPlayer(), Chapter

### Community 36 - "cn"
Cohesion: 0.06
Nodes (56): ThemeToggle(), ProcessingStep, STEPS, UploadProgress(), AccountSection(), AiTranscriptsSection(), DefaultVisibility, RecordingDefaultsSection() (+48 more)

### Community 40 - "use-recording-upload.ts"
Cohesion: 0.10
Nodes (35): revalidateLibraryAction(), ApiVideo, containerOf(), FinalizedRecording, FinalizeOptions, finalizeRecording(), FinalizeStage, posterFrame() (+27 more)

### Community 45 - "reportError"
Cohesion: 0.07
Nodes (40): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+32 more)

### Community 47 - "new-recording-dialog.tsx"
Cohesion: 0.06
Nodes (51): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+43 more)

### Community 50 - "dal.ts"
Cohesion: 0.05
Nodes (45): AppLayout(), dynamic, deleteVideoAction(), generateMetadata(), OwnerVideoPage(), metadata, SettingsPage(), dynamic (+37 more)

## Knowledge Gaps
- **195 isolated node(s):** `metadata`, `metadata`, `metadata`, `name`, `version` (+190 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `email-verification-form.tsx`, `devDependencies`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Why does `cn()` connect `cn` to `library-view.tsx`, `email-verification-form.tsx`, `account-section.tsx`, `video-player.tsx`, `auth-screen.tsx`, `toast.tsx`, `skeleton.tsx`, `button.tsx`, `analytics-panel.tsx`, `new-recording-dialog.tsx`, `types.ts`, `dal.ts`, `public-video-view.tsx`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **What connects `metadata`, `metadata`, `metadata` to the rest of the system?**
  _195 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `library-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11494252873563218 - nodes in this community are weakly interconnected._
- **Should `account-section.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11076923076923077 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `auth-screen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07307692307692308 - nodes in this community are weakly interconnected._