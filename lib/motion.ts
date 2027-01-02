/**
 * Entrances from the Figma timelines ("Voices as light"). Spread the result on
 * an element: <div {...enter({ delay: 0.8, x: -320, spring: true })} />.
 * Times are in seconds, distances in px, exactly as in the design. The moves
 * themselves are in app/globals.css ("Motion").
 */
export type Entrance = {
  delay?: number;
  /** Where it starts, relative to where it ends. */
  x?: number;
  y?: number;
  scale?: number;
  /** Length of the move. */
  move?: number;
  /** Length of the fade in; false for none. */
  fade?: number | false;
  /** Settle with the design's spring instead of easing out. */
  spring?: boolean;
  /** Keep this much of the delay when it is first scrolled into view (MotionStage). */
  lag?: number;
};

export function enter(
  { delay = 0, x = 0, y = 0, scale = 1, move = 0.7, fade = 0.4, spring = false, lag }: Entrance,
  className = "",
) {
  return {
    className: `${fade === false ? "enter-move" : "enter"} ${className}`.trim(),
    "data-lag": lag,
    // Every variable is set every time: they inherit, and entrances can be nested.
    style: {
      "--in-delay": `${delay}s`,
      "--in-x": `${x}px`,
      "--in-y": `${y}px`,
      "--in-scale": scale,
      "--in-move": `${move}s`,
      "--in-fade": `${fade === false ? 0 : fade}s`,
      "--in-ease": spring ? "var(--spring)" : "var(--ease-expo)",
    } as React.CSSProperties,
  };
}

/** Transition type for links that go a level deeper: the page is pushed in from the right (Figma). */
export const PUSH = ["push"];

/**
 * Figma "text stagger": `total` covers the whole headline, and each word or
 * letter starts halfway through the one before it.
 */
export function staggerTiming(count: number, total: number, overlap = 0.5) {
  const each = total / (1 + Math.max(0, count - 1) * (1 - overlap));
  return { each, step: each * (1 - overlap) };
}

/**
 * Splits a headline into words, and words into letters when `by` is "letter".
 * Burmese is never split into letters: its marks only join up within a word.
 */
export function splitHeadline(line: string, by: "word" | "letter"): string[][] {
  const words = line.normalize("NFC").split(/\s+/).filter(Boolean);
  return words.map((word) => (by === "letter" && !/[\u1000-\u109f]/.test(word) ? Array.from(word) : [word]));
}
