/**
 * Emergency numbers live in code, not the database, so they work offline and
 * never depend on Supabase (EM-2, EM-3). Keyed by country, not by language:
 * a Myanmar migrant living in Vietnam needs Vietnam's numbers.
 */
export type EmergencyLine = { number: string; labelKey: "police" | "ambulance" | "child" };

export const EMERGENCY_NUMBERS: Record<string, EmergencyLine[]> = {
  VN: [
    { number: "113", labelKey: "police" },
    { number: "115", labelKey: "ambulance" },
    { number: "111", labelKey: "child" },
  ],
};

export const DEFAULT_COUNTRY = "VN";

export function emergencyNumbersFor(country: string | undefined | null): EmergencyLine[] {
  return EMERGENCY_NUMBERS[country ?? ""] ?? EMERGENCY_NUMBERS[DEFAULT_COUNTRY];
}
