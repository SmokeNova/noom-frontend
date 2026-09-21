import { describe, expect, it } from "vitest";
import {
  maintenanceDestination,
  shouldReloadForMaintenanceEvent,
} from "./routing";

describe("maintenanceDestination", () => {
  it("sends every application page to maintenance while enabled", () => {
    expect(maintenanceDestination("/", "enabled")).toBe("/maintenance");
    expect(maintenanceDestination("/library/video-id", "enabled")).toBe(
      "/maintenance",
    );
  });

  it("does not redirect the maintenance page to itself", () => {
    expect(maintenanceDestination("/maintenance", "enabled")).toBeNull();
  });

  it("returns the maintenance page home after the flag is disabled", () => {
    expect(maintenanceDestination("/maintenance", "disabled")).toBe("/");
  });

  it("fails open without creating a redirect loop when status is unknown", () => {
    expect(maintenanceDestination("/library", "unknown")).toBeNull();
    expect(maintenanceDestination("/maintenance", "unknown")).toBeNull();
  });
});

describe("shouldReloadForMaintenanceEvent", () => {
  it("reloads an active application page when maintenance starts", () => {
    expect(shouldReloadForMaintenanceEvent("/settings", true, false)).toBe(true);
  });

  it("reloads the maintenance page when maintenance ends", () => {
    expect(
      shouldReloadForMaintenanceEvent("/maintenance", false, true),
    ).toBe(true);
  });

  it("does nothing when the document already represents the event state", () => {
    expect(shouldReloadForMaintenanceEvent("/maintenance", true, false)).toBe(
      false,
    );
    expect(shouldReloadForMaintenanceEvent("/library", false, true)).toBe(false);
  });

  it("ignores replayed and initial-off events", () => {
    expect(
      shouldReloadForMaintenanceEvent("/maintenance", false, undefined),
    ).toBe(false);
    expect(shouldReloadForMaintenanceEvent("/library", true, true)).toBe(false);
  });
});
