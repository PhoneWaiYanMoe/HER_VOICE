/**
 * An on/off setting row (ME-2). The switch is a submit button with
 * role="switch", so it works without JavaScript and screen readers announce
 * its state. The row title and description name it.
 */
export function SwitchForm({
  id,
  action,
  checked,
  title,
  description,
  last,
}: {
  id: string;
  action: (formData: FormData) => Promise<void>;
  checked: boolean;
  title: string;
  description: string;
  last?: boolean;
}) {
  return (
    <form
      action={action}
      className={`flex min-h-[68px] items-center justify-between gap-3 px-[18px] py-3 ${last ? "" : "border-b border-bd"}`}
    >
      <span>
        <b id={`${id}-label`} className="block text-sm font-semibold">
          {title}
        </b>
        <span id={`${id}-desc`} className="block text-[12px] text-mu">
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
        className="relative h-7 w-[46px] shrink-0 rounded-[14px] bg-switch-off transition-colors aria-checked:bg-p before:absolute before:top-[3.5px] before:left-[3.5px] before:size-[21px] before:rounded-full before:bg-white before:transition-transform aria-checked:before:translate-x-[18px]"
      />
    </form>
  );
}
