import { describe, expect, it } from "vitest";
import { dayBucket, isLong } from "@/lib/when";

describe("dayBucket (feed day dividers, Vietnam time)", () => {
  // 10:00 on 29 Dec 2026 in Vietnam (UTC+7).
  const now = new Date("2026-12-29T03:00:00Z");
  it("counts calendar days, not 24-hour spans", () => {
    expect(dayBucket(new Date("2026-12-28T17:30:00Z"), now)).toBe("today"); // 00:30 ICT on the 29th
    expect(dayBucket(new Date("2026-12-28T16:30:00Z"), now)).toBe("yesterday"); // 23:30 ICT on the 28th
  });
  it("groups the rest of the week, then older posts", () => {
    expect(dayBucket(new Date("2026-12-24T03:00:00Z"), now)).toBe("week");
    expect(dayBucket(new Date("2026-12-22T03:00:00Z"), now)).toBe("earlier");
  });
  it("treats a clock a little ahead as today", () => {
    expect(dayBucket(new Date("2026-12-29T04:00:00Z"), now)).toBe("today");
  });
});

describe("isLong (Read more in the feed)", () => {
  it("is false for an ordinary post", () => {
    expect(isLong("A short post.")).toBe(false);
  });
  it("is true for many characters or many lines", () => {
    expect(isLong("a".repeat(281))).toBe(true);
    expect(isLong("1\n2\n3\n4\n5\n6\n7")).toBe(true);
  });
});
