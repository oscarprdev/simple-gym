"use client";

import { useSyncExternalStore } from "react";
import { syncElapsedClock } from "@/hooks/use-elapsed";
import { stopwatchReducer, type StopwatchAction, type StopwatchState } from "../_stopwatch";

/**
 * Client-only rest stopwatch of the open workout screen. A module store (not
 * context) so the forms in tiles and sheets can drive the header without
 * prop drilling; the only client state here, and it never touches the server.
 * It lives while the header is mounted (see `useResetStopwatchOnUnmount`).
 */
let state: StopwatchState = null;
const listeners = new Set<() => void>();

function dispatch(action: StopwatchAction) {
  const next = stopwatchReducer(state, action);
  if (next === state) return;
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStopwatchStart(): StopwatchState {
  return useSyncExternalStore(subscribe, () => state, () => null);
}

/** Restart from 00:00 now; returns an undo to call if the action fails. */
export function startStopwatch(): () => void {
  const previous = state;
  const at = Date.now();
  dispatch({ type: "start", at });
  syncElapsedClock();
  return () => dispatch({ type: "restore", expected: at, previous });
}

/** Hide it; returns an undo to call if the action fails. */
export function clearStopwatch(): () => void {
  const previous = state;
  dispatch({ type: "clear" });
  return () => dispatch({ type: "restore", expected: null, previous });
}

/** Leaving the workout screen forgets the stopwatch. */
export function resetStopwatch() {
  dispatch({ type: "clear" });
}
