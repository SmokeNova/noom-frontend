# Graph Report - noom-frontend  (2026-08-23)

## Corpus Check
- 183 files · ~121,411 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1304 nodes · 2349 edges · 62 communities (52 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.62)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fdd168b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sentry-privacy.ts
- types.ts
- utils.ts
- devDependencies
- account-section.tsx
- 4) Rules (generation + audit)
- compilerOptions
- dependencies
- app/layout.tsx
- routes.ts
- components.json
- 4) Rules (generation + audit)
- 4) Rules (generation + audit)
- recording-defaults-section.tsx
- owner-video-view.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- upload-progress.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- analytics-panel.tsx
- post-commit
- Noom frontend
- post-checkout
- 4) Rules (generation + audit)
- CLAUDE.md
- library-view.tsx
- 4) Rules (generation + audit)
- 4) Rules (generation + audit)
- 4) Rules (generation + audit)
- reportError
- video-detail-layout.tsx
- app-header.tsx
- 4) Rules (generation + audit)
- take_screenshot.py
- use-recording-upload.ts
- skeleton.tsx
- use-transcript.ts
- 4) Rules (generation + audit)
- cn
- brand-mark.tsx
- 4) Rules (generation + audit)
- new-recording-dialog.tsx
- public-video-view.tsx
- macos_window_info.swift
- dal.ts
- Core tasks (use Sentry CLI)
- Workflow
- route.ts
- Screenshot Capture
- settings-view.tsx
- security-best-practices/SKILL.md
- api/client.ts
- take_screenshot.ps1
- Threat Modeling Prompt Template for LLMs
- Security Controls and Asset Categories
- ensure_macos_permissions.sh

## God Nodes (most connected - your core abstractions)
1. `cn()` - 119 edges
2. `reportError()` - 45 edges
3. `Button()` - 38 edges
4. `4) Rules (generation + audit)` - 31 edges
5. `4) Rules (generation + audit)` - 30 edges
6. `4) Rules (generation + audit)` - 28 edges
7. `4) Rules (generation + audit)` - 25 edges
8. `4) Rules (generation + audit)` - 24 edges
9. `4) Rules (generation + audit)` - 22 edges
10. `4) Rules (generation + audit)` - 22 edges

## Surprising Connections (you probably didn't know these)
- `SettingsPage()` --calls--> `requireOnboardedUser()`  [EXTRACTED]
  src/app/(app)/settings/page.tsx → src/lib/auth/dal.ts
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

## Communities (62 total, 10 thin omitted)

### Community 0 - "sentry-privacy.ts"
Cohesion: 0.21
Nodes (14): onRouterTransitionStart, onRequestError, register(), sampleRate(), sentryRuntimeOptions(), sanitizeOperationPath(), sanitizePath(), sanitizeRouteText() (+6 more)

### Community 1 - "types.ts"
Cohesion: 0.18
Nodes (12): PrivacyBadge(), STYLES, LABELS, VideoStatusBadge(), VideoThumb(), ChaptersList(), isActive(), PRIVACY_LABEL (+4 more)

### Community 2 - "utils.ts"
Cohesion: 0.44
Nodes (4): TextFieldProps, Input(), Label(), PasswordInput

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (38): @commitlint/cli, @commitlint/config-conventional, @commitlint/types, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli (+30 more)

### Community 4 - "account-section.tsx"
Cohesion: 0.13
Nodes (17): toast, SuggestedTitle(), transcriptsApi, AVATAR, AVATAR_ERROR_MESSAGE, AvatarError, prepareAvatar(), PrepareAvatarError (+9 more)

### Community 5 - "4) Rules (generation + audit)"
Cohesion: 0.04
Nodes (48): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+40 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (43): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, media-chrome, mediabunny (+35 more)

### Community 8 - "app/layout.tsx"
Cohesion: 0.16
Nodes (8): jetbrainsMono, metadata, plusJakartaSans, QueryProvider(), ThemeProvider(), Toaster(), TooltipContent(), TooltipProvider()

### Community 9 - "routes.ts"
Cohesion: 0.22
Nodes (14): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), NEXT_PARAM, PROTECTED_PREFIXES, SESSION_COOKIE_NAMES, SIGN_IN_PATH (+6 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (43): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+35 more)

### Community 12 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (41): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+33 more)

### Community 13 - "recording-defaults-section.tsx"
Cohesion: 0.25
Nodes (7): AiTranscriptsSection(), DefaultVisibility, RecordingDefaultsSection(), VISIBILITY_OPTIONS, QuotaMeter(), Switch(), meApi

