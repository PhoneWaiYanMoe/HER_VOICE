import { Icon, type IconName } from "@/components/Icon";

/**
 * A settings row that shows its current value ("Language · English ›") and
 * opens to a set of choices (2026-12-28 design). <details> + a form, so it
 * works without JavaScript; keyed on the value so it closes after a choice
 * re-renders the page.
 */
export function PickerRow({
  icon,
  label,
  action,
  name,
  current,
  options,
  hint,
  last = false,
}: {
  icon: IconName;
  label: string;
  action: (formData: FormData) => Promise<void>;
  name: string;
  current: string;
  options: { value: string; label: string; lang?: string }[];
  /** Shown above the choices when the row is open. */
  hint?: string;
  last?: boolean;
}) {
  const selected = options.find((option) => option.value === current);
  return (
    <details key={current} className={`group ${last ? "" : "border-b border-bd"}`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3.5 px-[18px] py-2 [&::-webkit-details-marker]:hidden">
        <Icon name={icon} className="shrink-0 text-pd" />
        <span className="flex-1 text-[15px] font-medium">{label}</span>
        <span lang={selected?.lang} className="text-[14px] text-mu">
          {selected?.label ?? current}
        </span>
        <Icon name="chevron" size={16} className="shrink-0 text-mu transition-transform group-open:rotate-90" />
      </summary>
      {hint && <p className="-mt-1 pr-[18px] pb-2.5 pl-[54px] text-[13px] text-mu">{hint}</p>}
      <form action={action} role="group" aria-label={label} className="flex flex-wrap gap-2 pr-[18px] pb-4 pl-[54px]">
        {options.map((option) => (
          <button
            key={option.value}
            type="submit"
            name={name}
            value={option.value}
            lang={option.lang}
            aria-pressed={option.value === current}
            className="h-10 rounded-full bg-bg px-4 text-[14px] font-medium text-tx transition-[background-color,color,scale] active:scale-95 aria-pressed:bg-p aria-pressed:font-semibold aria-pressed:text-on-p"
          >
            {option.label}
          </button>
        ))}
      </form>
    </details>
  );
}
