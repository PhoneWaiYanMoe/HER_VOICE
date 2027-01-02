/**
 * A settings row whose value is a lilac pill ("Vietnam ▾", Figma screen 11)
 * that opens a short list of choices. <details> + a form, so it works without
 * JavaScript; keyed on the value so it closes after a choice re-renders the page.
 */
export function PickerRow({
  label,
  action,
  name,
  current,
  options,
  hint,
}: {
  label: string;
  action: (formData: FormData) => Promise<void>;
  name: string;
  current: string;
  options: { value: string; label: string; lang?: string }[];
  hint?: string;
}) {
  const selected = options.find((option) => option.value === current);
  return (
    <div className="flex min-h-[69px] items-center gap-3 border-b border-mist px-[18px] py-[13px] last:border-b-0">
      <span className="min-w-0 flex-1 leading-[1.4]">
        <span className="block text-[14px] font-semibold">{label}</span>
        {hint && <span className="block text-[12px] leading-[1.45] text-mu">{hint}</span>}
      </span>
      <details key={current} className="relative shrink-0">
        <summary className="flex h-[42px] cursor-pointer list-none items-center gap-1 rounded-full bg-lilac px-4 text-[13px] font-semibold text-pd [&::-webkit-details-marker]:hidden">
          <span lang={selected?.lang}>{selected?.label ?? current}</span>
          <span aria-hidden="true">▾</span>
        </summary>
        <form
          action={action}
          role="group"
          aria-label={label}
          className="absolute right-0 z-20 mt-1.5 flex w-56 flex-col rounded-[22px] bg-paper p-1.5 shadow-[0_10px_30px_rgba(43,18,69,.18)]"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="submit"
              name={name}
              value={option.value}
              lang={option.lang}
              aria-pressed={option.value === current}
              className="flex min-h-11 items-center rounded-[16px] px-3 text-left text-[14px] text-tx aria-pressed:bg-lilac aria-pressed:font-semibold aria-pressed:text-pd"
            >
              {option.label}
            </button>
          ))}
        </form>
      </details>
    </div>
  );
}
