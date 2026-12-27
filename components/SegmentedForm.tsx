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
    <form action={action} role="group" aria-label={label} className="flex rounded-btn bg-track p-[3px]">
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
            className="h-[38px] rounded-[9px] px-3 text-[13px] text-mu aria-pressed:bg-bg aria-pressed:font-semibold aria-pressed:text-pd aria-pressed:shadow-[0_1px_2px_rgba(33,26,43,.16)]"
          >
            {option.label}
          </button>
        );
      })}
    </form>
  );
}
