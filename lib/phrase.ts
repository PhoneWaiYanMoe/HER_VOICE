import { createHmac, randomInt } from "node:crypto";
import { wordlist } from "@scure/bip39/wordlists/english.js";

/**
 * Recovery phrase (DESIGN §2). 4 words from the 2,048-word BIP-39 list,
 * chosen with a cryptographic RNG: 2048^4 ≈ 1.8 × 10^13 (44 bits).
 * For a real pilot, raise PHRASE_WORDS to 5 (55 bits).
 */
export const PHRASE_WORDS = 4;
export const MEMBER_EMAIL_DOMAIN = "members.invalid";

const WORDS = new Set(wordlist);

export function generatePhrase(words = PHRASE_WORDS): string[] {
  return Array.from({ length: words }, () => wordlist[randomInt(wordlist.length)]);
}

/** Lowercases, and collapses spaces, commas and line breaks between words. */
export function normalisePhrase(input: string): string {
  return input
    .normalize("NFKC")
    .toLowerCase()
    .split(/[\s,.;]+/)
    .filter(Boolean)
    .join(" ");
}

/** True if the input has the right number of words, all from the list. */
export function isValidPhrase(input: string, words = PHRASE_WORDS): boolean {
  const parts = normalisePhrase(input).split(" ").filter(Boolean);
  return parts.length === words && parts.every((w) => WORDS.has(w));
}

/**
 * The auth "email" for a phrase: HMAC-SHA256 with a server-only pepper.
 * Not a real address; nothing is ever sent to it. Without the pepper,
 * a database dump gives no way to test phrase guesses offline.
 */
export function memberEmailFor(phrase: string, pepper: string): string {
  if (pepper.length < 16) throw new Error("PHRASE_PEPPER is missing or too short");
  const digest = createHmac("sha256", pepper).update(normalisePhrase(phrase)).digest("hex");
  return `${digest.slice(0, 32)}@${MEMBER_EMAIL_DOMAIN}`;
}

/** The auth password: the normalised phrase. Supabase Auth stores it bcrypt-hashed. */
export function memberPasswordFor(phrase: string): string {
  return normalisePhrase(phrase);
}
