import type { Organization } from "@/lib/library";

const STAGE: Record<Organization["verification"], string> = {
  listed: "text-pd shadow-[inset_0_0_0_1px_var(--soft)]",
  contacted: "bg-lilac text-pd",
  verified: "bg-gold text-[#211a2b]",
};

/** HUB-2 badges (Figma screen 8): soft outline Listed, lilac Contacted, gold ✓ Verified partner. */
export function VerificationBadge({ stage, label }: { stage: Organization["verification"]; label: string }) {
  return (
    <span className={`shrink-0 rounded-full px-3 py-[5px] text-[12px] leading-[17px] font-semibold ${STAGE[stage]}`}>
      {label}
    </span>
  );
}
