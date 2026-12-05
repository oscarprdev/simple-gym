"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cleanNumber, dragPosition } from "@/lib/drag-step";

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
  /** Called once per gesture (or key press) with the new value, only when it changed. */
  onCommit: (value: number) => void;
};

/** Pointer + keyboard handling for a vertical wheel-style drag number control. */
export function useDragNumber({ value, min, max, step = 1, pxPerStep = WHEEL_STEP_PX, onCommit }: Options) {
  // Live fractional wheel position while the finger is down; null when idle.
  const [live, setLive] = useState<{ origin: number; position: number; value: number; moving: boolean } | null>(null);
  const gesture = useRef<{ startY: number; startValue: number; last: number } | null>(null);
  // Viewport centre of the pill at the last press: anchors the portalled wheel (kept after release so it can fade out).
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    setAnchor({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    gesture.current = { startY: event.clientY, startValue: value, last: value };
    setLive({ origin: value, position: value, value, moving: false });
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g) return;
    const next = dragPosition({
      startValue: g.startValue,
      deltaY: event.clientY - g.startY,
      stepPx: pxPerStep,
      step,
      min,
      max,
    });
    setLive({ origin: g.startValue, position: next.position, value: next.value, moving: true });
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
    const next = Math.min(max, Math.max(min, cleanNumber(value + delta)));
    if (next !== value) onCommit(next);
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
      onPointerUp: () => end(true),
      onPointerCancel: () => end(false),
      onKeyDown,
    },
  };
}
