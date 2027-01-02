/**
 * An on/off setting row (ME-2; Figma screen 11): title and description on the
 * left, a 50 × 30 switch on the right, violet when on. The switch is a submit
 * button with role="switch", so it works without JavaScript and screen
 * readers announce its state; the description is read with it.
 */
export function SwitchForm({
  id,
  action,
  checked,
  title,
  description,
}: {
  id: string;
  action: (formData: FormData) => Promise<void>;
  checked: boolean;
  title: string;
  description: string;
}) {
  return (
    <form action={action} className="flex min-h-[65px] items-center gap-3 border-b border-mist px-[18px] py-[13px]">
      <span className="min-w-0 flex-1 leading-[1.4]">
        <span id={`${id}-label`} className="block text-[14px] font-semibold">
          {title}
        </span>
        <span id={`${id}-desc`} className="block text-[12px] leading-[1.45] text-mu">
          {description}
        </span>
      </span>
      <input type="hidden" name="value" value={checked ? "off" : "on"} />
      <button
        type="submit"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        className="relative h-[30px] w-[50px] shrink-0 rounded-full bg-soft transition-colors before:absolute before:top-[3px] before:left-[3px] before:size-6 before:rounded-full before:bg-white before:transition-transform aria-checked:bg-violet aria-checked:before:translate-x-5"
      />
    </form>
  );
}
