import "server-only";
import { serverEnv } from "@/lib/env";
import { reportError } from "@/lib/observability/report-error";
import type { MaintenanceStatus } from "./routing";

const STATUS_TIMEOUT_MS = 2_500;

/**
 * Reads only the backend's public operational state. Redis and its credential
 * remain behind NestJS; Next Proxy never connects to Upstash directly.
 */
export async function getMaintenanceStatus(): Promise<MaintenanceStatus> {
  try {
    const { INTERNAL_API_URL, PROXY_SHARED_SECRET } = serverEnv();
    const headers = new Headers({ accept: "application/json" });
    if (PROXY_SHARED_SECRET) {
      headers.set("x-proxy-secret", PROXY_SHARED_SECRET);
    }

    const response = await fetch(`${INTERNAL_API_URL}/maintenance/status`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(STATUS_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`Maintenance status returned HTTP ${response.status}`);
    }

    const body: unknown = await response.json();
    if (!isMaintenanceResponse(body)) {
      throw new Error("Maintenance status returned an invalid response");
    }
    return body.maintenance ? "enabled" : "disabled";
  } catch (error) {
    // This is an availability control, not a new single point of failure. An
    // unreachable backend fails open for normal routes; the backend guard still
    // independently enforces maintenance on every API request once reachable.
    reportError(error, {
      feature: "maintenance",
      operation: "read_status",
      level: "warning",
      code: "maintenance_status_unavailable",
      expected: true,
    });
    return "unknown";
  }
}

function isMaintenanceResponse(
  value: unknown,
): value is { maintenance: boolean } {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { maintenance?: unknown }).maintenance === "boolean"
  );
}
