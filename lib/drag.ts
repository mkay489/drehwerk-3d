export type DragState = {
  active: boolean;
  pointerId: number;
  lastX: number;
  lastY: number;
  lastT: number;
  moved: boolean;
  dist: number;
  pendingX: number;
  pendingY: number;
  tap: boolean;
  cancelled: boolean;
};

export function createDragState(): DragState {
  return {
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    moved: false,
    dist: 0,
    pendingX: 0,
    pendingY: 0,
    tap: false,
    cancelled: false,
  };
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Shortest signed angle from `from` to `to`, in radians. */
export function shortestAngle(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/** Pointer Capture kann bei synthetischen Zeigern fehlen; dann zieht der Zeiger trotzdem weiter. */
export function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // Kein aktiver Zeiger (z. B. Tastatur- oder Testereignis).
  }
}

export function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // Capture war nie aktiv.
  }
}
