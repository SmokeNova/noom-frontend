<div align="center">
  <img src="public/noom-mark.svg" alt="Noom logo" width="64" />
  <h1>Noom</h1>
  <p>Record your screen in the browser, share it with a link, and get an AI transcript and chapters.</p>

<a href="https://noom.maazimran.dev/"><strong>Live demo</strong></a> ·
<a href="https://github.com/SmokeNova/noom-backend">Backend repo</a> ·
<a href="#running-locally">Run locally</a>

</div>

<br />

![The Noom recording library](public/noom-hero.png)

## About

Noom is a focused, Loom-style screen recorder I built as a portfolio project. This repository is
the **Next.js frontend**. The API lives in [noom-backend](https://github.com/SmokeNova/noom-backend).

It is intentionally small: a recording is either **private** (owner only) or shared by
**unlisted link**. Most of the interesting work is in the recording pipeline, the upload path,
and keeping the API private behind the frontend.

## Features

- **Browser recording** of a full screen, window or tab, with optional microphone and system audio.
- **Direct-to-storage uploads.** Videos go straight to object storage in multipart chunks through
  signed URLs, never through the app servers.
- **AI transcripts and chapters** from third-party AI providers, plus a suggested title. Only a
  small extracted audio track is sent for transcription. The providers may store the audio and
  transcript and use them to train their AI models.
- **Library** with search, sorting and visibility filters.
- **Playback** with Media Chrome controls, transcript, chapters and view analytics.
- **Link sharing** with a public watch page. Private, deleted and unknown links return the same
  not-found page, so a link can't be probed.
- Light and dark themes, onboarding, account settings and a maintenance mode.

## Tech stack

| Area      | Choice                                                |
| --------- | ----------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19, TypeScript         |
| Styling   | Tailwind CSS v4, shadcn/ui on Base UI, `next-themes`  |
| Media     | Screen Capture and MediaRecorder APIs, Media Chrome   |
| Auth      | Better Auth (sessions issued by the backend)          |
| Errors    | Sentry, with a privacy scrubber on every runtime      |
| Quality   | Vitest, ESLint, Husky, commitlint, GitHub Actions     |

## How it works

```
Browser ──▶ Next.js /api/* ──(shared secret)──▶ NestJS API ──▶ Postgres
   │                                                │
   └──── multipart upload via signed URLs ──────────┴──▶ Object storage (Backblaze B2)
```

The browser only ever calls same-origin `/api/*`. A catch-all route handler forwards those
requests to the API, which keeps the API host private, avoids CORS and makes the auth cookie
first-party. Server Components do the authenticated reads; Client Components own the recorder,
player and other interactive state.

More detail, including routes, error reporting and deployment, is in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Running locally

Requires Node.js 22 and the [backend](https://github.com/SmokeNova/noom-backend) running locally
(port 4000 by default).

```bash
npm ci
cp .env.example .env.local
npm run dev
```

In `.env.local`, set `INTERNAL_API_URL` to the backend's URL and `PROXY_SHARED_SECRET` to the same
value the backend uses. The app runs at `http://localhost:3000`.

```bash
npm run typecheck
npm run lint
npm test
```

## License

Source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE). You may read, run and
modify the code for non-commercial purposes. Commercial use is not permitted.

Noom is a portfolio project and is not affiliated with Loom.

## Contact

Built by **Maaz Imran**. [Portfolio](https://maazimran.dev) · [LinkedIn](https://www.linkedin.com/in/maaz-imran-b15897323/)
