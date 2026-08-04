# Graph Report - noom-frontend  (2026-08-04)

## Corpus Check
- 140 files · ~53,671 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 726 nodes · 1539 edges · 35 communities (26 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `35968ee2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utils.ts
- owner-video-view.tsx
- share-dialog.tsx
- devDependencies
- button.tsx
- compilerOptions
- dependencies
- new-recording-dialog.tsx
- components.json
- route.ts
- app-shell.tsx
- api/client.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- sheet.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- post-commit
- Noom — web app
- post-checkout
- reaction-bar.tsx
- CLAUDE.md
- dialog.tsx
- badge.tsx
- cn
- v/[slug]/page.tsx
- comments-panel.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 95 edges
2. `Button()` - 35 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 12 edges
6. `NewRecordingDialog()` - 11 edges
7. `useIsClient()` - 11 edges
8. `OpfsRecordingBuffer` - 11 edges
9. `CommentsPanel()` - 10 edges
10. `apiFetch()` - 10 edges

## Surprising Connections (you probably didn't know these)
- `LiveBar()` --calls--> `formatClock()`  [EXTRACTED]
  src/components/recorder/recording-banner.tsx → src/lib/format.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `PopoverHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/popover.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (35 total, 9 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.44
Nodes (4): TextFieldProps, Input(), Label(), PasswordInput

### Community 1 - "owner-video-view.tsx"
Cohesion: 0.06
Nodes (49): metadata, generateMetadata(), OwnerVideoPage(), EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+41 more)

### Community 2 - "share-dialog.tsx"
Cohesion: 0.21
Nodes (11): Switch(), API_VISIBILITY, GRANT_STATE_LABEL, PRIVACY_OPTIONS, ShareDialog(), accessApi, ApiAccessGrant, copyText() (+3 more)

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.06
Nodes (48): SettingsPage(), THEME_TILES, TOGGLES, OnboardingConnectAiPage(), PERKS, OnboardingProfilePage(), ROLES, OnboardingWorkspacePage() (+40 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (39): @base-ui/react, better-auth, class-variance-authority, clsx, @hookform/resolvers, lucide-react, mediabunny, next (+31 more)

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.06
Nodes (49): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+41 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "route.ts"
Cohesion: 0.11
Nodes (19): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+11 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.09
Nodes (37): AppLayout(), dynamic, dynamic, OnboardingLayout(), dynamic, RecordLayout(), AppShell(), NAV_ITEMS (+29 more)

### Community 13 - "api/client.ts"
Cohesion: 0.07
Nodes (43): ProcessingStep, ApiError, ApiVideo, commentsApi, CompletedPart, CreateVideoInput, PartUrl, UpdateVideoInput (+35 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.10
Nodes (23): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), ThemeProvider(), TooltipContent(), TooltipProvider() (+15 more)

### Community 17 - "sheet.tsx"
Cohesion: 0.18
Nodes (7): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.12
Nodes (15): Codebase map, Comments and views, Conventions, Deployment, Environment, Getting started, How authentication works, Noom — web app (+7 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 28 - "reaction-bar.tsx"
Cohesion: 0.24
Nodes (9): Popover(), PopoverContent(), PopoverDescription(), PopoverHeader(), PopoverTitle(), PopoverTrigger(), ReactionBar(), ApiCommentReaction (+1 more)

### Community 31 - "dialog.tsx"
Cohesion: 0.22
Nodes (6): DialogContent(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DeleteDialog()

### Community 33 - "cn"
Cohesion: 0.18
Nodes (16): STEPS, UploadProgress(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+8 more)

### Community 34 - "v/[slug]/page.tsx"
Cohesion: 0.07
Nodes (27): EmbedPage(), metadata, metadata, FEATURES, metadata, claimInvite(), generateMetadata(), PublicVideoPage() (+19 more)

### Community 41 - "comments-panel.tsx"
Cohesion: 0.14
Nodes (24): Skeleton(), Textarea(), AnalyticsPanel(), percent(), CommentItem(), CommentsPanel(), countAll(), PublicVideoView() (+16 more)

## Knowledge Gaps
- **175 isolated node(s):** `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works`, `Recording → uploaded`, `Comments and views` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `owner-video-view.tsx`, `v/[slug]/page.tsx`, `badge.tsx`, `button.tsx`, `radio-group.tsx`, `share-dialog.tsx`, `new-recording-dialog.tsx`, `comments-panel.tsx`, `app-shell.tsx`, `app/layout.tsx`, `sheet.tsx`, `dropdown-menu.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `utils.ts`, `owner-video-view.tsx`, `v/[slug]/page.tsx`, `share-dialog.tsx`, `new-recording-dialog.tsx`, `comments-panel.tsx`, `app-shell.tsx`, `sheet.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `What the tests cover, and what they deliberately do not`, `Environment`, `How authentication works` to the rest of the system?**
  _175 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `owner-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.060455486542443065 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.062111801242236024 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._