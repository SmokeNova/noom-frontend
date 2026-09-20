import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearVerifiedEmail,
  forgetPendingVerificationEmail,
  maskEmail,
  normaliseAuthEmail,
  pendingVerificationEmail,
  rememberPendingVerificationEmail,
  rememberVerifiedEmail,
  verifiedEmail,
} from "./verification-email";

afterEach(() => vi.unstubAllGlobals());

describe("verification email helpers", () => {
  it("normalises email addresses before they are sent or remembered", () => {
    expect(normaliseAuthEmail(" Maya.Kern@Example.COM ")).toBe(
      "maya.kern@example.com",
    );
  });

  it.each([
    ["maya@example.com", "ma•••@example.com"],
    ["a@example.com", "a•••@example.com"],
    ["longaddress@example.com", "lo••••••••@example.com"],
  ])("masks %s without hiding the destination domain", (email, masked) => {
    expect(maskEmail(email)).toBe(masked);
  });

  it("carries only normalised addresses between auth screens", () => {
    const values = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    });

    rememberPendingVerificationEmail(" Maya@Example.COM ");
    expect(pendingVerificationEmail()).toBe("maya@example.com");

    rememberVerifiedEmail(" Maya@Example.COM ");
    expect(pendingVerificationEmail()).toBe("");
    expect(verifiedEmail()).toBe("maya@example.com");

    clearVerifiedEmail();
    forgetPendingVerificationEmail();
    expect(verifiedEmail()).toBe("");
  });

  it("keeps auth usable when the browser blocks session storage", () => {
    vi.stubGlobal("window", {
      get sessionStorage(): Storage {
        throw new DOMException("Storage is disabled", "SecurityError");
      },
    });

    expect(() => rememberPendingVerificationEmail("maya@example.com")).not.toThrow();
    expect(() => rememberVerifiedEmail("maya@example.com")).not.toThrow();
    expect(() => clearVerifiedEmail()).not.toThrow();
    expect(() => forgetPendingVerificationEmail()).not.toThrow();
    expect(pendingVerificationEmail()).toBe("");
    expect(verifiedEmail()).toBe("");
  });
});
