"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { LOCALE_COOKIE, THEME_COOKIE, locales, themes } from "@/i18n/config";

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
