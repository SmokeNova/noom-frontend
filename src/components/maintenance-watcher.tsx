"use client";

import { useEffect } from "react";
import { shouldReloadForMaintenanceEvent } from "@/lib/maintenance/routing";

interface MaintenanceEvent {
  maintenance: boolean;
}

/**
 * Keeps an already-open tab under the same server-side routing policy as a new
 * request. This never performs a client route transition: it reloads the
 * current document, then Next Proxy makes the 307 decision before rendering.
 */
export function MaintenanceWatcher() {
  useEffect(() => {
    const events = new EventSource("/api/maintenance/events");
    let previous: boolean | undefined;

    const onMaintenance = (event: MessageEvent<string>) => {
      try {
        const payload: unknown = JSON.parse(event.data);
        if (!isMaintenanceEvent(payload)) return;
        const shouldReload = shouldReloadForMaintenanceEvent(
          window.location.pathname,
          payload.maintenance,
          previous,
        );
        previous = payload.maintenance;
        if (shouldReload) {
          window.location.reload();
        }
      } catch {
        // Ignore malformed events. EventSource will keep the last good state
        // and reconnect automatically if the stream itself is interrupted.
      }
    };

    events.addEventListener("maintenance", onMaintenance as EventListener);
    return () => events.close();
  }, []);

  return null;
}

function isMaintenanceEvent(value: unknown): value is MaintenanceEvent {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { maintenance?: unknown }).maintenance === "boolean"
  );
}
