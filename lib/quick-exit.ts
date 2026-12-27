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

/**
 * Leaves the site at once. `replace` swaps the current history entry, so
 * pressing Back does not return to HerVoice.
 */
export function quickExit(win: Pick<Window, "location"> = window): void {
  win.location.replace(QUICK_EXIT_URL);
}
