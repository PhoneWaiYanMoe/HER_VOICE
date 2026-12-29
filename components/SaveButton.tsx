import Link from "next/link";
import { toggleSaved } from "@/app/actions/saved";
import { Icon } from "./Icon";

const SQUARE = {
  default:
    "grid size-11 shrink-0 place-items-center rounded-full border border-bd-strong bg-bg p-0 text-pd aria-pressed:border-p aria-pressed:bg-tint",
  deep: "grid size-12 shrink-0 place-items-center rounded-full border border-white/40 p-0 text-on-deep aria-pressed:bg-white/15",
};

/**
 * Bookmark toggle (HUB-4, LRN-2). A plain form, so it works without
 * JavaScript. Visitors get a link to create an identity instead.
 */
export function SaveButton({
  type,
  id,
  saved,
  signedIn,
  label,
  wide,
  tone = "default",
}: {
  type: "org" | "article";
  id: string;
  saved: boolean;
  signedIn: boolean;
  /** Accessible name, e.g. "Save CSAGA" / "Remove CSAGA from saved". */
  label: string;
  /** Visible text for a full-width button (article page). */
  wide?: string;
  /** "deep" on the violet verified-partner card. */
  tone?: "default" | "deep";
}) {
  const square = SQUARE[tone];
  const icon = <Icon name={saved ? "bookmarkOn" : "bookmark"} size={18} />;
  const wideClass =
    "inline-flex h-11 items-center gap-2 rounded-full border border-bd-strong bg-bg px-5 text-[14px] font-semibold text-pd aria-pressed:border-p aria-pressed:bg-tint";

  if (!signedIn) {
    return (
      <Link href="/start" aria-label={wide ? undefined : label} className={wide ? `${wideClass} no-underline` : square}>
        {icon}
        {wide}
      </Link>
    );
  }
  return (
    <form action={toggleSaved}>
      <input type="hidden" name="item_type" value={type} />
      <input type="hidden" name="item_id" value={id} />
      <input type="hidden" name="saved" value={saved ? "1" : "0"} />
      <button
        type="submit"
        aria-label={wide ? undefined : label}
        aria-pressed={saved}
        className={wide ? wideClass : square}
      >
        {icon}
        {wide}
      </button>
    </form>
  );
}
