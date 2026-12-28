import { describe, expect, it } from "vitest";
import { foldForSearch, localized, matchesSearch, parseArticleBody } from "@/lib/content";
import { countries, emergencyNumbersFor, toCountry } from "@/lib/emergency";
import { createShakeDetector } from "@/lib/quick-exit";

describe("shake detector (SAFE-1)", () => {
  it("triggers on three strong jolts within a second", () => {
    const onMotion = createShakeDetector();
    expect(onMotion(0, 20, 0, 0)).toBe(false);
    expect(onMotion(250, 0, -22, 0)).toBe(false);
    expect(onMotion(500, 18, 5, 3)).toBe(true);
  });

  it("ignores gentle movement and jolts spread out over time", () => {
    const onMotion = createShakeDetector();
    for (let t = 0; t < 3000; t += 50) expect(onMotion(t, 3, 4, 2)).toBe(false);
    const slow = createShakeDetector();
    expect(slow(0, 20, 0, 0)).toBe(false);
    expect(slow(1200, 20, 0, 0)).toBe(false);
    expect(slow(2400, 20, 0, 0)).toBe(false);
  });

  it("counts one physical jolt once even if it fires many events", () => {
    const onMotion = createShakeDetector();
    expect(onMotion(0, 20, 0, 0)).toBe(false);
    expect(onMotion(16, 20, 0, 0)).toBe(false);
    expect(onMotion(32, 20, 0, 0)).toBe(false);
  });
});

describe("Support Hub search (HUB-3)", () => {
  it("ignores case and Vietnamese tone marks", () => {
    expect(foldForSearch("  Hà Nội  Đà Nẵng ")).toBe("ha noi da nang");
    expect(matchesSearch("ha noi", ["CSAGA", "Hà Nội"])).toBe(true);
    expect(matchesSearch("PHÁP LÝ", ["Trợ giúp pháp lý"])).toBe(true);
  });

  it("needs every word to match, and an empty query matches everything", () => {
    expect(matchesSearch("legal hanoi", ["Legal aid", "HCMC"])).toBe(false);
    expect(matchesSearch("   ", ["anything"])).toBe(true);
  });
});

describe("staff text fallback (HUB-5)", () => {
  it("falls back to English and flags it", () => {
    expect(localized({ en: "Hello", vi: "Xin chào" }, "vi")).toEqual({ text: "Xin chào", lang: "vi", fallback: false });
    expect(localized({ en: "Hello" }, "my")).toEqual({ text: "Hello", lang: "en", fallback: true });
    expect(localized(null, "en")).toEqual({ text: "", lang: "en", fallback: false });
  });
});

describe("article bodies (LRN-1)", () => {
  it("parses headings, lists and paragraphs from plain text", () => {
    expect(parseArticleBody("Intro line\nsame paragraph\n\n## Title\n\n- one\n- two\r\n\r\nEnd")).toEqual([
      { type: "paragraph", text: "Intro line same paragraph" },
      { type: "heading", text: "Title" },
      { type: "list", items: ["one", "two"] },
      { type: "paragraph", text: "End" },
    ]);
  });

  it("never produces markup: HTML stays as text", () => {
    expect(parseArticleBody("<script>alert(1)</script>")).toEqual([
      { type: "paragraph", text: "<script>alert(1)</script>" },
    ]);
  });
});

describe("emergency numbers by country (EM-2)", () => {
  it("uses the chosen country and falls back to Vietnam", () => {
    expect(countries).toContain("VN");
    expect(emergencyNumbersFor("TH").map((l) => l.number)).toEqual(["191", "1669", "1300"]);
    expect(toCountry("xx")).toBe("VN");
    expect(emergencyNumbersFor(null)[0].number).toBe("113");
  });
});
