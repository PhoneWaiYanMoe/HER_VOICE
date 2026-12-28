/**
 * Emergency numbers live in code, not the database, so they work offline and
 * never depend on Supabase (EM-2, EM-3). Keyed by country, not by language:
 * a Myanmar migrant living in Vietnam needs Vietnam's numbers.
 * Partners confirm every number before a real launch.
 */
export type EmergencyLine = { number: string; labelKey: "police" | "ambulance" | "child" | "social" };

export const EMERGENCY_NUMBERS = {
  VN: [
    { number: "113", labelKey: "police" },
    { number: "115", labelKey: "ambulance" },
    { number: "111", labelKey: "child" },
  ],
  TH: [
    { number: "191", labelKey: "police" },
    { number: "1669", labelKey: "ambulance" },
    { number: "1300", labelKey: "social" },
  ],
  MM: [
    { number: "199", labelKey: "police" },
    { number: "192", labelKey: "ambulance" },
  ],
} as const satisfies Record<string, readonly EmergencyLine[]>;

export type Country = keyof typeof EMERGENCY_NUMBERS;
export const countries = Object.keys(EMERGENCY_NUMBERS) as [Country, ...Country[]];
export const DEFAULT_COUNTRY: Country = "VN";

export function toCountry(value: string | undefined | null): Country {
  return (countries as string[]).includes(value ?? "") ? (value as Country) : DEFAULT_COUNTRY;
}

export function emergencyNumbersFor(country: string | undefined | null): readonly EmergencyLine[] {
  return EMERGENCY_NUMBERS[toCountry(country)];
}
