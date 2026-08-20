import { describe, expect, it } from "vitest";
import { watchResultForStatus } from "./watch-result";

describe("watchResultForStatus", () => {
  it("collapses every refusal to not found", () => {
    expect(watchResultForStatus()).toEqual({ state: "not_found" });
  });
});
