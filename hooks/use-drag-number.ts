"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  cleanNumber,
  clampedSteps,
  dragPosition,
  easeOutCubic,
  momentumDuration,
  momentumSteps,
  pointerVelocity,
  snapToGrid,
  type PointerSample,
} from "@/lib/drag-step";

/** Default pixels of finger travel per step; also the wheel's row height. */
export const WHEEL_STEP_PX = 28;

type Options = {
  value: number;
  min: number;
  max: number;
  /** Value increment per step (may be fractional). Default 1. */
  step?: number;
  /** Pixels of finger travel per step. Default `WHEEL_STEP_PX`. */
  pxPerStep?: number;
  /** Called once per gesture (or key press) with the new value, only when it changed; after momentum it fires when the wheel settles. */
  onCommit: (value: number) => void;
};

/** How long the wheel stays open after the finger lifts (and after any momentum settles). */
export const WHEEL_HOLD_MS = 500;

type Live = { origin: number; position: number; value: number; moving: boolean };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Pointer + keyboard handling for a vertical wheel-style drag number control. */
export function useDragNumber({ value, min, max, step = 1, pxPerStep = WHEEL_STEP_PX, onCommit }: Options) {
  // Live fractional wheel position while the wheel is open (finger down, coasting or holding); null when closed.
  const [live, setLive] = useState<Live | null>(null);
  // Mirror of `live` for handlers, the rAF loop and timers (state is stale inside them).
  const liveRef = useRef<Live | null>(null);
  const gesture = useRef<{ startY: number; startValue: number; last: number } | null>(null);
  const samples = useRef<PointerSample[]>([]);
  const raf = useRef<number | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Last value handed to `onCommit` (or the resting value): keeps it to ONE commit per gesture.
  const base = useRef(value);
  // Target of a coast in flight (null otherwise): committed on unmount so a fling is never dropped.
  const pending = useRef<number | null>(null);
  // Latest `onCommit`, so timers and rAF callbacks never call a stale closure.
  const onCommitRef = useRef(onCommit);
  useEffect(() => {
    onCommitRef.current = onCommit;
  });
  // Viewport centre of the pill at the last press: anchors the portalled wheel (kept while it fades out).
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);

  function show(next: Live | null) {
    liveRef.current = next;
    setLive(next);
  }

  function stopTimers() {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (holdTimer.current !== null) clearTimeout(holdTimer.current);
    holdTimer.current = null;
  }

  function commit(next: number) {
    pending.current = null;
    if (next === base.current) return;
    base.current = next;
    onCommitRef.current(next);
  }

  // Unmounting mid-coast (revalidation moved the tile, navigation): stop the loop but commit the flung value once.
  useEffect(
    () => () => {
      stopTimers();
      if (pending.current !== null) commit(pending.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refs and stable helpers are read
    [],
  );

  function startHold() {
    holdTimer.current = setTimeout(() => {
      holdTimer.current = null;
      show(null);
    }, WHEEL_HOLD_MS);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    setAnchor({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    const coasting = raf.current !== null;
    stopTimers();
    // Pressing again while the wheel is open continues from where it shows.
    const startValue = liveRef.current?.value ?? value;
    if (coasting) commit(startValue);
    else if (!liveRef.current) base.current = value;
    samples.current = [{ y: event.clientY, t: event.timeStamp }];
    gesture.current = { startY: event.clientY, startValue, last: startValue };
    show({ origin: startValue, position: startValue, value: startValue, moving: false });
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g) return;
    samples.current = [...samples.current.slice(-9), { y: event.clientY, t: event.timeStamp }];
    const next = dragPosition({
      startValue: g.startValue,
      deltaY: event.clientY - g.startY,
      stepPx: pxPerStep,
      step,
      min,
      max,
    });
    show({ origin: g.startValue, position: next.position, value: next.value, moving: true });
    if (next.value === g.last) return;
    g.last = next.value;
    try {
      navigator.vibrate?.(8);
    } catch {
      // Haptics are optional.
    }
  }

  /** Keeps the wheel turning from `from` to the grid value `target`, then commits it once. */
  function coast(g: { startValue: number }, from: number, target: number) {
    const duration = momentumDuration(clampedSteps(from, target, step));
    pending.current = target;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const position = from + (target - from) * easeOutCubic(progress);
      if (progress < 1) {
        show({
          origin: g.startValue,
          position,
          value: snapToGrid({ position, origin: g.startValue, step, min, max }),
          moving: true,
        });
        raf.current = requestAnimationFrame(tick);
        return;
      }
      raf.current = null;
      show({ origin: g.startValue, position: target, value: target, moving: false });
      commit(target);
      startHold();
    };
    raf.current = requestAnimationFrame(tick);
  }

  function end(commitGesture: boolean, releasedAt: number) {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    if (!commitGesture) {
      // Cancelled by the browser (e.g. scroll took over): close without committing.
      show(null);
      return;
    }
    const current = liveRef.current;
    const extra = prefersReducedMotion() ? 0 : momentumSteps(pointerVelocity(samples.current, releasedAt), pxPerStep);
    const target = Math.min(max, Math.max(min, cleanNumber(g.last + extra * step)));
    if (current && target !== g.last) {
      coast(g, current.position, target);
      return;
    }
    if (current) show({ ...current, position: g.last, value: g.last, moving: false });
    commit(g.last);
    startHold();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const steps =
      event.key === "ArrowUp" || event.key === "ArrowRight" ? 1
      : event.key === "ArrowDown" || event.key === "ArrowLeft" ? -1
      : event.key === "PageUp" ? 5
      : event.key === "PageDown" ? -5
      : 0;
    const delta = steps * step;
    if (!delta) return;
    event.preventDefault();
    if (event.repeat) return;
    // A press during a coast or hold takes over from the value the wheel shows.
    const wasOpen = liveRef.current !== null;
    const from = liveRef.current?.value ?? value;
    stopTimers();
    pending.current = null;
    if (!wasOpen) base.current = value;
    const next = Math.min(max, Math.max(min, cleanNumber(from + delta)));
    show(null);
    commit(next);
  }

  return {
    /** Wheel origin: the value the current gesture started from (grid anchor). */
    origin: live?.origin ?? value,
    anchor,
    /** Selected number (nearest to the centre while dragging). */
    display: live?.value ?? value,
    /** Wheel centre: fractional while dragging, the committed value otherwise. */
    position: live?.position ?? value,
    pressed: live !== null,
    moving: live?.moving ?? false,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: PointerEvent<HTMLElement>) => end(true, event.timeStamp),
      onPointerCancel: (event: PointerEvent<HTMLElement>) => end(false, event.timeStamp),
      onKeyDown,
    },
  };
}
