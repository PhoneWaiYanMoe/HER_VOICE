import { enter, type Entrance } from "@/lib/motion";

/**
 * "Voices as light" (Figma, 2026-12-29): every screen is built from bands of
 * colour with a wavy top edge and three thin lines of light under the crest.
 * The curve is the design's own: wavelength 195 px, drawn long enough for wide
 * screens, and it drifts sideways by one wavelength so the loop is seamless.
 * Each wave is its own HTML layer, so the drift runs on the compositor.
 * Decorative only (aria-hidden); reduced motion stops the drift.
 */

export type Band = "night" | "deep" | "violet" | "soft" | "lilac" | "mist" | "paper";

/** The lines of light are the next band up, as in the design. */
const LINE: Record<Band, Band> = {
  night: "deep",
  deep: "violet",
  violet: "soft",
  soft: "lilac",
  lilac: "soft",
  mist: "soft",
  paper: "lilac",
};

export const bandColor = (band: Band) => `var(--${band})`;

/** Text colours that read on each band. */
export const ON_BAND: Record<Band, { text: string; muted: string }> = {
  night: { text: "text-white", muted: "text-[#e4d8f1]" },
  deep: { text: "text-white", muted: "text-[#e4d8f1]" },
  violet: { text: "text-white", muted: "text-white" },
  soft: { text: "text-tx", muted: "text-tx-2" },
  lilac: { text: "text-tx", muted: "text-pd" },
  mist: { text: "text-tx", muted: "text-mu" },
  paper: { text: "text-tx", muted: "text-mu" },
};

const WIDTH = 3900; // wider than any screen plus one wavelength of drift

type Flow = "left" | "right";
const FLOW: Record<Flow, string> = { left: "animate-drift", right: "animate-drift-back" };

/** One wave along y = mid, `amp` the control-point height (the design uses 16–26). */
function curve(mid: number, amp: number, period = 195) {
  let d = `M0 ${mid}`;
  for (let x = 0; x < WIDTH; x += period) {
    // Control points at 0.182 and 0.318 of the wavelength, as drawn in Figma.
    d += `C${x + 0.182 * period} ${mid - amp} ${x + 0.318 * period} ${mid - amp} ${x + period / 2} ${mid}`;
    d += `C${x + 0.682 * period} ${mid + amp} ${x + 0.818 * period} ${mid + amp} ${x + period} ${mid}`;
  }
  return d;
}

const LINE_OFFSETS = [
  { dy: 11, width: 3 },
  { dy: 20, width: 2 },
  { dy: 29, width: 1.2 },
];

/** The top edge of a band: the fill below the curve and the three lines of light. */
function WaveCap({ band, amp, flow, seconds }: { band: Band; amp: number; flow: Flow; seconds: number }) {
  const height = amp * 2 + 34;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height }}>
      <svg
        focusable="false"
        width={WIDTH}
        height={height}
        className={`block max-w-none ${FLOW[flow]}`}
        style={{ "--drift": `${seconds}s` } as React.CSSProperties}
      >
        <path d={`${curve(amp, amp)}L${WIDTH} ${height}L0 ${height}Z`} fill={bandColor(band)} />
        {LINE_OFFSETS.map(({ dy, width }) => (
          <path key={dy} d={curve(amp + dy, amp)} fill="none" stroke={bandColor(LINE[band])} strokeWidth={width} />
        ))}
      </svg>
    </div>
  );
}

/**
 * A band of colour with a wavy top. Put it after the band it overlaps and
 * give it a negative top margin; later bands paint over earlier ones.
 * `amp` 24 for doors and bands, 16 for the paper edge under content.
 * Neighbouring bands flow opposite ways, one wavelength every `seconds`.
 */
