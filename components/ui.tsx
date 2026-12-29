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

/** Pill buttons (2026-12-28 redesign): 58 px main action, 44–48 px for the rest. */
export const buttonStyles = {
  primary: `${buttonBase} h-[58px] bg-p text-[17px] text-on-p`,
  /** Main action in a dense form (staff editors). */
  primaryCompact: `${buttonBase} h-11 bg-p text-[14px] text-on-p`,
  /** Staff queue decisions (54 px, as in the moderator design). */
  decide: `${buttonBase} h-[54px] bg-p text-[14px] text-on-p`,
  decideSoft: `${buttonBase} h-[54px] bg-tint text-[14px] text-pd`,
  decideText: "inline-flex h-[54px] items-center px-2.5 text-[14px] font-semibold text-pd",
  soft: `${buttonBase} h-11 bg-tint text-[14px] text-pd`,
  outline: `${buttonBase} h-11 border border-bd-strong bg-bg text-[14px] text-pd`,
  danger: `${buttonBase} h-11 bg-al text-[14px] text-on-al`,
  /** White pill on a deep violet card. */
  onDeep: `${buttonBase} h-12 bg-on-deep text-[14px] text-deep`,
  text: "inline-flex min-h-11 items-center text-[13px] font-semibold text-pd",
} as const;

/** Pill filter chip. Use aria-current="true" (links) or aria-pressed (buttons) for the chosen one. */
export const chipStyle =
  "flex h-11 shrink-0 items-center rounded-full bg-sf px-[18px] text-[14px] font-medium text-tx no-underline transition-[background-color,color,scale] duration-200 active:scale-95 aria-[current=true]:bg-tx aria-[current=true]:font-semibold aria-[current=true]:text-bg aria-pressed:bg-tx aria-pressed:font-semibold aria-pressed:text-bg";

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
