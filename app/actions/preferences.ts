"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import {
  APP_ICON_COOKIE,
  AUTOLOCK_COOKIE,
  COUNTRY_COOKIE,
  DISGUISE_COOKIE,
  LOCALE_COOKIE,
  THEME_COOKIE,
  locales,
  themes,
} from "@/i18n/config";
import { AUTOLOCK_MINUTES } from "@/lib/device";
import { countries } from "@/lib/emergency";

const ONE_YEAR = 60 * 60 * 24 * 365;
const cookieOptions = {
  path: "/",
  maxAge: ONE_YEAR,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  httpOnly: true,
};

const localeSchema = z.enum(locales);
const themeSchema = z.enum(themes);

export async function setLocale(formData: FormData): Promise<void> {
  const parsed = localeSchema.safeParse(formData.get("locale"));
  if (!parsed.success) return;
  (await cookies()).set(LOCALE_COOKIE, parsed.data, cookieOptions);
}

export async function setTheme(formData: FormData): Promise<void> {
  const parsed = themeSchema.safeParse(formData.get("theme"));
  if (!parsed.success) return;
  (await cookies()).set(THEME_COOKIE, parsed.data, cookieOptions);
}

const countrySchema = z.enum(countries);
const onOffSchema = z.enum(["on", "off"]);

/** ME-2 / EM-2: which country's emergency numbers to show. */
export async function setCountry(formData: FormData): Promise<void> {
  const parsed = countrySchema.safeParse(formData.get("country"));
  if (!parsed.success) return;
  (await cookies()).set(COUNTRY_COOKIE, parsed.data, cookieOptions);
}

/** SAFE-2: tab title "Notes" and a plain icon. */
export async function setDisguise(formData: FormData): Promise<void> {
  const parsed = onOffSchema.safeParse(formData.get("value"));
  if (!parsed.success) return;
  const store = await cookies();
  if (parsed.data === "on") store.set(DISGUISE_COOKIE, "1", cookieOptions);
  else store.delete(DISGUISE_COOKIE);
}

/** SAFE-4: neutral screen after a few idle minutes. Off by default. */
export async function setAutoLock(formData: FormData): Promise<void> {
  const parsed = onOffSchema.safeParse(formData.get("value"));
  if (!parsed.success) return;
  const store = await cookies();
  if (parsed.data === "on") store.set(AUTOLOCK_COOKIE, String(AUTOLOCK_MINUTES), cookieOptions);
  else store.delete(AUTOLOCK_COOKIE);
}

/** SAFE-5: installed app name and icon. Neutral unless the person picks branded. */
export async function setAppIcon(formData: FormData): Promise<void> {
  const parsed = z.enum(["neutral", "branded"]).safeParse(formData.get("appIcon"));
  if (!parsed.success) return;
  const store = await cookies();
  if (parsed.data === "branded") store.set(APP_ICON_COOKIE, "branded", cookieOptions);
  else store.delete(APP_ICON_COOKIE);
}
