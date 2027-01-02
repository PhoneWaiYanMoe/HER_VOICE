import { describe, expect, it } from "vitest";
import { enter, splitHeadline, staggerTiming } from "@/lib/motion";

describe("staggerTiming", () => {
  it("fits every piece inside the total, each starting halfway through the last", () => {
    const { each, step } = staggerTiming(5, 0.9);
    expect(step).toBeCloseTo(each / 2);
    expect(step * 4 + each).toBeCloseTo(0.9);
  });

  it("gives a single word the whole time", () => {
    expect(staggerTiming(1, 0.8).each).toBeCloseTo(0.8);
  });
});

describe("splitHeadline", () => {
  it("splits into words, or words into letters", () => {
    expect(splitHeadline("Your safe space", "word")).toEqual([["Your"], ["safe"], ["space"]]);
    expect(splitHeadline("Me too", "letter")).toEqual([
      ["M", "e"],
      ["t", "o", "o"],
    ]);
  });

  it("keeps Vietnamese accents on their letter, even when typed as separate marks", () => {
    expect(splitHeadline("Học".normalize("NFD"), "letter")).toEqual([["H", "ọ", "c"]]);
  });

  it("never splits a Burmese word into letters", () => {
    expect(splitHeadline("လေ့လာရန် စာများ", "letter")).toEqual(
      [["လေ့လာရန်"], ["စာများ"]].map(([w]) => [w.normalize("NFC")]),
    );
  });
});

describe("enter", () => {
  it("sets every variable, so nested entrances never inherit each other's", () => {
    const keys = Object.keys(enter({}).style).sort();
    expect(Object.keys(enter({ x: 5, spring: true, fade: false }).style).sort()).toEqual(keys);
  });
});