export function WaveBand({
  band,
  amp = 24,
  flow = "left",
  seconds = 5,
  entrance,
  className = "",
  children,
}: {
  band: Band;
  amp?: number;
  flow?: Flow;
  seconds?: number;
  /** Moves the colour in without its content (the phrase bands slide in from the sides). */
  entrance?: Entrance;
  className?: string;
  children?: React.ReactNode;
}) {
  // The solid part starts just above the lowest point of the curve, so no gap shows.
  const solidFrom = Math.round(amp * 1.6);
  return (
    <div className={`relative ${className}`}>
      <div aria-hidden="true" {...(entrance ? enter(entrance, "absolute inset-0") : { className: "absolute inset-0" })}>
        <WaveCap band={band} amp={amp} flow={flow} seconds={seconds} />
        <div className="absolute inset-x-0 bottom-0" style={{ top: solidFrom, background: bandColor(band) }} />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

/** A single line ("your thread", gold by default), drifting and, with `draw`, drawn from the left first. */
export function WaveLine({
  color = "var(--gold)",
  amp = 22,
  width = 5,
  period = 195,
  flow = "left",
  seconds = 5,
  draw,
  className = "",
}: {
  color?: string;
  amp?: number;
  width?: number;
  /** Wavelength in px. */
  period?: number;
  /** "still" for a line that does not drift. */
  flow?: Flow | "still";
  seconds?: number;
  /** When the line starts being drawn and how long it takes to cross the screen, in seconds. */
  draw?: { delay: number; duration: number };
  className?: string;
}) {
  const height = amp * 2 + width * 2;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${draw ? "animate-draw" : ""} ${className}`}
      style={
        {
          height,
          ...(draw && { "--draw-delay": `${draw.delay}s`, "--draw": `${draw.duration}s` }),
        } as React.CSSProperties
      }
    >
      <svg
        focusable="false"
        width={WIDTH}
        height={height}
        className={`block max-w-none ${flow === "still" ? "" : FLOW[flow]}`}
        style={{ "--drift": `${seconds}s`, "--wave": `${period}px` } as React.CSSProperties}
      >
        <path d={curve(height / 2, amp, period)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** S-bends in the feed's thread, one every 120 px. */
const BENDS = 80;

/**
 * SafeSpace: the thread that zig-zags between speakers, left to right and
 * back, behind the posts. Scales with the column width. It draws itself down
 * the first screens (7 bends in 3 s, as in the design); the rest, out of sight,
 * is there when the reader arrives.
 */
export function ZigZagThread({ className = "" }: { className?: string }) {
  // S-bends from x=60 to x=330 and back, as in the design.
  let d = "M60 0";
  for (let i = 0; i < BENDS; i++) {
    const y = i * 120;
    const [from, to] = i % 2 ? [330, 60] : [60, 330];
    d += `C${from} ${y + 60} ${to} ${y + 60} ${to} ${y + 120}`;
  }
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 390 9600"
      preserveAspectRatio="xMidYMin slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <path
        d={d}
        fill="none"
        stroke="var(--lilac)"
        strokeWidth={4}
        pathLength={BENDS}
        strokeDasharray={BENDS}
        className="animate-stroke"
        style={{ "--len": BENDS, "--seen": 10, "--draw": "3s", "--draw-delay": "0.6s" } as React.CSSProperties}
      />
    </svg>
  );
}

/** The wavy ring around a portrait (Choose how you appear): radius 80, twelve waves of 6. */
const RING = Array.from({ length: 181 }, (_, i) => {
  const a = (i * 2 * Math.PI) / 180;
  const r = 80 + 6 * Math.sin(12 * a);
  return `${i ? "L" : "M"}${(90 + r * Math.sin(a)).toFixed(1)} ${(90 - r * Math.cos(a)).toFixed(1)}`;
}).join("");

/** Gold "your thread" when chosen, redrawn on each choice; a thin soft ring otherwise. */
export function WaveRing({ chosen, turn, delay }: { chosen: boolean; turn: Flow; delay: number }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 180 180" className="absolute inset-0 size-full">
      <g className="animate-turn" style={{ animationDirection: turn === "left" ? "reverse" : "normal" }}>
        <path
          key={String(chosen)}
          d={RING}
          fill="none"
          stroke={chosen ? "var(--gold)" : "var(--soft)"}
          strokeWidth={chosen ? 5 : 2}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          className="animate-stroke"
          style={{ "--draw-delay": `${delay}s` } as React.CSSProperties}
        />
      </g>
    </svg>
  );
}
