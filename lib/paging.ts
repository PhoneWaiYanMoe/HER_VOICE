import { z } from "zod";

/**
 * "Show more" paging for lists that load on the server: ?show=40 renders the
 * first 40. Links and a GET form, so it works without JavaScript. The value is
 * rounded up to a whole step and capped, so a crafted URL can't ask for more
 * than `max` rows.
 */
export function showParam(step: number, max: number) {
  return z.coerce
    .number()
    .int()
    .catch(step)
    .transform((n) => Math.min(max, Math.max(step, Math.ceil(n / step) * step)));
}
