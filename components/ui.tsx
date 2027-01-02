/** Small presentational pieces shared across screens (DESIGN §8). */

export function Badge({
  tone = "outline",
  children,
}: {
  tone?: "outline" | "chip" | "urgent";
  children: React.ReactNode;
}) {
  const tones = {
    outline: "bg-bg text-tx-2 shadow-[inset_0_0_0_1px_var(--bd-strong)]",
    chip: "bg-chip text-tx-2",
    urgent: "bg-al text-on-al",
  };
  return (
    <span className={`shrink-0 rounded-badge px-2 py-[3px] text-[12px] leading-[18px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 font-semibold whitespace-nowrap no-underline transition-[scale,background-color,opacity] duration-150 active:scale-[.97] disabled:opacity-60 disabled:active:scale-100";

/** Pill buttons. Member screens follow the Figma "Button" component: 62 px, Violet / White / Quiet. */
export const buttonStyles = {
  primary: `${buttonBase} h-[62px] bg-p text-[17px] text-on-p`,
  /** White pill on a dark band (Figma Tone=White). */
  white: `${buttonBase} h-[62px] bg-white text-[17px] text-[#5c3585]`,
  /** Text-only pill on a dark band (Figma Tone=Quiet). */
  quiet: `${buttonBase} h-12 text-[15px] text-white`,
  /** 48 px secondary pill on mist / white (Website, Copy, Sign out). */
  mist: `${buttonBase} h-12 bg-mist text-[15px] text-pd`,
  paper: `${buttonBase} h-12 bg-paper text-[15px] text-pd`,
  /** Main action in a dense form (staff editors). */
  primaryCompact: `${buttonBase} h-11 bg-p text-[14px] text-on-p`,
  /** Staff queue decisions (54 px, as in the moderator design). */
  decide: `${buttonBase} h-[54px] bg-p text-[14px] text-on-p`,
  decideSoft: `${buttonBase} h-[54px] bg-tint text-[14px] text-pd`,
  decideText: "inline-flex h-[54px] items-center px-2.5 text-[14px] font-semibold text-pd",
  soft: `${buttonBase} h-11 bg-tint text-[14px] text-pd`,
  outline: `${buttonBase} h-11 border border-bd-strong bg-bg text-[14px] text-pd`,
  danger: `${buttonBase} h-12 bg-al text-[15px] text-on-al`,
  /** White pill on a deep violet card. */
  onDeep: `${buttonBase} h-12 bg-on-deep text-[14px] text-deep`,
  text: "inline-flex min-h-11 items-center text-[13px] font-semibold text-pd",
} as const;

const chipBase =
  "flex h-11 shrink-0 cursor-pointer items-center rounded-full px-4 text-[13px] font-medium no-underline transition-[background-color,color,scale] duration-200 active:scale-95 has-focus-visible:outline-3 has-focus-visible:outline-p";

/**
 * Pill filter chips (Figma "Choices"). The chosen one is violet: mark it with
 * aria-current="true" (links), aria-pressed (buttons) or a checked radio inside
 * (labels). `mist` on white pages, `paper` on lilac pages, `night` on the dark
 * New post screen.
 */
export const chips = {
  mist: `${chipBase} bg-mist text-tx aria-[current=true]:bg-p aria-[current=true]:font-semibold aria-[current=true]:text-on-p aria-pressed:bg-p aria-pressed:font-semibold aria-pressed:text-on-p has-checked:bg-p has-checked:font-semibold has-checked:text-on-p`,
  paper: `${chipBase} bg-paper text-tx aria-[current=true]:bg-p aria-[current=true]:font-semibold aria-[current=true]:text-on-p has-checked:bg-p has-checked:font-semibold has-checked:text-on-p`,
  night: `${chipBase} bg-deep text-white has-checked:bg-white has-checked:font-semibold has-checked:text-[#5c3585]`,
} as const;

/** Older name, used by the staff queue tabs. */
export const chipStyle = chips.mist;

/** Big display heading (Bricolage ExtraBold, tight), as on every Figma screen. Burmese gets room to breathe. */
export const display =
  "font-display font-extrabold leading-[0.98] tracking-[-0.035em] [&:lang(my)]:leading-[1.4] [&:lang(my)]:tracking-normal";

/** Section heading (Bricolage Bold). */
export const heading = "font-display font-bold leading-[1.05] tracking-[-0.025em] [&:lang(my)]:leading-[1.5]";

/** Polite live region for success and error messages after a form submits. */
export function FormMessage({ tone, children }: { tone: "ok" | "error"; children?: React.ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={children ? `text-[14px] ${tone === "error" ? "font-semibold text-al" : "text-tx-2"}` : "sr-only"}
    >
      {children}
    </p>
  );
}

/** Position in a staggered entrance (animate-rise / animate-pop read --i). Capped so long lists don't lag. */
export function stagger(index: number): React.CSSProperties {
  return { "--i": Math.min(index, 8) } as React.CSSProperties;
}
