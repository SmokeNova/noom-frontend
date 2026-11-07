import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getMaintenanceStatus } = vi.hoisted(() => ({
  getMaintenanceStatus: vi.fn(),
}));

vi.mock("@/lib/maintenance/server", () => ({ getMaintenanceStatus }));

import { proxy } from "./proxy";

describe("maintenance routing in Next Proxy", () => {
  beforeEach(() => getMaintenanceStatus.mockReset());

  it("returns a server redirect before rendering an application route", async () => {
    getMaintenanceStatus.mockResolvedValue("enabled");

    const response = await proxy(
      new NextRequest("https://noom.example/library?sort=newest"),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://noom.example/maintenance",
    );
  });

  it("does not redirect the maintenance page to itself", async () => {
    getMaintenanceStatus.mockResolvedValue("enabled");

    const response = await proxy(
      new NextRequest("https://noom.example/maintenance"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("keeps support links on the handoff page with stricter headers", async () => {
    getMaintenanceStatus.mockResolvedValue("enabled");

    const response = await proxy(
      new NextRequest("https://noom.example/support/sign-in"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  });

  it("redirects the maintenance page home after service is restored", async () => {
    getMaintenanceStatus.mockResolvedValue("disabled");

    const response = await proxy(
      new NextRequest("https://noom.example/maintenance"),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://noom.example/");
  });
});
