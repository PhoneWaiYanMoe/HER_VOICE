import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { APP_ICON_COOKIE, AUTOLOCK_COOKIE, COUNTRY_COOKIE, DISGUISE_COOKIE } from "@/i18n/config";
import { toCountry, type Country } from "./emergency";

export const AUTOLOCK_MINUTES = 5;

export type DeviceSettings = {
  country: Country;
  /** SAFE-2: tab shows "Notes" with a plain icon. */
  disguise: boolean;
  /** SAFE-4: minutes of inactivity before the neutral screen; 0 = off (default). */
  autoLockMinutes: number;
  /** SAFE-5: installed app is neutral by default. */
  appIcon: "neutral" | "branded";
};

/** Read from httpOnly cookies, so nothing lives in localStorage (SAFE-3). */
export const getDeviceSettings = cache(async (): Promise<DeviceSettings> => {
  const store = await cookies();
  return {
    country: toCountry(store.get(COUNTRY_COOKIE)?.value),
    disguise: store.get(DISGUISE_COOKIE)?.value === "1",
    autoLockMinutes: store.get(AUTOLOCK_COOKIE)?.value === String(AUTOLOCK_MINUTES) ? AUTOLOCK_MINUTES : 0,
    appIcon: store.get(APP_ICON_COOKIE)?.value === "branded" ? "branded" : "neutral",
  };
});
