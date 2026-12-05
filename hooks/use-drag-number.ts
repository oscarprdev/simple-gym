"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { dragStepValue } from "@/lib/drag-step";

const STEP_PX = 24;

type Options = {
  value: number;
  min: number;
  max: number;
  /** Called once per gesture (or key press) with the new value, only when it changed. */
  onCommit: (value: number) => void;
};

/** Pointer + keyboard handling for a vertical drag number control. */
export function useDragNumber({ value, min, max, onCommit }: Options) {
  // Live value while the finger is down; null when idle (then `value` is shown).
  const [live, setLive] = useState<number | null>(null);
  const gesture = useRef<{ startY: number; startValue: number; last: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { startY: event.clientY, startValue: value, last: value };
    setLive(value);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g) return;
    const next = dragStepValue({
      startValue: g.startValue,
      deltaY: event.clientY - g.startY,
      stepPx: STEP_PX,
      min,
      max,
    });
    if (next === g.last) return;
    g.last = next;
    setLive(next);
    try {
      navigator.vibrate?.(8);
    } catch {
      // Haptics are optional.
    }
  }

  function end(commit: boolean) {
    const g = gesture.current;
    gesture.current = null;
    setLive(null);
    if (commit && g && g.last !== g.startValue) onCommit(g.last);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const delta =
      event.key === "ArrowUp" || event.key === "ArrowRight" ? 1
      : event.key === "ArrowDown" || event.key === "ArrowLeft" ? -1
      : event.key === "PageUp" ? 5
      : event.key === "PageDown" ? -5
      : 0;
    if (!delta) return;
    event.preventDefault();
    if (event.repeat) return;
    const next = Math.min(max, Math.max(min, value + delta));
    if (next !== value) onCommit(next);
  }

  return {
    display: live ?? value,
    dragging: live !== null,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: () => end(true),
      onPointerCancel: () => end(false),
      onKeyDown,
    },
  };
}
