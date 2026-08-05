# Graph Report - noom-frontend  (2026-08-05)

## Corpus Check
- 153 files · ~63,679 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 792 nodes · 1803 edges · 39 communities (30 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `33d71ba2`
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
- route.ts
- routes.ts
- api/client.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- server.ts
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- folder-tree.tsx
- post-commit
- Noom — web app
- post-checkout
- reaction-bar.tsx
- CLAUDE.md
- upload-progress.tsx
- sheet.tsx
- tabs.tsx
- cn
- onboarding/layout.tsx
- watch.ts
- badge.tsx
- owner-video-view.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 130 edges
2. `Button()` - 41 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 14 edges
5. `Noom — web app` - 11 edges
6. `NewRecordingDialog()` - 11 edges
7. `CommentsPanel()` - 11 edges
8. `useIsClient()` - 11 edges
9. `apiFetch()` - 11 edges
10. `OpfsRecordingBuffer` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSubTrigger()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (39 total, 9 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.26
Nodes (6): TextFieldProps, Input(), Label(), PasswordInput, Skeleton(), Textarea()

### Community 1 - "videos.ts"
Cohesion: 0.05
Nodes (60): AppLayout(), dynamic, FolderPage(), generateMetadata(), metadata, generateMetadata(), OwnerVideoPage(), AppShell() (+52 more)

### Community 2 - "share-dialog.tsx"
Cohesion: 0.16
Nodes (15): AiTranscriptsSection(), THEME_TILES, TOGGLES, Switch(), API_VISIBILITY, GRANT_STATE_LABEL, PRIVACY_OPTIONS, ShareDialog() (+7 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.06
Nodes (44): metadata, OnboardingProfilePage(), ROLES, PRIVACY_OPTIONS, metadata, PrimaryColorSwatches(), ThemeToggle(), Topbar() (+36 more)

### Community 5 - "dal.ts"
Cohesion: 0.18
Nodes (13): metadata, SettingsPage(), OnboardingLayout(), OnboardingTranscriptsPage(), dynamic, RecordLayout(), OnboardingTranscriptsStep(), SettingsView() (+5 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (39): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+31 more)

### Community 8 - "v/[slug]/page.tsx"
Cohesion: 0.22
Nodes (10): EmbedPage(), metadata, claimInvite(), generateMetadata(), PublicVideoPage(), ExpiredGate(), PasswordGate(), SignInGate() (+2 more)

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.05
Nodes (55): countLabel(), FolderDialog(), FolderDialogMode, NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner() (+47 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "route.ts"
Cohesion: 0.18
Nodes (12): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+4 more)

### Community 12 - "routes.ts"
Cohesion: 0.32
Nodes (11): AUTH_PREFIXES, isAuthPath(), isProtectedPath(), isUnder(), NEXT_PARAM, PROTECTED_PREFIXES, SESSION_COOKIE_NAMES, SIGN_IN_PATH (+3 more)

### Community 13 - "api/client.ts"
Cohesion: 0.05
Nodes (53): formatBytes(), RecordProcessingPage(), TranscriptPreferenceContext, TranscriptPreferenceProvider(), useTranscriptPreference(), ProcessingStep, SuggestedTitle(), ApiChapter (+45 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.10
Nodes (23): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), ThemeProvider(), TooltipContent(), TooltipProvider() (+15 more)

### Community 17 - "server.ts"
Cohesion: 0.24
Nodes (8): deleteVideoAction(), revalidateLibraryAction(), completeOnboarding(), CompleteOnboardingResult, ApiError, apiFetch(), apiJson(), onboardingSchema

### Community 24 - "folder-tree.tsx"
Cohesion: 0.15
Nodes (14): containsPath(), FolderRow(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem() (+6 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.12
Nodes (16): Codebase map, Comments and views, Conventions, Deployment, Environment, Folders and the library, Getting started, How authentication works (+8 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "reaction-bar.tsx"
Cohesion: 0.24
Nodes (9): Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger(), ReactionBar(), ApiCommentReaction (+1 more)

### Community 30 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 31 - "sheet.tsx"
Cohesion: 0.25
Nodes (4): SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay()

### Community 32 - "tabs.tsx"
Cohesion: 0.40
Nodes (5): Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

### Community 33 - "cn"
Cohesion: 0.14
Nodes (21): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), RadioGroup(), RadioGroupItem() (+13 more)

### Community 34 - "onboarding/layout.tsx"
Cohesion: 0.23
Nodes (8): dynamic, FEATURES, BrandMark(), BrandWordmark(), PILLS, ProductShowcase(), OnboardingProgress(), STEPS

### Community 35 - "watch.ts"
Cohesion: 0.60
Nodes (3): ApiWatchVideo, WatchResult, watchResultForStatus()

### Community 41 - "owner-video-view.tsx"
Cohesion: 0.07
Nodes (55): AnalyticsPanel(), percent(), RetentionChart(), ChaptersList(), isActive(), CommentItem(), CommentsPanel(), countAll() (+47 more)

## Knowledge Gaps
- **183 isolated node(s):** `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works`, `Recording → uploaded`, `Comments and views` (+178 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `videos.ts`, `onboarding/layout.tsx`, `share-dialog.tsx`, `button.tsx`, `badge.tsx`, `tabs.tsx`, `new-recording-dialog.tsx`, `owner-video-view.tsx`, `app/layout.tsx`, `folder-tree.tsx`, `reaction-bar.tsx`, `upload-progress.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `utils.ts`, `videos.ts`, `onboarding/layout.tsx`, `share-dialog.tsx`, `cn`, `v/[slug]/page.tsx`, `new-recording-dialog.tsx`, `owner-video-view.tsx`, `api/client.ts`, `folder-tree.tsx`, `reaction-bar.tsx`, `sheet.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Why does `serverEnv` connect `route.ts` to `server.ts`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **What connects `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works` to the rest of the system?**
  _183 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `videos.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05378151260504202 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06151062867480778 - nodes in this community are weakly interconnected._