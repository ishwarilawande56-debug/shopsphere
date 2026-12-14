import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false while rendering on the server, true in the browser. Stores that read
// localStorage use this so the first client render matches the server HTML.
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
