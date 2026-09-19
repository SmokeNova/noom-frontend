# Graph Report - noom-frontend  (2026-09-19)

## Corpus Check
- 181 files · ~60,537 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 832 nodes · 1848 edges · 43 communities (27 shown, 16 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b334a11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sentry-privacy.ts
- public-video-view.tsx
- dal.ts
- devDependencies
- proxy.ts
- brand-mark.tsx
- compilerOptions
- dependencies
- account-section.tsx
- components.json
- server.ts
- requireOnboardedUser
- [slug]/page.tsx
- { signIn, signUp, signOut }
- AGENTS.md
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
- Encodable
- Path
- String
- button.tsx
- cn
- Namespace
- api/client.ts
- skeleton.tsx
- reportError
- new-recording-dialog.tsx
- Int
- app-shell.tsx
- share-dialog.tsx
- videos.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 109 edges
2. `reportError()` - 47 edges
3. `Button()` - 41 edges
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
- `SettingsPage()` --calls--> `requireOnboardedUser()`  [EXTRACTED]
  src/app/(app)/settings/page.tsx → src/lib/auth/dal.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (43 total, 16 thin omitted)

### Community 0 - "sentry-privacy.ts"
Cohesion: 0.20
Nodes (15): onRouterTransitionStart, onRequestError, register(), request(), sampleRate(), sentryRuntimeOptions(), sanitizeOperationPath(), sanitizePath() (+7 more)

### Community 1 - "public-video-view.tsx"
Cohesion: 0.06
Nodes (56): PrivacyBadge(), STYLES, VideoCard(), LABELS, VideoStatusBadge(), VideoThumb(), RecordingPreviewPlayer(), AnalyticsPanel() (+48 more)

### Community 2 - "dal.ts"
Cohesion: 0.33
Nodes (9): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), ONBOARDING_START, PROTECTED_PREFIXES, SESSION_COOKIE_NAMES, SIGN_IN_PATH (+1 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "proxy.ts"
Cohesion: 0.31
Nodes (6): NEXT_PARAM, contentSecurityPolicy(), generateNonce(), config, proxy(), withSecurityHeaders()

### Community 5 - "brand-mark.tsx"
Cohesion: 0.09
Nodes (19): metadata, LoginPage(), metadata, dynamic, FEATURES, metadata, metadata, SignUpPage() (+11 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, input-otp, lucide-react, media-chrome (+35 more)

### Community 8 - "account-section.tsx"
Cohesion: 0.05
Nodes (25): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), ThemeProvider(), toast, Toaster(), TooltipContent() (+17 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "server.ts"
Cohesion: 0.39
Nodes (6): ApiFailure, apiFetch(), apiJson(), toUnreachable(), serverEnv, serverEnvSchema

### Community 12 - "requireOnboardedUser"
Cohesion: 0.22
Nodes (10): generateMetadata(), OwnerVideoPage(), dynamic, RecordLayout(), TranscriptPreferenceContext, TranscriptPreferenceProvider(), useTranscriptPreference(), getMyVideo (+2 more)

### Community 14 - "[slug]/page.tsx"
Cohesion: 0.36
Nodes (6): generateMetadata(), PublicVideoPage(), PublicVideoView(), ApiWatchVideo, getWatchVideo, WatchResult

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 34 - "button.tsx"
Cohesion: 0.06
Nodes (49): react, react, completeOnboarding(), CompleteOnboardingResult, OnboardingLayout(), OnboardingTranscriptsPage(), OnboardingWorkspacePage(), EmailVerificationForm() (+41 more)

### Community 36 - "cn"
Cohesion: 0.05
Nodes (56): metadata, SettingsPage(), ThemeToggle(), TextFieldProps, ProcessingStep, STEPS, UploadProgress(), AccountSection() (+48 more)

### Community 40 - "api/client.ts"
Cohesion: 0.06
Nodes (51): revalidateLibraryAction(), ApiChapter, ApiError, ApiErrorDetail, ApiMe, ApiTranscript, ApiTranscriptSegment, ApiVideo (+43 more)

### Community 45 - "reportError"
Cohesion: 0.08
Nodes (36): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+28 more)

### Community 47 - "new-recording-dialog.tsx"
Cohesion: 0.05
Nodes (57): metadata, formatBytes(), RecordProcessingPage(), NewRecordingButton(), RecordingLauncherContext, RecordingLauncherValue, EmptyState(), LibraryControls() (+49 more)

### Community 50 - "app-shell.tsx"
Cohesion: 0.22
Nodes (11): AppLayout(), dynamic, AppHeader(), AppShell(), AppUser, initialsOf(), toAppUser(), Me (+3 more)

### Community 55 - "share-dialog.tsx"
Cohesion: 0.09
Nodes (26): deleteVideoAction(), formatBytes(), RecoveryPrompt(), Dialog(), DialogBody(), DialogContent(), DialogDescription(), DialogFooter() (+18 more)

### Community 57 - "videos.ts"
Cohesion: 0.24
Nodes (7): ApiVideoPage, ApiError, formatCreatedAt(), formatDuration(), LibraryQuery, toVideo(), VideoSort

## Knowledge Gaps
- **195 isolated node(s):** `name`, `version`, `private`, `dev`, `build` (+190 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `button.tsx`, `devDependencies`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Why does `react` connect `button.tsx` to `dependencies`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _195 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `public-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.057946069994262765 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `brand-mark.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08912655971479501 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._