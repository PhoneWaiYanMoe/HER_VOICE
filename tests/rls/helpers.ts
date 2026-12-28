import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { totp } from "./totp";

type Client = SupabaseClient<Database>;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const secret = process.env.SUPABASE_SECRET_KEY ?? "";

export const configured = Boolean(url && publishable && secret);

const noSession = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

/** Service role: only for setting up and cleaning up test data. */
export const admin = (): Client => createClient<Database>(url, secret, noSession);

/** A visitor with no session (the anon role). */
export const visitor = (): Client => createClient<Database>(url, publishable, noSession);

export type TestUser = { id: string; client: Client };

const created: string[] = [];

/** Creates a throwaway account and returns a client signed in as it. */
export async function makeUser(
  setup: Partial<{ role: "member" | "moderator" | "admin"; trust: "new" | "trusted" }> = {},
): Promise<TestUser> {
  const email = `rls-test-${randomBytes(8).toString("hex")}@members.invalid`;
  const password = randomBytes(18).toString("base64url");
  const { data, error } = await admin().auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  created.push(data.user.id);

  if (setup.role || setup.trust) {
    const { error: updateError } = await admin().from("profiles").update(setup).eq("id", data.user.id);
    if (updateError) throw updateError;
  }

  const client = createClient<Database>(url, publishable, noSession);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { id: data.user.id, client };
}

/** Enrols a TOTP factor and verifies it, raising the session to aal2 (admin 2FA). */
export async function withTwoFactor(user: TestUser): Promise<TestUser> {
  const { data, error } = await user.client.auth.mfa.enroll({ factorType: "totp", friendlyName: "test" });
  if (error) throw error;
  const verify = await user.client.auth.mfa.challengeAndVerify({ factorId: data.id, code: totp(data.totp.secret) });
  if (verify.error) throw verify.error;
  return user;
}

/** Removes everything the test accounts wrote, then the accounts. */
export async function cleanup(): Promise<void> {
  const db = admin();
  if (created.length === 0) return;
  await db.from("posts").delete().in("author_id", created);
  for (const id of created.splice(0)) await db.auth.admin.deleteUser(id);
}

/** Inserts a post as the service role (bypasses the trigger) with a chosen status. */
export async function seedPost(
  authorId: string,
  status: Database["public"]["Enums"]["post_status"] = "published",
  parentId: string | null = null,
): Promise<string> {
  const { data, error } = await admin()
    .from("posts")
    .insert({
      author_id: authorId,
      parent_id: parentId,
      tag: parentId ? null : "share",
      lang: "en",
      body: `rls test ${status}`,
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}
