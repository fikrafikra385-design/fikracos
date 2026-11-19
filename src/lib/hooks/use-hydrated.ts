"use client";

import { useSyncExternalStore } from "react";

/**
 * Returns `false` on the server and during the initial client render,
 * then `true` once the client has hydrated. Use this to guard renders
 * that depend on browser-only state (localStorage, persisted zustand
 * stores, window dimensions, etc.) without triggering cascading renders
 * via `setState` inside `useEffect`.
 */
const emptySubscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHydrated(): boolean {
  return useSyncExternalStore(emptySubscribe, getSnapshot, getServerSnapshot);
}
