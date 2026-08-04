# Graph Report - noom-frontend  (2026-08-03)

## Corpus Check
- 120 files · ~41,183 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 643 nodes · 1277 edges · 42 communities (33 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2d1e86cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- capture.ts
- button.tsx
- sign-up-form.tsx
- devDependencies
- settings/page.tsx
- library-view.tsx
- compilerOptions
- dependencies
- cn
- recovery-prompt.tsx
- components.json
- route.ts
- sidebar-content.tsx
- use-recording-upload.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- app-shell.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- dropdown-menu.tsx
- post-commit
- Noom — web app
- post-checkout
- popover.tsx
- CLAUDE.md
- onboarding-defaults.tsx
- new-recording-dialog.tsx
- badge.tsx
- upload-progress.tsx
- brand-mark.tsx
- dialog.tsx
- profile/page.tsx
- recorder-store.ts
- routes.ts
- server.ts
- dal.ts
- tabs.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 110 edges
2. `Button()` - 33 edges
3. `compilerOptions` - 16 edges
4. `useRecordingUpload()` - 12 edges
5. `OpfsRecordingBuffer` - 11 edges
6. `Video` - 10 edges
7. `useIsClient()` - 10 edges
8. `formatClock()` - 10 edges
9. `Noom — web app` - 8 edges
10. `finalizeRecording()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `DropdownMenuContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuItem()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (42 total, 9 thin omitted)

### Community 0 - "capture.ts"
Cohesion: 0.18
Nodes (13): DISPLAY_SURFACE_HINT, DisplayCaptureResult, DisplaySurface, getCameraStream(), getDisplayCapture(), getMicStream(), MIME_CANDIDATES, mixAudioTracks() (+5 more)

### Community 1 - "button.tsx"
Cohesion: 0.09
Nodes (42): generateMetadata(), OwnerVideoPage(), generateMetadata(), PublicVideoPage(), LiveBar(), SURFACE_LABEL, Button(), buttonVariants (+34 more)

### Community 2 - "sign-up-form.tsx"
Cohesion: 0.13
Nodes (17): FormError(), TextField, TextFieldProps, Input(), authClient, AuthClientError, describeAuthError(), safeNextPath() (+9 more)

### Community 3 - "devDependencies"
Cohesion: 0.06
Nodes (32): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+24 more)

### Community 4 - "settings/page.tsx"
Cohesion: 0.12
Nodes (20): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, PrimaryColorSwatches(), ThemeToggle(), Topbar() (+12 more)

### Community 5 - "library-view.tsx"
Cohesion: 0.13
Nodes (17): metadata, EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES, VideoCard(), VideoListRow() (+9 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (37): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+29 more)

### Community 8 - "cn"
Cohesion: 0.16
Nodes (16): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), Label(), RadioGroup() (+8 more)

### Community 9 - "recovery-prompt.tsx"
Cohesion: 0.19
Nodes (10): formatBytes(), RecoveryPrompt(), findRecoverableRecording(), isOpfsSupported(), OpfsRecordingBuffer, persistFinalized(), RecoverableRecording, removeSession() (+2 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "route.ts"
Cohesion: 0.18
Nodes (12): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+4 more)

### Community 12 - "sidebar-content.tsx"
Cohesion: 0.20
Nodes (14): AppLayout(), dynamic, AppShell(), NAV_ITEMS, SidebarContent(), getMyVideos, AppUser, initialsOf() (+6 more)

### Community 13 - "use-recording-upload.ts"
Cohesion: 0.07
Nodes (47): revalidateLibraryAction(), ProcessingStep, ApiError, ApiVideo, ApiVideoPage, CompletedPart, CreateVideoInput, PartUrl (+39 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.15
Nodes (12): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), RecordingBanner(), ThemeProvider(), TooltipContent(), TooltipProvider() (+4 more)

### Community 17 - "app-shell.tsx"
Cohesion: 0.21
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (9): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+1 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.17
Nodes (11): Codebase map, Conventions, Deployment, Environment, Getting started, How authentication works, Noom — web app, Recording → uploaded (+3 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "popover.tsx"
Cohesion: 0.29
Nodes (4): PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle()

### Community 30 - "onboarding-defaults.tsx"
Cohesion: 0.40
Nodes (4): OnboardingDefaults, OnboardingDefaultsContext, OnboardingDefaultsProvider(), suggestWorkspaceName()

### Community 31 - "new-recording-dialog.tsx"
Cohesion: 0.13
Nodes (15): NewRecordingDialog(), QUALITIES, SOURCES, SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton() (+7 more)

### Community 33 - "upload-progress.tsx"
Cohesion: 0.28
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 34 - "brand-mark.tsx"
Cohesion: 0.15
Nodes (11): metadata, FEATURES, metadata, AuthScreen(), SignUpForm(), BrandMark(), BrandWordmark(), PILLS (+3 more)

### Community 35 - "dialog.tsx"
Cohesion: 0.17
Nodes (6): deleteVideoAction(), Dialog(), DialogContent(), DialogDescription(), DialogTitle(), DeleteDialog()

### Community 36 - "profile/page.tsx"
Cohesion: 0.27
Nodes (9): OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, OnboardingNav(), OnboardingPrivacy, OnboardingRole, OnboardingState (+1 more)

### Community 37 - "recorder-store.ts"
Cohesion: 0.18
Nodes (11): formatBytes(), RecordProcessingPage(), stopStream(), DisplaySurface, liveSessionDefaults, MediaPermissionState, RecorderPhase, RecordingQuality (+3 more)

### Community 38 - "routes.ts"
Cohesion: 0.32
Nodes (11): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), NEXT_PARAM, PROTECTED_PREFIXES, SESSION_COOKIE_NAMES, SIGN_IN_PATH (+3 more)

### Community 39 - "server.ts"
Cohesion: 0.31
Nodes (6): completeOnboarding(), CompleteOnboardingResult, ApiError, apiFetch(), apiJson(), onboardingSchema

### Community 40 - "dal.ts"
Cohesion: 0.36
Nodes (7): dynamic, RecordLayout(), getMe, requireOnboardedUser(), requireOnboardingUser(), requireUser(), ONBOARDING_START

### Community 41 - "tabs.tsx"
Cohesion: 0.40
Nodes (5): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

## Knowledge Gaps
- **159 isolated node(s):** `plusJakartaSans`, `jetbrainsMono`, `metadata`, `dynamic`, `NAV_ITEMS` (+154 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `badge.tsx`, `button.tsx`, `brand-mark.tsx`, `sign-up-form.tsx`, `settings/page.tsx`, `profile/page.tsx`, `library-view.tsx`, `upload-progress.tsx`, `dialog.tsx`, `tabs.tsx`, `sidebar-content.tsx`, `app/layout.tsx`, `app-shell.tsx`, `dropdown-menu.tsx`, `popover.tsx`, `new-recording-dialog.tsx`?**
  _High betweenness centrality (0.180) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `brand-mark.tsx`, `sign-up-form.tsx`, `settings/page.tsx`, `recorder-store.ts`, `profile/page.tsx`, `library-view.tsx`, `cn`, `recovery-prompt.tsx`, `dialog.tsx`, `sidebar-content.tsx`, `app-shell.tsx`, `new-recording-dialog.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `serverEnv` connect `route.ts` to `server.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **What connects `plusJakartaSans`, `jetbrainsMono`, `metadata` to the rest of the system?**
  _159 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09335839598997493 - nodes in this community are weakly interconnected._
- **Should `sign-up-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12615384615384614 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._