import "server-only";
import { z } from "zod";

/**
 * Server-side environment, validated once and never exposed to the browser.
 *
 * Both variables are secrets in the sense that matters: `INTERNAL_API_URL` is
 * the upstream host the same-origin proxy hides, and `PROXY_SHARED_SECRET` is
 * what the API checks to prove a request came through that proxy. Neither is
 * `NEXT_PUBLIC_*`, and the `server-only` import above makes importing this file
 * from a Client Component a build error rather than a leak.
 */
const serverEnvSchema = z.object({
  /**
   * Where the NestJS API actually lives — `http://localhost:4000` in
   * development, the Render service in production. The browser never learns
   * this: it calls `/api/*` on this origin and the Route Handler forwards
   * server-to-server (IMPLEMENTATION_PLAN §2.4.2).
   */
  INTERNAL_API_URL: z.url(),

  /**
   * Must match the API's value of the same name. Optional here because the API
   * treats an unset secret as "local development, allow everything" — but if it
   * is set there and missing here, every proxied request comes back 403.
   */
  PROXY_SHARED_SECRET: z.string().min(16).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

/**
 * Parsed on first use rather than at import time, deliberately.
 *
 * `next build` executes module scope while prerendering, and CI builds the app
 * with no environment at all (`npm ci && npm run build` on every PR). A
 * top-level `parse()` would turn that into a failed build for a variable no
 * static page needs. Every caller here runs per-request, where the variable is
 * genuinely required — so this fails loudly at the first request instead, which
 * is the moment it actually matters.
 */
export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid server environment:\n${issues}\n\nSee .env.example.`);
  }

  cached = parsed.data;
  return cached;
}
