# Graph Report - noom-frontend  (2026-08-05)

## Corpus Check
- 156 files · ~67,746 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 807 nodes · 1903 edges · 35 communities (26 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.65)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8eda2e6b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- folder-dialog.tsx
- types.ts
- utils.ts
- devDependencies
- button.tsx
- library-controls.tsx
- compilerOptions
- dependencies
- requireOnboardedUser
- new-recording-dialog.tsx
- components.json
- v/[slug]/page.tsx
- app-shell.tsx
- api/client.ts
- app/layout.tsx
- { signIn, signUp, signOut }
- AGENTS.md
- upload-progress.tsx
- eslint.config.mjs
- commit-msg
- pre-commit
- next.config.ts
- postcss.config.mjs
- folder-tree.tsx
- post-commit
- Noom — web app
- post-checkout
- badge.tsx
- CLAUDE.md
- share-dialog.tsx
- cn
- dal.ts
- owner-video-view.tsx

## God Nodes (most connected - your core abstractions)
1. `cn()` - 147 edges
2. `Button()` - 43 edges
3. `compilerOptions` - 16 edges
4. `formatClock()` - 15 edges
5. `useRecordingUpload()` - 15 edges
6. `useRecorderStore` - 13 edges
7. `useIsClient()` - 12 edges
8. `LibraryView()` - 11 edges
9. `NewRecordingDialog()` - 11 edges
10. `CommentsPanel()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `DatePicker()` --references--> `react`  [EXTRACTED]
  src/components/ui/date-picker.tsx → package.json
- `CalendarDayButton()` --references--> `react`  [EXTRACTED]
  src/components/ui/calendar.tsx → package.json
- `FolderLink()` --calls--> `cn()`  [EXTRACTED]
  src/components/app-shell/folder-tree.tsx → src/lib/utils.ts
- `DialogOverlay()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (35 total, 9 thin omitted)

### Community 0 - "folder-dialog.tsx"
Cohesion: 0.27
Nodes (7): countLabel(), FolderDialog(), FolderDialogMode, TextFieldProps, Input(), Label(), PasswordInput

### Community 1 - "types.ts"
Cohesion: 0.10
Nodes (30): FolderPage(), generateMetadata(), metadata, generateMetadata(), OwnerVideoPage(), EmptyState(), LibraryView(), PrivacyBadge() (+22 more)

### Community 2 - "utils.ts"
Cohesion: 0.29
Nodes (6): AiTranscriptsSection(), THEME_TILES, TOGGLES, QuotaMeter(), Switch(), meApi

### Community 3 - "devDependencies"
Cohesion: 0.05
Nodes (36): @commitlint/cli, @commitlint/config-conventional, eslint, eslint-config-next, husky, devDependencies, @commitlint/cli, @commitlint/config-conventional (+28 more)

### Community 4 - "button.tsx"
Cohesion: 0.12
Nodes (26): OnboardingProfilePage(), ROLES, OnboardingWorkspacePage(), PRIVACY_OPTIONS, PrimaryColorSwatches(), ThemeToggle(), Topbar(), useBreadcrumb() (+18 more)

### Community 5 - "library-controls.tsx"
Cohesion: 0.23
Nodes (10): LibraryControls(), SelectContent(), SelectGroup(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator() (+2 more)

### Community 6 - "compilerOptions"
Cohesion: 0.07
Nodes (29): dom, dom.asynciterable, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts (+21 more)

### Community 7 - "dependencies"
Cohesion: 0.05
Nodes (44): @base-ui/react, better-auth, class-variance-authority, clsx, date-fns, @hookform/resolvers, lucide-react, mediabunny (+36 more)

### Community 8 - "requireOnboardedUser"
Cohesion: 0.24
Nodes (8): metadata, SettingsPage(), dynamic, RecordLayout(), TranscriptPreferenceContext, TranscriptPreferenceProvider(), SettingsView(), requireOnboardedUser()

### Community 9 - "new-recording-dialog.tsx"
Cohesion: 0.07
Nodes (45): formatBytes(), RecordProcessingPage(), NewRecordingDialog(), QUALITIES, SOURCES, LiveBar(), RecordingBanner(), SURFACE_LABEL (+37 more)

### Community 10 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 11 - "v/[slug]/page.tsx"
Cohesion: 0.08
Nodes (31): DELETE, dynamic, GET, handler(), HEAD, HOP_BY_HOP, OPTIONS, PATCH (+23 more)

### Community 12 - "app-shell.tsx"
Cohesion: 0.10
Nodes (24): AppLayout(), dynamic, AppShell(), FolderTree(), NAV_ITEMS, SidebarContent(), Sheet(), SheetContent() (+16 more)

### Community 13 - "api/client.ts"
Cohesion: 0.05
Nodes (59): revalidateLibraryAction(), useTranscriptPreference(), ProcessingStep, SuggestedTitle(), ApiError, ApiFolder, ApiFolderTree, ApiVideo (+51 more)

### Community 14 - "app/layout.tsx"
Cohesion: 0.10
Nodes (23): jetbrainsMono, metadata, plusJakartaSans, PrimaryColorProvider(), QueryProvider(), ThemeProvider(), TooltipContent(), TooltipProvider() (+15 more)

### Community 17 - "upload-progress.tsx"
Cohesion: 0.25
Nodes (7): STEPS, UploadProgress(), Progress(), ProgressIndicator(), ProgressLabel(), ProgressTrack(), ProgressValue()

### Community 24 - "folder-tree.tsx"
Cohesion: 0.14
Nodes (15): containsPath(), FolderLink(), FolderRow(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel() (+7 more)

### Community 25 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 26 - "Noom — web app"
Cohesion: 0.12
Nodes (16): Codebase map, Comments and views, Conventions, Deployment, Environment, Folders and the library, Getting started, How authentication works (+8 more)

### Community 27 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 31 - "share-dialog.tsx"
Cohesion: 0.08
Nodes (31): DatePicker(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle() (+23 more)

### Community 33 - "cn"
Cohesion: 0.16
Nodes (17): Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage(), RadioGroup(), RadioGroupItem() (+9 more)

### Community 34 - "dal.ts"
Cohesion: 0.05
Nodes (46): metadata, completeOnboarding(), CompleteOnboardingResult, dynamic, OnboardingLayout(), OnboardingTranscriptsPage(), FEATURES, metadata (+38 more)

### Community 41 - "owner-video-view.tsx"
Cohesion: 0.07
Nodes (59): Skeleton(), Textarea(), AnalyticsPanel(), percent(), RetentionChart(), ChaptersList(), isActive(), CommentItem() (+51 more)

## Knowledge Gaps
- **185 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+180 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `folder-dialog.tsx`, `types.ts`, `dal.ts`, `utils.ts`, `button.tsx`, `library-controls.tsx`, `dependencies`, `requireOnboardedUser`, `new-recording-dialog.tsx`, `owner-video-view.tsx`, `app-shell.tsx`, `app/layout.tsx`, `upload-progress.tsx`, `folder-tree.tsx`, `badge.tsx`, `share-dialog.tsx`?**
  _High betweenness centrality (0.272) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `devDependencies`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Why does `react` connect `dependencies` to `share-dialog.tsx`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _185 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `button.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11605937921727395 - nodes in this community are weakly interconnected._