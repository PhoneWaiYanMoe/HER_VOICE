import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { requireSupabasePublicEnv } from "./env";

/**
 * Service-role client. Bypasses RLS, so it is used only for the few things a
 * member cannot do with their own token: creating their auth account at sign-up
 * and deleting it at account deletion. Never import this from client code.
 */
export function createSupabaseAdminClient() {
  const { url } = requireSupabasePublicEnv();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("SUPABASE_SECRET_KEY is not set");
  return createClient<Database>(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function phrasePepper(): string {
  const pepper = process.env.PHRASE_PEPPER;
  if (!pepper || pepper.length < 16 || pepper === "change-me") {
    throw new Error("PHRASE_PEPPER is not set (see .env.example)");
  }
  return pepper;
}
