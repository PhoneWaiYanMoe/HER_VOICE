/** Calendar days are counted in Vietnam's time zone, where the app is used. */
const ZONE = "Asia/Ho_Chi_Minh";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

export type DayBucket = "today" | "yesterday" | "week" | "earlier";

function dayNumber(date: Date): number {
  return Math.floor(Date.parse(`${dayKey.format(date)}T00:00:00Z`) / 86_400_000);
}

/** Which divider a post sits under in the feed: Today, Yesterday, Earlier this week, Older. */
export function dayBucket(date: Date, now: Date = new Date()): DayBucket {
  const days = dayNumber(now) - dayNumber(date);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return "week";
  return "earlier";
}

/** A post this long is shortened in the feed, with "Read more" opening the thread. */
export function isLong(body: string): boolean {
  return body.length > 280 || body.split("\n").length > 6;
}
