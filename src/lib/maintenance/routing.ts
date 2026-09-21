export const MAINTENANCE_PATH = "/maintenance";

export type MaintenanceStatus = "enabled" | "disabled" | "unknown";

/**
 * The routing decision shared by Next Proxy and its unit tests. `unknown`
 * deliberately fails open for the application, but never ejects somebody from
 * an already-rendered maintenance page and creates a redirect loop.
 */
export function maintenanceDestination(
  pathname: string,
  status: MaintenanceStatus,
): string | null {
  if (status === "enabled" && pathname !== MAINTENANCE_PATH) {
    return MAINTENANCE_PATH;
  }
  if (status === "disabled" && pathname === MAINTENANCE_PATH) return "/";
  return null;
}

export function shouldReloadForMaintenanceEvent(
  pathname: string,
  maintenance: boolean,
  previous: boolean | undefined,
): boolean {
  // EventSource replays the current state on every connection. Treat only an
  // initial `true` as actionable; an initial `false` on the maintenance page
  // could otherwise reload forever if the request-time status check is down.
  if (previous === maintenance || (previous === undefined && !maintenance)) {
    return false;
  }
  return maintenance
    ? pathname !== MAINTENANCE_PATH
    : pathname === MAINTENANCE_PATH;
}
