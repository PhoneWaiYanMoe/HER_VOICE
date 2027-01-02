import { describe, expect, it } from "vitest";
import { foldForSearch, searchWords } from "@/lib/content";
import { showParam } from "@/lib/paging";

describe("showParam (?show= for More buttons)", () => {
  const show = showParam(20, 200);
  it("defaults to one step", () => {
    expect(show.parse(undefined)).toBe(20);
    expect(show.parse("abc")).toBe(20);
  });
  it("rounds up to whole steps", () => {
    expect(show.parse("40")).toBe(40);
    expect(show.parse("41")).toBe(60);
  });
  it("is capped, so a URL can't ask for everything", () => {
    expect(show.parse("100000")).toBe(200);
    expect(show.parse("-5")).toBe(20);
  });
});

describe("searchWords (database search input)", () => {
  it("folds Vietnamese like the database does", () => {
    expect(searchWords("Hà  Nội")).toEqual(["ha", "noi"]);
    expect(searchWords("Đà Nẵng")).toEqual(["da", "nang"]);
  });
  it("drops characters that could change a PostgREST filter", () => {
    expect(searchWords("a,b) or(x%*.y")).toEqual(["ab", "orxy"]);
    expect(searchWords("LGBTQ+")).toEqual(["lgbtq+"]);
  });
  it("keeps Burmese vowel signs", () => {
    const word = "ကူညီ";
    expect(searchWords(word)).toEqual([foldForSearch(word)]);
  });
  it("takes at most six words", () => {
    expect(searchWords("a b c d e f g h")).toHaveLength(6);
  });
});
