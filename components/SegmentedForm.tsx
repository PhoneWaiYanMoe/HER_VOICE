/**
 * Segmented control as a plain form, so it works without JavaScript (Figma
 * "Choice": a lilac track with the chosen option in white).
 */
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
  options: { value: string; label: string; lang?: string; title?: string }[];
}) {
  return (
    <form action={action} role="group" aria-label={label} className="flex shrink-0 rounded-[20px] bg-lilac p-[3px]">
      {options.map((option) => {
        const selected = option.value === current;
        return (
          <button
            key={option.value}
            type="submit"
            name={name}
            value={option.value}
            lang={option.lang}
            title={option.title}
            aria-pressed={selected}
            className="h-9 rounded-[17px] px-3 text-[13px] text-mu transition-[background-color,color] duration-200 aria-pressed:bg-paper aria-pressed:font-semibold aria-pressed:text-pd"
          >
            {option.label}
          </button>
        );
      })}
    </form>
  );
}
