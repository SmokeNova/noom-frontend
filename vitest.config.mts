import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/**
 * The frontend's first test suite, added at Phase 5 — and deliberately narrow.
 *
 * It covers **pure logic only**: no DOM, no component rendering, no
 * testing-library. That is not laziness, it is where the value is. This app's
 * components are verified by driving the real thing in headless Chromium against
 * a live API, which catches what actually breaks here (a Base UI polymorphism
 * mistake, a hydration order, a media-permission deadlock) and which a jsdom
 * render would not. What a browser drive is *bad* at is pinning arithmetic and
 * branch tables cheaply — an optimistic reaction count, a status-to-state map —
 * and that is exactly what lives in `src/lib`.
 *
 * If component tests are ever wanted, they are an addition to this, not a
 * replacement for the browser pass.
 */
export default defineConfig({
  test: {
    include: ["src/**/*.spec.ts"],
    environment: "node",
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
