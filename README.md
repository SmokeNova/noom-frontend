# Noom frontend

The Next.js frontend for Noom, a focused Loom-style portfolio project. It records a screen, tab,
or window in the browser, uploads directly to object storage through signed URLs, and presents a
small video library with AI transcripts, chapters, analytics, and simple link sharing.

This is intentionally not a SaaS dashboard. The product has two video access states:

- `private` — only the owner can open the recording;
- `link` — anyone holding the unlisted URL can watch it.

Folders, comments, email-specific grants, video passwords, expiring links, and user-selectable
brand colours are deliberately outside the product scope.

## Product surfaces

- A compact persistent header with Library, New recording, light/dark mode, and account settings.
- A searchable and sortable Library with grid/list layouts and public/private filters.
- Browser recording for a full screen, window, or browser tab, with optional microphone and
  system audio.
- An owner video page with playback, transcript, chapters, title suggestion, and analytics.
- A public watch page and embeddable player for recordings shared by link.
- Two-step onboarding for default visibility and automatic AI transcripts.
- Settings for account details, avatar, light/dark mode, microphone default, default visibility,
  and automatic transcripts.

## Architecture

The browser talks only to same-origin `/api/*` URLs. The catch-all route handler forwards those
requests to the NestJS API using `INTERNAL_API_URL` and `PROXY_SHARED_SECRET`. This keeps the API
host private, avoids CORS in the browser, and makes the authentication cookie first-party.

Server Components perform authenticated reads for the library, owner pages, settings, and access
gates. Client Components own interactive state such as the recorder, player, dialogs, transcript
polling, and optimistic preference updates.

Large video bytes do not pass through Next.js or NestJS. The frontend:

1. creates the video row;
2. asks the API for multipart signed URLs;
3. uploads parts directly to object storage;
4. commits the upload through the API;
5. optionally extracts audio locally and submits only that smaller audio blob for transcription.

The accent colour is centralized in `src/lib/stores/theme-store.ts`. Components consume semantic
CSS variables, so the canonical Noom blue can be changed later without rewriting component styles.
Light and dark themes remain supported.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Public product page |
| `/login`, `/signup` | Account authentication |
| `/onboarding/workspace` | Default private/link choice |
| `/onboarding/transcripts` | Automatic transcript choice |
| `/library` | Video library |
| `/library/:videoId` | Owner playback, AI, sharing, and analytics |
| `/settings` | Account, appearance, and recording defaults |
| `/record/processing` | Finalize and upload a completed capture |
| `/v/:slug` | Public-by-link watch page |
| `/embed/:slug` | Minimal iframe player |

Private, deleted, and unknown public links intentionally return the same not-found experience. A
viewer should not be able to use response details to discover whether a private slug exists.

## Local development

Requirements:

- Node.js 20 or newer;
- the Noom backend running locally on port 4000 by default.

Install and configure:

```bash
npm ci
cp .env.example .env.local
```

Set:

```dotenv
INTERNAL_API_URL=http://localhost:4000
PROXY_SHARED_SECRET=<the same value used by the backend>
```

Then run:

```bash
npm run dev
```

The frontend is available at `http://localhost:3000`.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The app uses Vitest for pure logic and security-policy tests. A production build also validates
Next.js route types, Server/Client Component boundaries, and the complete TypeScript graph.

## Key implementation choices

- The app shell authenticates once and passes small serializable user/quota DTOs into the header.
- Recording limits are checked before capture starts and enforced again by the API.
- Transcript generation is server-owned; its default is stored on the user profile and therefore
  follows the account across devices.
- Microphone-on is device-owned and remains in local storage because hardware differs per device.
- Sharing changes save immediately and refresh the server-rendered owner view once the dialog
  closes.
- The status pages use a small CSS illustration rather than raster artwork, keeping them sharp,
  responsive, and correctly themed in both light and dark modes.

Noom is a portfolio project and is not affiliated with Loom.