### Community 14 - "owner-video-view.tsx"
Cohesion: 0.28
Nodes (12): VideoCard(), OwnerVideoView(), PublicVideoView(), messageFor(), STAGE_LABEL, TranscriptPanel(), plural(), isRetryable() (+4 more)

### Community 17 - "upload-progress.tsx"
Cohesion: 0.28
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 24 - "analytics-panel.tsx"
Cohesion: 0.23
Nodes (11): AnalyticsPanel(), percent(), RetentionChart(), isActive(), TranscriptList(), ApiAnalytics, videosApi, formatClock() (+3 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom frontend"
Cohesion: 0.22
Nodes (8): Architecture, Errors and user feedback, Key implementation choices, Local development, Noom frontend, Product surfaces, Routes, Verification

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (40): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+32 more)

### Community 30 - "library-view.tsx"
Cohesion: 0.14
Nodes (19): metadata, NewRecordingButton(), RecordingLauncherContext, RecordingLauncherValue, EmptyState(), LibraryControls(), LibraryView(), formatCreatedAt() (+11 more)

### Community 31 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (39): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+31 more)

### Community 32 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (37): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request (frontend perspective), 2.3 Required audit finding format (+29 more)

### Community 33 - "4) Rules (generation + audit)"
Cohesion: 0.05
Nodes (36): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing request, 2.3 Required audit finding format (+28 more)

### Community 34 - "reportError"
Cohesion: 0.05
Nodes (56): AppError(), RootError(), GlobalError(), metadata, NotFound(), signedInUser(), completeOnboarding(), CompleteOnboardingResult (+48 more)

### Community 35 - "video-detail-layout.tsx"
Cohesion: 0.31
Nodes (8): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), VideoDetailLayout(), VideoDetailTab, VideoDetailTabs()

### Community 36 - "app-header.tsx"
Cohesion: 0.11
Nodes (18): AppHeader(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), DropdownMenu() (+10 more)

### Community 38 - "4) Rules (generation + audit)"
Cohesion: 0.06
Nodes (35): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 State-changing action (frontend perspective), 2.3 Required audit finding format (+27 more)

### Community 39 - "take_screenshot.py"
Cohesion: 0.17
Nodes (32): activate_app(), capture_linux(), capture_macos(), default_dir(), default_filename(), ensure_macos_permissions(), ensure_parent(), list_macos_windows() (+24 more)

### Community 40 - "use-recording-upload.ts"
Cohesion: 0.06
Nodes (48): revalidateLibraryAction(), formatBytes(), RecoveryPrompt(), useTranscriptPreference(), ProcessingStep, ApiVideo, uploadApi, containerOf() (+40 more)

### Community 42 - "use-transcript.ts"
Cohesion: 0.18
Nodes (13): ApiTranscript, watchTranscriptApi, extractAudio(), ExtractAudioError, ExtractAudioFailure, ExtractAudioOptions, MAX_AUDIO_BYTES, withTimeout() (+5 more)

### Community 43 - "4) Rules (generation + audit)"
Cohesion: 0.06
Nodes (31): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 Dangerous sink (DOM XSS / code execution sink), 2.3 Required audit finding format (+23 more)

### Community 44 - "cn"
Cohesion: 0.13
Nodes (21): SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator(), SelectTrigger() (+13 more)

### Community 45 - "brand-mark.tsx"
Cohesion: 0.22
Nodes (8): dynamic, FEATURES, BrandMark(), BrandWordmark(), PILLS, ProductShowcase(), ALL_STEPS, OnboardingProgress()

### Community 46 - "4) Rules (generation + audit)"
Cohesion: 0.06
Nodes (31): 0) Safety, boundaries, and anti-abuse constraints (MUST FOLLOW), 1.1 Generation mode (default), 1.2 Passive review mode (always on while editing), 1.3 Active audit mode (explicit scan request), 1) Operating modes, 2.1 Untrusted input (treat as attacker-controlled unless proven otherwise), 2.2 High-risk “sinks” in jQuery contexts, 2.3 Required audit finding format (+23 more)

### Community 47 - "new-recording-dialog.tsx"
Cohesion: 0.06
Nodes (50): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+42 more)

### Community 48 - "public-video-view.tsx"
Cohesion: 0.16
Nodes (10): RecordingPreviewPlayer(), MediaChromePlayer(), PLAYBACK_RATES, VideoDownloadButton(), VideoDownloadButtonProps, PLACEHOLDER_BY_STATUS, VideoPlayer(), watchApi (+2 more)

