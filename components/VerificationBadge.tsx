import type { Organization } from "@/lib/library";
import { Badge } from "./ui";

/** HUB-2 badges: outline Listed, grey Contacted, solid ✓ Verified partner (DESIGN §8). */
export function VerificationBadge({ stage, label }: { stage: Organization["verification"]; label: string }) {
  if (stage === "verified") {
    return (
      <span className="shrink-0 rounded-badge bg-pd px-2 py-[3px] text-[12px] leading-[18px] font-semibold text-on-p">
        {label}
      </span>
    );
  }
  return <Badge tone={stage === "contacted" ? "chip" : "outline"}>{label}</Badge>;
}
