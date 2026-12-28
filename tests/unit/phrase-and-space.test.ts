import { describe, expect, it } from "vitest";
import { wordlist } from "@scure/bip39/wordlists/english.js";
import {
  PHRASE_WORDS,
  generatePhrase,
  isValidPhrase,
  memberEmailFor,
  memberPasswordFor,
  normalisePhrase,
} from "@/lib/phrase";
import { POST_MAX, REPLY_MAX, postSchema, replySchema, reportSchema, spaceErrorFor } from "@/lib/space";

const PEPPER = "test-pepper-0123456789abcdef";

describe("recovery phrase (ID-1, ID-3)", () => {
  it("has 4 words from the 2,048-word list", () => {
    expect(wordlist).toHaveLength(2048);
    const words = generatePhrase();
    expect(words).toHaveLength(PHRASE_WORDS);
    expect(words.every((w) => wordlist.includes(w))).toBe(true);
  });

  it("is random", () => {
    const phrases = new Set(Array.from({ length: 200 }, () => generatePhrase().join(" ")));
    expect(phrases.size).toBe(200);
  });

  it("is forgiving about case, spacing and separators when typed back", () => {
    expect(normalisePhrase("  Lotus,River\n seven   MOON ")).toBe("lotus river seven moon");
    expect(isValidPhrase("lotus river seven moon")).toBe(false); // "lotus" is not in the list
    expect(isValidPhrase("abandon ability able about")).toBe(true);
    expect(isValidPhrase("abandon ability able")).toBe(false);
  });

  it("maps to a stable, non-reversible auth email that depends on the pepper", () => {
    const a = memberEmailFor("Abandon ability able about", PEPPER);
    expect(a).toBe(memberEmailFor("abandon  ability able about", PEPPER));
    expect(a).toMatch(/^[0-9a-f]{32}@members\.invalid$/);
    expect(a).not.toContain("abandon");
    expect(memberEmailFor("abandon ability able about", PEPPER + "x")).not.toBe(a);
  });

  it("refuses a missing pepper", () => {
    expect(() => memberEmailFor("abandon ability able about", "")).toThrow();
  });

  it("uses the normalised phrase as the password, long enough for the 12-character minimum", () => {
    expect(memberPasswordFor(" ACT act act act ")).toBe("act act act act");
    expect(memberPasswordFor("act act act act").length).toBeGreaterThanOrEqual(12);
  });
});

describe("SafeSpace input validation (SS-1, SS-3, NFR-7)", () => {
  it("accepts a normal post and trims it", () => {
    const r = postSchema.safeParse({ body: "  hello  ", tag: "share", lang: "vi" });
    expect(r.success && r.data.body).toBe("hello");
  });

  it("enforces length limits", () => {
    expect(postSchema.safeParse({ body: "x".repeat(POST_MAX + 1), tag: "share", lang: "en" }).success).toBe(false);
    expect(postSchema.safeParse({ body: "   ", tag: "share", lang: "en" }).success).toBe(false);
    const parentId = "2b1f3c1e-8a52-4d8e-9a43-1c2d3e4f5a6b";
    expect(replySchema.safeParse({ parentId, body: "x".repeat(REPLY_MAX + 1), lang: "en" }).success).toBe(false);
    expect(replySchema.safeParse({ parentId, body: "ok", lang: "en" }).success).toBe(true);
  });

  it("rejects unknown tags, languages, reasons and ids", () => {
    expect(postSchema.safeParse({ body: "hi", tag: "news", lang: "en" }).success).toBe(false);
    expect(postSchema.safeParse({ body: "hi", tag: "share", lang: "fr" }).success).toBe(false);
    expect(reportSchema.safeParse({ postId: "not-a-uuid", reason: "spam" }).success).toBe(false);
    expect(reportSchema.safeParse({ postId: "2b1f3c1e-8a52-4d8e-9a43-1c2d3e4f5a6b", reason: "boring" }).success).toBe(
      false,
    );
  });

  it("maps database error codes to friendly messages", () => {
    expect(spaceErrorFor("HV004")).toBe("rateLimited");
    expect(spaceErrorFor("23505")).toBe("alreadyReported");
    expect(spaceErrorFor("XX000")).toBe("failed");
  });
});
