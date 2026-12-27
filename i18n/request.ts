import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALE_COOKIE, localeFromAcceptLanguage, toLocale } from "./config";

// The locale comes from a cookie (no /en/ prefix in URLs). The first visit
// falls back to the browser's Accept-Language header.
export default getRequestConfig(async () => {
  const cookieValue = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = cookieValue
    ? toLocale(cookieValue)
    : localeFromAcceptLanguage((await headers()).get("accept-language"));

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
