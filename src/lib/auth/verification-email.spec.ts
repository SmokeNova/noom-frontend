import { describe, expect, it } from "vitest";
import { maskEmail, normaliseAuthEmail } from "./verification-email";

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
});
