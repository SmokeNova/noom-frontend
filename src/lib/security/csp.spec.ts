import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, generateNonce, isFramablePath } from "./csp";

const directive = (csp: string, name: string): string | undefined =>
  csp
    .split(";")
    .map((part) => part.trim())
    .find((part) => part === name || part.startsWith(`${name} `));

const NONCE = "test-nonce";

/**
 * A header is the one kind of code that can regress in complete silence — the
 * app looks identical with a broken policy and with none at all. This suite
 * exists because that already happened once: moving the CSP into the proxy
 * dropped `frame-ancestors` from every page, and only a `curl -D-` of the built
 * site showed it.
 */
describe("contentSecurityPolicy", () => {
  const prod = contentSecurityPolicy(NONCE, false, { framable: false });

  it("carries the request's nonce and strict-dynamic on scripts", () => {
    const scriptSrc = directive(prod, "script-src") ?? "";
    expect(scriptSrc).toContain(`'nonce-${NONCE}'`);
    expect(scriptSrc).toContain("'strict-dynamic'");
  });

  /**
   * mediabunny decodes and remuxes with WebAssembly, so without this the whole
   * recording pipeline stops. It is `wasm-unsafe-eval` and must never quietly
   * become `unsafe-eval`, which would re-open the hole the nonce closes.
   */
  it("allows WebAssembly and never plain eval in production", () => {
    const scriptSrc = directive(prod, "script-src") ?? "";
    expect(scriptSrc).toContain("'wasm-unsafe-eval'");
    expect(scriptSrc).not.toContain("'unsafe-eval'");
    expect(scriptSrc).not.toContain("'unsafe-inline'");
  });

  it("allows eval only in development, where React needs it for stack traces", () => {
    const dev = contentSecurityPolicy(NONCE, true, { framable: false });
    expect(directive(dev, "script-src")).toContain("'unsafe-eval'");
    expect(directive(dev, "connect-src")).toContain("ws:");
  });

  /**
   * The directive makes no exception for `localhost`, so in development it
   * turns every client-side navigation into an https request to a dev server
   * that speaks only http — `ERR_SSL_PROTOCOL_ERROR`, and an app that will not
   * navigate. It has to stay on in production, where it costs nothing.
   */
  it("upgrades insecure requests in production and never in development", () => {
    expect(directive(prod, "upgrade-insecure-requests")).toBe("upgrade-insecure-requests");
    expect(
      directive(
        contentSecurityPolicy(NONCE, true, { framable: false }),
        "upgrade-insecure-requests",
      ),
    ).toBeUndefined();
  });

  /**
   * Video, thumbnails and avatars are presigned URLs on a bucket whose hostname
   * this app is never told — narrowing these to a fixed origin is how you ship
   * a library with no thumbnails.
   */
  it("lets presigned media load from any https origin, and from blobs", () => {
    expect(directive(prod, "img-src")).toContain("https:");
    expect(directive(prod, "media-src")).toContain("blob:");
    expect(directive(prod, "connect-src")).toContain("https:");
    expect(directive(prod, "worker-src")).toContain("blob:");
  });

  it("frames nowhere by default and anywhere on the embed route", () => {
    expect(directive(prod, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(
      directive(contentSecurityPolicy(NONCE, false, { framable: true }), "frame-ancestors"),
    ).toBe("frame-ancestors *");
  });

  it("keeps the directives a policy is worthless without", () => {
    expect(directive(prod, "object-src")).toBe("object-src 'none'");
    expect(directive(prod, "base-uri")).toBe("base-uri 'self'");
    expect(directive(prod, "form-action")).toBe("form-action 'self'");
    expect(directive(prod, "default-src")).toBe("default-src 'self'");
  });
});

describe("isFramablePath", () => {
  it("is the embed route and nothing that merely looks like it", () => {
    expect(isFramablePath("/embed/abc")).toBe(true);
    expect(isFramablePath("/embed")).toBe(true);
    expect(isFramablePath("/library")).toBe(false);
    expect(isFramablePath("/v/abc")).toBe(false);
    // The one that matters: a route whose name starts with the same letters
    // must not inherit `frame-ancestors *`.
    expect(isFramablePath("/embedded-secrets")).toBe(false);
  });
});

describe("generateNonce", () => {
  it("is different every time", () => {
    const nonces = new Set(Array.from({ length: 50 }, generateNonce));
    expect(nonces.size).toBe(50);
  });
});
