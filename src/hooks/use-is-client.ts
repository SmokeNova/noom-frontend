import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * True only after the client has hydrated. Avoids the
 * react-hooks/set-state-in-effect lint error that a `useEffect(() =>
 * setMounted(true), [])` mount flag would trigger, while still rendering
 * the server-matching fallback on the first client pass.
 */
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
