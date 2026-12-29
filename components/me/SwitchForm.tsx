import { Icon, type IconName } from "@/components/Icon";

/**
 * An on/off setting row (ME-2), one line as in the 2026-12-28 design. The
 * switch is a submit button with role="switch", so it works without
 * JavaScript and screen readers announce its state; the description is
 * read with it.
 */
export function SwitchForm({
  id,
  action,
  checked,
  title,
  description,
  icon,
}: {
  id: string;
  action: (formData: FormData) => Promise<void>;
  checked: boolean;
  title: string;
  description: string;
  icon: IconName;
}) {
  return (
    <form action={action} className="flex min-h-14 items-center gap-3.5 border-b border-bd px-[18px] py-2">
      <Icon name={icon} className="shrink-0 text-pd" />
      <span id={`${id}-label`} className="flex-1 text-[15px] font-medium">
        {title}
      </span>
      <span id={`${id}-desc`} className="sr-only">
        {description}
      </span>
      <input type="hidden" name="value" value={checked ? "off" : "on"} />
      <button
        type="submit"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        className="relative h-[30px] w-12 shrink-0 rounded-full bg-switch-off transition-colors before:absolute before:top-[3.5px] before:left-[3.5px] before:size-[23px] before:rounded-full before:bg-white before:transition-transform aria-checked:bg-p aria-checked:before:translate-x-[18px]"
      />
    </form>
  );
}
