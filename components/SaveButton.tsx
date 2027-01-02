import Link from "next/link";
import { toggleSaved } from "@/app/actions/saved";
import { Icon } from "./Icon";

/** 48 px round bookmark (Figma "Save"): mist on white, violet on the deep partner card. */
const ROUND = {
  mist: "grid size-12 shrink-0 place-items-center rounded-full bg-mist p-0 text-pd transition-colors aria-pressed:bg-lilac",
  violet:
    "grid size-12 shrink-0 place-items-center rounded-full bg-violet p-0 text-white transition-colors aria-pressed:bg-white aria-pressed:text-[#5c3585]",
};

const WIDE =
  "inline-flex h-12 items-center gap-2 rounded-full bg-mist px-5 text-[15px] font-semibold text-pd no-underline transition-colors aria-pressed:bg-lilac";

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
  tone = "mist",
}: {
  type: "org" | "article";
  id: string;
  saved: boolean;
  signedIn: boolean;
  /** Accessible name, e.g. "Save CSAGA" / "Remove CSAGA from saved". */
  label: string;
  /** Visible text for a pill with a label (guide page). */
  wide?: string;
  tone?: "mist" | "violet";
}) {
  const className = wide ? WIDE : ROUND[tone];
  const icon = <Icon name={saved ? "bookmarkOn" : "bookmark"} size={20} />;

  if (!signedIn) {
    return (
      <Link href="/start" aria-label={wide ? undefined : label} className={className}>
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
      <button type="submit" aria-label={wide ? undefined : label} aria-pressed={saved} className={className}>
        {icon}
        {wide}
      </button>
    </form>
  );
}
