"use client";

import { useEffect } from "react";
import { reportError } from "@/lib/observability/report-error";

/**
 * The last resort: an error in the **root layout itself**, which `error.tsx`
 * cannot catch because a boundary never wraps the layout in its own segment.
 *
 * Next replaces the whole document when this renders, so it brings its own
 * `<html>` and `<body>` — and, less obviously, it gets **none of the app's
 * styling**: no `globals.css`, no theme class, no fonts, no primary-colour
 * variables, because the layout that installs all of that is precisely the thing
 * that failed. Every rule here is therefore inline, and the colours come from
 * `prefers-color-scheme`, which is the only theme signal that survives.
 *
 * That is also why this page is deliberately plain. Anything richer would be a
 * second chance to throw on the screen whose whole job is not to.
 */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    reportError(error, { feature: "app", operation: "global_error_boundary" });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: "#f8f8fa",
          color: "#14141a",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          textAlign: "center",
        }}
      >
        {/* `<title>` as a component: `metadata` exports are not supported in a
            Client Component, and this file has to be one. */}
        <title>Something went wrong · Noom</title>
        <style>{`
          @media (prefers-color-scheme: dark) {
            body { background: #0b0b0f !important; color: #f3f3f7 !important; }
            .noom-card { background: #131318 !important; border-color: #26262f !important; }
            .noom-muted { color: #93939f !important; }
          }
        `}</style>

        <div
          className="noom-card"
          style={{
            width: "100%",
            maxWidth: "480px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "14px",
            padding: "36px 28px",
            borderRadius: "26px",
            border: "1px solid #e6e6ee",
            background: "#ffffff",
          }}
        >
          <span
            aria-hidden
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "999px",
              background: "#5b4bff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "999px",
                background: "#ffffff",
              }}
            />
          </span>

          <h1
            style={{
              margin: 0,
              fontSize: "26px",
              lineHeight: 1.15,
              letterSpacing: "-0.035em",
              fontWeight: 800,
            }}
          >
            Noom couldn’t start.
          </h1>
          <p
            className="noom-muted"
            style={{
              margin: 0,
              fontSize: "14.5px",
              lineHeight: 1.6,
              color: "#6b6b7b",
            }}
          >
            Try loading Noom again. Recordings already saved to your library are
            not affected.
          </p>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={() => unstable_retry()}
              style={{
                height: "44px",
                padding: "0 22px",
                borderRadius: "999px",
                border: "none",
                background: "#5b4bff",
                color: "#ffffff",
                fontSize: "14.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/*
              A real `<a>`, deliberately, and the lint rule is wrong for this
              one file. `next/link` does a client-side navigation inside the
              router — the router that has just failed hard enough to replace
              the document. A full page load is the only navigation that can be
              trusted from here, and it is also the one most likely to fix
              whatever this is.
            */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                height: "44px",
                padding: "0 22px",
                borderRadius: "999px",
                border: "1px solid #e6e6ee",
                display: "inline-flex",
                alignItems: "center",
                color: "inherit",
                textDecoration: "none",
                fontSize: "14.5px",
                fontWeight: 700,
              }}
            >
              Go to the home page
            </a>
          </div>

          {error.digest && (
            <span
              className="noom-muted"
              style={{
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: "11px",
                letterSpacing: "0.08em",
                color: "#6b6b7b",
              }}
            >
              Reference {error.digest}
            </span>
          )}
        </div>
      </body>
    </html>
  );
}
