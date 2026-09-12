import { describe, expect, it } from "vitest";
import { onboardingVisibilityFrom } from "./onboarding";

describe("onboardingVisibilityFrom", () => {
  it("preserves either supported visibility", () => {
    expect(onboardingVisibilityFrom("private")).toBe("private");
    expect(onboardingVisibilityFrom("link")).toBe("link");
  });

  it("defaults invalid URL state to private", () => {
    expect(onboardingVisibilityFrom(undefined)).toBe("private");
    expect(onboardingVisibilityFrom("restricted")).toBe("private");
    expect(onboardingVisibilityFrom(["link", "private"])).toBe("private");
  });
});
