import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
};

/**
 * Tells `useLocationHash` the hash may have changed. `history.replaceState`
 * moves it without a `hashchange` event, which is how HashSpy keeps it on the
 * heading being read.
 */
export const notifyHashChange = () => {
  for (const listener of listeners) {
    listener();
  }
};

/** The URL's hash with its `#`, kept current as it moves. Empty on the server. */
export const useLocationHash = () =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => ""
  );