### Community 49 - "macos_window_info.swift"
Cohesion: 0.19
Nodes (16): Response, Int, screenCaptureGranted(), Status, Bounds, rank(), Response, Int (+8 more)

### Community 50 - "dal.ts"
Cohesion: 0.10
Nodes (26): AppLayout(), dynamic, generateMetadata(), OwnerVideoPage(), OnboardingLayout(), OnboardingTranscriptsPage(), OnboardingWorkspacePage(), dynamic (+18 more)

### Community 51 - "Core tasks (use Sentry CLI)"
Cohesion: 0.13
Nodes (14): 1) List issues (ordered by most recent), 2) Resolve an issue short ID to issue detail, 3) Issue detail, 4) Issue events, 5) Event detail, 6) AI-powered root cause analysis, 7) AI-powered fix plan, Core tasks (use Sentry CLI) (+6 more)

### Community 52 - "Workflow"
Cohesion: 0.14
Nodes (13): 1) Scope and extract the system model, 2) Derive boundaries, assets, and entry points, 3) Calibrate assets and attacker capabilities, 4) Enumerate threats as abuse paths, 5) Prioritize with explicit likelihood and impact reasoning, 6) Validate service context and assumptions with the user, 7) Recommend mitigations and focus paths, 8) Run a quality check before finalizing (+5 more)

### Community 53 - "route.ts"
Cohesion: 0.09
Nodes (23): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+15 more)

### Community 54 - "Screenshot Capture"
Cohesion: 0.15
Nodes (12): Direct OS commands (fallbacks), Error handling, Linux, Linux prerequisites and selection logic, macOS, macOS and Linux (Python helper), macOS permission preflight (reduce repeated prompts), Multi-display behavior (+4 more)

### Community 55 - "settings-view.tsx"
Cohesion: 0.23
Nodes (8): metadata, SettingsPage(), ThemeToggle(), AccountSection(), SettingsView(), THEME_TILES, subscribe(), useIsClient()

### Community 56 - "security-best-practices/SKILL.md"
Cohesion: 0.18
Nodes (10): A note on TLS, Avoid Using Incrementing IDs for Public IDs of Resources, Fixes, General Security Advice, Overrides, Overview, Report Format, Security Best Practices (+2 more)

### Community 57 - "api/client.ts"
Cohesion: 0.12
Nodes (14): ApiChapter, ApiError, ApiErrorDetail, ApiMe, ApiTranscriptSegment, ApiVideoPage, CompletedPart, CreateVideoInput (+6 more)

### Community 60 - "take_screenshot.ps1"
Cohesion: 0.53
Nodes (4): Get-DefaultDirectory(), Get-Timestamp(), New-DefaultFilename(), Resolve-OutputPath()

### Community 61 - "Threat Modeling Prompt Template for LLMs"
Cohesion: 0.40
Nodes (4): Repository summary prompt, System prompt, Threat Modeling Prompt Template for LLMs, User prompt template

### Community 62 - "Security Controls and Asset Categories"
Cohesion: 0.40
Nodes (4): Asset categories (pick only what applies), Mitigation phrasing patterns, Security control categories, Security Controls and Asset Categories

## Knowledge Gaps
- **572 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+567 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `types.ts`, `utils.ts`, `reportError`, `app-header.tsx`, `video-detail-layout.tsx`, `account-section.tsx`, `app/layout.tsx`, `skeleton.tsx`, `brand-mark.tsx`, `recording-defaults-section.tsx`, `new-recording-dialog.tsx`, `public-video-view.tsx`, `upload-progress.tsx`, `dal.ts`, `settings-view.tsx`, `analytics-panel.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `reportError()` connect `reportError` to `sentry-privacy.ts`, `account-section.tsx`, `use-recording-upload.ts`, `new-recording-dialog.tsx`, `route.ts`, `api/client.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Why does `Button()` connect `reportError` to `types.ts`, `utils.ts`, `app-header.tsx`, `account-section.tsx`, `cn`, `brand-mark.tsx`, `recording-defaults-section.tsx`, `new-recording-dialog.tsx`, `owner-video-view.tsx`, `public-video-view.tsx`, `settings-view.tsx`, `analytics-panel.tsx`, `library-view.tsx`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _572 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `account-section.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._
- **Should `4) Rules (generation + audit)` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._