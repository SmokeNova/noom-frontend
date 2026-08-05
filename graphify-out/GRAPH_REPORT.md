# Graph Report - noom-frontend  (2026-08-05)

## Corpus Check
- 140 files · ~53,671 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 726 nodes · 1593 edges · 32 communities (24 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1825e898`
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
- v/[slug]/page.tsx
- app-shell.tsx
- api/client.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- dropdown-menu.tsx
- post-commit
- Noom — web app
- post-checkout
- reaction-bar.tsx
- CLAUDE.md
- dialog.tsx
- cn
- onboarding/layout.tsx
- comments-panel.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 133 edges
2. `Button()` - 36 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 13 edges
6. `useRecorderStore` - 13 edges
7. `useIsClient()` - 12 edges
8. `NewRecordingDialog()` - 11 edges
9. `CommentsPanel()` - 11 edges
10. `apiFetch()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DropdownMenuContent()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (32 total, 8 thin omitted)

### Community 0 - "utils.ts"
Cohesion: 0.30
Nodes (6): TextFieldProps, Badge(), badgeVariants, Input(), Label(), PasswordInput

### Community 1 - "owner-video-view.tsx"
Cohesion: 0.06
Nodes (47): metadata, generateMetadata(), OwnerVideoPage(), EmptyState(), LibraryControls(), LibraryView(), PrivacyBadge(), STYLES (+39 more)

### Community 2 - "share-dialog.tsx"
Cohesion: 0.24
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
Nodes (52): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+44 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "v/[slug]/page.tsx"
Cohesion: 0.07
Nodes (31): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+23 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.08
Nodes (39): AppLayout(), dynamic, dynamic, RecordLayout(), AppShell(), NAV_ITEMS, SidebarContent(), Sheet() (+31 more)

### Community 13 - "api/client.ts"
Cohesion: 0.07
Nodes (43): revalidateLibraryAction(), ProcessingStep, ApiError, ApiVideo, CompletedPart, CreateVideoInput, PartUrl, UpdateVideoInput (+35 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.10
Nodes (23): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), ThemeProvider(), TooltipContent(), TooltipProvider() (+15 more)

### Community 24 - "dropdown-menu.tsx"
Cohesion: 0.12
Nodes (9): DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+1 more)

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
Cohesion: 0.19
Nodes (8): Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DeleteDialog()

### Community 33 - "cn"
Cohesion: 0.14
Nodes (19): STEPS, UploadProgress(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+11 more)

### Community 34 - "onboarding/layout.tsx"
Cohesion: 0.12
Nodes (15): metadata, dynamic, OnboardingLayout(), FEATURES, metadata, AuthScreen(), SignInForm(), SignUpForm() (+7 more)

### Community 41 - "comments-panel.tsx"
Cohesion: 0.11
Nodes (31): Skeleton(), Textarea(), AnalyticsPanel(), percent(), RetentionChart(), CommentItem(), CommentsPanel(), countAll() (+23 more)

## Knowledge Gaps
- **175 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+170 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `utils.ts`, `owner-video-view.tsx`, `onboarding/layout.tsx`, `share-dialog.tsx`, `button.tsx`, `new-recording-dialog.tsx`, `comments-panel.tsx`, `app-shell.tsx`, `app/layout.tsx`, `dropdown-menu.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.189) - this node is a cross-community bridge._
- **Why does `Button()` connect `button.tsx` to `utils.ts`, `owner-video-view.tsx`, `onboarding/layout.tsx`, `cn`, `share-dialog.tsx`, `new-recording-dialog.tsx`, `comments-panel.tsx`, `v/[slug]/page.tsx`, `app-shell.tsx`, `reaction-bar.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _175 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `owner-video-view.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06377204884667571 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.062111801242236024 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._