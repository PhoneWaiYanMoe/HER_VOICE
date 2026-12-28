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
  "inline-flex items-center justify-center gap-2 rounded-btn px-4 font-semibold whitespace-nowrap no-underline disabled:opacity-60";

export const buttonStyles = {
  primary: `${buttonBase} h-[50px] bg-p text-[15px] text-on-p`,
  outline: `${buttonBase} h-11 border border-bd-strong bg-bg text-[14px] text-pd`,
  danger: `${buttonBase} h-11 bg-al text-[14px] text-on-al`,
  text: "inline-flex min-h-11 items-center text-[13px] font-semibold text-pd",
} as const;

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
