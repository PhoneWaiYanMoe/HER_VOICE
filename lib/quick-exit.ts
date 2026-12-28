/** Where quick exit sends the user: a real, neutral page (SAFE-1). */
export const QUICK_EXIT_URL = "https://www.google.com/search?q=weather";

/** Two Escape presses within this window trigger quick exit. */
export const DOUBLE_ESC_WINDOW_MS = 700;

/**
 * Returns a function to call on every Escape press. It returns true when the
 * press completes a double-press within the window. Pure and clock-injectable
 * so it can be unit-tested.
 */
export function createDoubleEscDetector(windowMs = DOUBLE_ESC_WINDOW_MS) {
  let last = -Infinity;
  return function onEscape(now: number): boolean {
    const isDouble = now - last <= windowMs;
    last = isDouble ? -Infinity : now;
    return isDouble;
  };
}

/** A shake is this many strong jolts within the window (SAFE-1). */
export const SHAKE_THRESHOLD = 15; // m/s², gravity removed
export const SHAKE_JOLTS = 3;
export const SHAKE_WINDOW_MS = 1000;
const JOLT_GAP_MS = 120; // one physical jolt fires several events; count it once

/**
 * Returns a function to call with each motion sample (acceleration without
 * gravity, in m/s²). It returns true once enough jolts land in the window.
 * Walking or putting the phone down stays well under the threshold.
 */
export function createShakeDetector({
  threshold = SHAKE_THRESHOLD,
  jolts = SHAKE_JOLTS,
  windowMs = SHAKE_WINDOW_MS,
} = {}) {
  let hits: number[] = [];
  return function onMotion(now: number, x: number, y: number, z: number): boolean {
    if (Math.hypot(x, y, z) < threshold) return false;
    if (hits.length && now - hits[hits.length - 1] < JOLT_GAP_MS) return false;
    hits = [...hits.filter((t) => now - t <= windowMs), now];
    if (hits.length < jolts) return false;
    hits = [];
    return true;
  };
}

/**
 * Leaves the site at once. `replace` swaps the current history entry, so
 * pressing Back does not return to HerVoice.
 */
export function quickExit(win: Pick<Window, "location"> = window): void {
  win.location.replace(QUICK_EXIT_URL);
}
