import "server-only";
import { after } from "next/server";
import { cache } from "react";
import { createSupabaseServerClient } from "./supabase/server";
import { supabasePublicEnv } from "./supabase/env";

export type Member = {
  id: string;
  alias: string;
  avatar: "linh" | "mya";
  role: "member" | "moderator" | "admin";
  trust: "new" | "trusted";
  suspended: boolean;
};

/** The signed-in account's own profile, or null. Cached per request. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!supabasePublicEnv()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, alias, avatar, role, trust, suspended_at")
    .eq("id", userId)
    .maybeSingle();
  if (!data) return null;

  // DATA-3: keeps last_seen_at fresh for the 12-month inactivity purge. Runs
  // after the response is sent; the database writes at most once a day.
  after(async () => {
    await supabase.rpc("touch_last_seen");
  });

  return {
    id: data.id,
    alias: data.alias,
    avatar: data.avatar,
    role: data.role,
    trust: data.trust,
    suspended: data.suspended_at !== null,
  };
});
