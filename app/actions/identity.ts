"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { generatePhrase, isValidPhrase, memberEmailFor, memberPasswordFor } from "@/lib/phrase";
import { createSupabaseAdminClient, phrasePepper } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CreateIdentityState =
  | { status: "idle" }
  | { status: "error"; error: "busy" | "failed" }
  | { status: "created"; alias: string; avatar: "linh" | "mya"; words: string[] };

const avatarSchema = z.enum(["linh", "mya"]);

/**
 * ID-1…3: creates an anonymous member. The phrase is returned once in this
 * response and is never stored or logged; only its bcrypt hash (Supabase Auth)
 * and the peppered HMAC email exist afterwards.
 */
export async function createIdentity(_prev: CreateIdentityState, formData: FormData): Promise<CreateIdentityState> {
  const avatar = avatarSchema.catch("linh").parse(formData.get("avatar"));
  const admin = createSupabaseAdminClient();
  const pepper = phrasePepper();

  // Global sign-up limit (no IP addresses are kept).
  const { data: recent, error: countError } = await admin.rpc("signups_last_hour");
  const { data: limits } = await admin.from("settings").select("value").eq("key", "rate_limits").maybeSingle();
  const maxPerHour = Number((limits?.value as { signups_per_hour?: number } | null)?.signups_per_hour ?? 100);
  if (countError || Number(recent) >= maxPerHour) return { status: "error", error: "busy" };

  for (let attempt = 0; attempt < 3; attempt++) {
    const words = generatePhrase();
    const phrase = words.join(" ");
    const email = memberEmailFor(phrase, pepper);
    const password = memberPasswordFor(phrase);

    const { data: created, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { avatar },
    });
    if (error) {
      // A phrase collision is astronomically unlikely; just try another phrase.
      if (error.code === "email_exists") continue;
      console.error("createIdentity: createUser failed", error.code);
      return { status: "error", error: "failed" };
    }

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      await admin.auth.admin.deleteUser(created.user.id);
      console.error("createIdentity: sign-in failed", signInError.code);
      return { status: "error", error: "failed" };
    }

    const { data: profile } = await admin.from("profiles").select("alias").eq("id", created.user.id).single();
    return { status: "created", alias: profile?.alias ?? "", avatar, words };
  }
  return { status: "error", error: "failed" };
}

export type RestoreState = { status: "idle" } | { status: "error"; error: "invalid" | "wrong" | "rate" };

/** ID-4: sign back in with the phrase. One generic error for any wrong phrase. */
export async function restoreIdentity(_prev: RestoreState, formData: FormData): Promise<RestoreState> {
  const input = z.string().max(200).catch("").parse(formData.get("phrase"));
  if (!isValidPhrase(input)) return { status: "error", error: "invalid" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: memberEmailFor(input, phrasePepper()),
    password: memberPasswordFor(input),
  });
  if (error) {
    // Supabase Auth rate-limits sign-in attempts; tell the user to wait.
    return { status: "error", error: error.status === 429 ? "rate" : "wrong" };
  }
  redirect("/space");
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

export type DeleteAccountState =
  { status: "idle" } | { status: "error"; error: "invalid" | "wrong" | "staff" | "failed" };

/**
 * ME-3: delete the account after re-entering the recovery phrase. The phrase
 * must map to the signed-in account's email (HMAC with the server pepper).
 * The database function then deletes or anonymises the posts and removes the
 * auth user, which cascades to everything else.
 */
export async function deleteAccount(_prev: DeleteAccountState, formData: FormData): Promise<DeleteAccountState> {
  const input = z.string().max(200).catch("").parse(formData.get("phrase"));
  const keepPosts = formData.get("posts") === "keep";
  if (!isValidPhrase(input)) return { status: "error", error: "invalid" };

  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  const email = typeof claims?.claims?.email === "string" ? claims.claims.email : "";
  const expected = Buffer.from(memberEmailFor(input, phrasePepper()));
  const actual = Buffer.from(email);
  if (!email || expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { status: "error", error: "wrong" };
  }

  const { error } = await supabase.rpc("delete_account", { p_keep_posts: keepPosts });
  if (error) {
    if (error.code === "HV009") return { status: "error", error: "staff" };
    console.error("deleteAccount failed", error.code);
    return { status: "error", error: "failed" };
  }
  // The auth user is gone; clear the session cookies on this device.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/?deleted=1");
}
