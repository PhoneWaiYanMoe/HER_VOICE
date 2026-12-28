import { setCountry } from "@/app/actions/preferences";
import { countries, type Country } from "@/lib/emergency";

/** "Vietnam ▾" pop-up list (EM-2). <details> + form, so it works without JavaScript. */
export function CountryMenu({
  current,
  names,
  label,
}: {
  current: Country;
  names: Record<Country, string>;
  label: string;
}) {
  return (
    // Keyed on the value so the menu closes after a choice re-renders the page.
    <details key={current} className="relative">
      <summary
        aria-label={`${label}: ${names[current]}`}
        className="flex h-11 cursor-pointer list-none items-center rounded-btn border border-bd-strong bg-bg px-3.5 text-[13px] font-semibold whitespace-nowrap [&::-webkit-details-marker]:hidden"
      >
        {names[current]} ▾
      </summary>
      <form
        action={setCountry}
        className="absolute right-0 z-30 mt-1 flex w-44 flex-col rounded-btn border border-bd bg-bg p-1 shadow-lg"
      >
        {countries.map((country) => (
          <button
            key={country}
            type="submit"
            name="country"
            value={country}
            aria-current={country === current ? "true" : undefined}
            className="min-h-11 rounded-[9px] px-3 text-left text-sm aria-[current=true]:bg-tint aria-[current=true]:font-semibold aria-[current=true]:text-pd"
          >
            {names[country]}
          </button>
        ))}
      </form>
    </details>
  );
}
