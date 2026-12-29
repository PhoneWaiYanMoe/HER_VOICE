/** Segmented control as a plain form: works without JavaScript. */
export function SegmentedForm({
  action,
  name,
  label,
  current,
  options,
}: {
  action: (formData: FormData) => Promise<void>;
  name: string;
  label: string;
  current: string;
  options: { value: string; label: string; lang?: string }[];
}) {
  return (
    <form action={action} role="group" aria-label={label} className="flex shrink-0 rounded-full bg-bg p-[3px]">
      {options.map((option) => {
        const selected = option.value === current;
        return (
          <button
            key={option.value}
            type="submit"
            name={name}
            value={option.value}
            lang={option.lang}
            aria-pressed={selected}
            className="h-9 rounded-full px-3.5 text-[13px] text-mu transition-[background-color,color] duration-200 aria-pressed:bg-p aria-pressed:font-semibold aria-pressed:text-on-p"
          >
            {option.label}
          </button>
        );
      })}
    </form>
  );
}
