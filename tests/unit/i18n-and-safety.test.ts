import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { localeFromAcceptLanguage, toLocale, toTheme } from "@/i18n/config";
import { buildCsp } from "@/lib/csp";
import { emergencyNumbersFor } from "@/lib/emergency";

describe("locale resolution", () => {
  it("accepts supported locales and falls back to English", () => {
    expect(toLocale("vi")).toBe("vi");
    expect(toLocale("fr")).toBe("en");
    expect(toLocale(undefined)).toBe("en");
  });

  it("picks the best match from Accept-Language", () => {
    expect(localeFromAcceptLanguage("my-MM,my;q=0.9,en;q=0.5")).toBe("my");
    expect(localeFromAcceptLanguage("fr-FR,vi;q=0.8,en;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("fr-FR,vi;q=0.8")).toBe("vi");
    expect(localeFromAcceptLanguage(null)).toBe("en");
  });

  it("validates the theme cookie", () => {
    expect(toTheme("dark")).toBe("dark");
    expect(toTheme("<script>")).toBe("auto");
  });
});

describe("translations", () => {
  const load = (l: string) => JSON.parse(readFileSync(`messages/${l}.json`, "utf8"));
  const keys = (obj: Record<string, unknown>, prefix = ""): string[] =>
    Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === "object" ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
    );

  it("vi and my have exactly the same keys as en", () => {
    const en = keys(load("en")).sort();
    expect(keys(load("vi")).sort()).toEqual(en);
    expect(keys(load("my")).sort()).toEqual(en);
  });
});

describe("emergency numbers (EM-2)", () => {
  it("defaults to Vietnam's national numbers", () => {
    expect(emergencyNumbersFor(undefined).map((l) => l.number)).toEqual(["113", "115", "111"]);
    expect(emergencyNumbersFor("XX").map((l) => l.number)).toEqual(["113", "115", "111"]);
  });
});

describe("Content-Security-Policy", () => {
  const csp = buildCsp({ nonce: "abc", supabaseUrl: "https://proj.supabase.co", isDev: false });

  it("allows scripts only by nonce in production (no unsafe-eval)", () => {
    expect(csp).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(csp).not.toContain("unsafe-eval");
  });

  it("blocks framing and plugins", () => {
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("allows only our Supabase project for API and realtime", () => {
    expect(csp).toContain("connect-src 'self' https://proj.supabase.co wss://proj.supabase.co");
  });
});
