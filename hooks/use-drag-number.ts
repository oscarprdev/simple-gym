"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { dragPosition } from "@/lib/drag-step";

/** Pixels of finger travel per number; also the wheel's row height. */
export const WHEEL_STEP_PX = 28;

type Options = {
  value: number;
  min: number;
  max: number;
  /** Called once per gesture (or key press) with the new value, only when it changed. */
  onCommit: (value: number) => void;
};

/** Pointer + keyboard handling for a vertical wheel-style drag number control. */
export function useDragNumber({ value, min, max, onCommit }: Options) {
  // Live fractional wheel position while the finger is down; null when idle.
  const [live, setLive] = useState<{ position: number; value: number; moving: boolean } | null>(null);
  const gesture = useRef<{ startY: number; startValue: number; last: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { startY: event.clientY, startValue: value, last: value };
    setLive({ position: value, value, moving: false });
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g) return;
    const next = dragPosition({
      startValue: g.startValue,
      deltaY: event.clientY - g.startY,
      stepPx: WHEEL_STEP_PX,
      min,
      max,
    });
    setLive({ position: next.position, value: next.value, moving: true });
    if (next.value === g.last) return;
    g.last = next.value;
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
    /** Selected number (nearest to the centre while dragging). */
    display: live?.value ?? value,
    /** Wheel centre: fractional while dragging, the committed value otherwise. */
    position: live?.position ?? value,
    pressed: live !== null,
    moving: live?.moving ?? false,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: () => end(true),
      onPointerCancel: () => end(false),
      onKeyDown,
    },
  };
}
