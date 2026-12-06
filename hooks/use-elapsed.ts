"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared 1s clock: one interval for every subscriber, started with the first
 * and cleared with the last. It stops while the tab is hidden and re-emits on
 * visibilitychange so values are recomputed from Date.now() and never drift.
 */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let now = 0;

function emit() {
  now = Date.now();
  listeners.forEach((listener) => listener());
}

function start() {
  if (timer === undefined && document.visibilityState === "visible") {
    timer = setInterval(emit, 1000);
  }
}

function stop() {
  if (timer !== undefined) clearInterval(timer);
  timer = undefined;
}

function onVisibility() {
  if (document.visibilityState === "visible") {
    emit();
    start();
  } else {
    stop();
  }
}

/** Re-aligns the tick with "now" so a stopwatch started between ticks counts whole seconds from its start. */
export function syncElapsedClock() {
  if (listeners.size === 0) return;
  stop();
  emit();
  start();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    document.addEventListener("visibilitychange", onVisibility);
    now = Date.now();
    start();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    }
  };
}

/** Milliseconds since `since` (epoch ms), ticking every second; null on the server and first paint. */
export function useElapsed(since: number): number | null {
  const current = useSyncExternalStore(
    subscribe,
    () => now,
    () => 0,
  );
  return current === 0 ? null : Math.max(0, current - since);
}
