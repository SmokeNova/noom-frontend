# Graph Report - noom-frontend  (2026-09-21)

## Corpus Check
- 183 files · ~61,004 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 853 nodes · 2047 edges · 35 communities (26 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `feefd274`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- public-video-view.tsx
- use-recording-upload.ts
- owner-video-view.tsx
- devDependencies
- processing/page.tsx
- finalize.ts
- compilerOptions
- dependencies
- app/layout.tsx
- components.json
- api/client.ts
- reportError
- use-transcript.ts
- { signIn, signUp, signOut }
- AGENTS.md
- videos.ts
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- post-commit
- Noom frontend
- post-checkout
- CLAUDE.md
- email-verification-form.tsx
- cn
- multipart.ts
- skeleton.tsx
- sentry-privacy.ts
- new-recording-dialog.tsx
- dal.ts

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
- `OnboardingLayout()` --calls--> `requireOnboardingUser()`  [EXTRACTED]
  src/app/onboarding/layout.tsx → src/lib/auth/dal.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (35 total, 9 thin omitted)

### Community 0 - "public-video-view.tsx"
Cohesion: 0.06
Nodes (50): metadata, NewRecordingButton(), RecordingLauncherValue, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+42 more)

### Community 1 - "use-recording-upload.ts"
Cohesion: 0.27
Nodes (12): revalidateLibraryAction(), useTranscriptPreference(), ApiVideo, FinalizedRecording, detailFor(), ProcessingPhase, requestTranscript(), surfaceToRecordingMode() (+4 more)

### Community 2 - "owner-video-view.tsx"
Cohesion: 0.08
Nodes (37): AiTranscriptsSection(), DefaultVisibility, RecordingDefaultsSection(), VISIBILITY_OPTIONS, QuotaMeter(), Switch(), toast, EditableVideoTitle() (+29 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "processing/page.tsx"
Cohesion: 0.21
Nodes (9): formatBytes(), RecordProcessingPage(), ProcessingStep, STEPS, UploadProgress(), LoadingScreen(), SIZES, Spinner() (+1 more)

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
Cohesion: 0.22
Nodes (7): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), ThemeProvider(), Toaster(), TooltipProvider()

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "api/client.ts"
Cohesion: 0.10
Nodes (19): AnalyticsPanel(), percent(), RetentionChart(), ApiAnalytics, ApiError, ApiErrorDetail, ApiMe, CompletedPart (+11 more)

### Community 12 - "reportError"
Cohesion: 0.06
Nodes (43): AppError(), RootError(), GlobalError(), NotFound(), signedInUser(), completeOnboarding(), CompleteOnboardingResult, OnboardingTranscriptsPage() (+35 more)

### Community 14 - "use-transcript.ts"
Cohesion: 0.17
Nodes (13): ApiTranscript, transcriptsApi, watchTranscriptApi, extractAudio(), ExtractAudioError, ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES (+5 more)

### Community 17 - "videos.ts"
Cohesion: 0.08
Nodes (28): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+20 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 34 - "email-verification-form.tsx"
Cohesion: 0.07
Nodes (47): react, react, metadata, metadata, metadata, AuthScreen(), EmailVerificationForm(), ForgotPasswordScreen() (+39 more)

### Community 36 - "cn"
Cohesion: 0.05
Nodes (61): dynamic, OnboardingLayout(), AppHeader(), BrandMark(), BrandWordmark(), TextFieldProps, VideoThumb(), PILLS (+53 more)

### Community 40 - "multipart.ts"
Cohesion: 0.20
Nodes (14): assertSliceMatches(), delay(), putPart(), putPartWithRetry(), sliceFor(), throwIfAborted(), uploadAllParts(), UploadAllPartsArgs (+6 more)

### Community 45 - "sentry-privacy.ts"
Cohesion: 0.21
Nodes (14): onRouterTransitionStart, onRequestError, register(), sampleRate(), sentryRuntimeOptions(), sanitizeOperationPath(), sanitizePath(), sanitizeRouteText() (+6 more)

### Community 47 - "new-recording-dialog.tsx"
Cohesion: 0.05
Nodes (54): ThemeToggle(), NewRecordingDialog(), SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL, formatBytes(), RecoveryPrompt() (+46 more)

### Community 50 - "dal.ts"
Cohesion: 0.05
Nodes (51): AppLayout(), dynamic, generateMetadata(), OwnerVideoPage(), metadata, SettingsPage(), LoginPage(), metadata (+43 more)

## Knowledge Gaps
- **194 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+189 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `public-video-view.tsx`, `email-verification-form.tsx`, `owner-video-view.tsx`, `processing/page.tsx`, `skeleton.tsx`, `api/client.ts`, `reportError`, `new-recording-dialog.tsx`, `dal.ts`?**
  _High betweenness centrality (0.244) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `email-verification-form.tsx`, `devDependencies`?**
  _High betweenness centrality (0.159) - this node is a cross-community bridge._
- **Why does `InputOTPSlot()` connect `email-verification-form.tsx` to `cn`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _194 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `public-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06054054054054054 - nodes in this community are weakly interconnected._
- **Should `owner-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08295625942684766 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._