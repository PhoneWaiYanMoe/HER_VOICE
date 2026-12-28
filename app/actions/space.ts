"use server";

import { revalidatePath } from "next/cache";
import { getMember } from "@/lib/session";
import {
  appealSchema,
  idSchema,
  postSchema,
  replySchema,
  reportSchema,
  spaceErrorFor,
  type SpaceError,
} from "@/lib/space";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Every SafeSpace write runs with the member's own token, so RLS and the
 * triggers in migration 2 decide what is allowed, not this file.
 */
export type SpaceState =
  | { status: "idle" }
  | { status: "error"; error: SpaceError }
  | { status: "ok"; postStatus?: "pending" | "published"; urgent?: boolean };

const fail = (error: SpaceError): SpaceState => ({ status: "error", error });

export async function createPost(_prev: SpaceState, formData: FormData): Promise<SpaceState> {
  if (!(await getMember())) return fail("signIn");
  const parsed = postSchema.safeParse({
    body: formData.get("body"),
    tag: formData.get("tag"),
    lang: formData.get("lang"),
  });
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .insert({ body: parsed.data.body, tag: parsed.data.tag, lang: parsed.data.lang })
    .select("status, urgent")
    .single();
  if (error) return fail(spaceErrorFor(error.code));

  revalidatePath("/space");
  return { status: "ok", postStatus: data.status === "published" ? "published" : "pending", urgent: data.urgent };
}

export async function createReply(_prev: SpaceState, formData: FormData): Promise<SpaceState> {
  if (!(await getMember())) return fail("signIn");
  const parsed = replySchema.safeParse({
    parentId: formData.get("parentId"),
    body: formData.get("body"),
    lang: formData.get("lang"),
  });
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("posts")
    .insert({ parent_id: parsed.data.parentId, body: parsed.data.body, lang: parsed.data.lang })
    .select("status, urgent")
    .single();
  if (error) return fail(spaceErrorFor(error.code));

  revalidatePath(`/space/${parsed.data.parentId}`);
  revalidatePath("/space");
  return { status: "ok", postStatus: data.status === "published" ? "published" : "pending", urgent: data.urgent };
}

export async function reportPost(_prev: SpaceState, formData: FormData): Promise<SpaceState> {
  if (!(await getMember())) return fail("signIn");
  const parsed = reportSchema.safeParse({ postId: formData.get("postId"), reason: formData.get("reason") });
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reports").insert({ post_id: parsed.data.postId, reason: parsed.data.reason });
  if (error) return fail(spaceErrorFor(error.code));

  revalidatePath("/space", "layout");
  return { status: "ok" };
}

export async function deleteMyPost(_prev: SpaceState, formData: FormData): Promise<SpaceState> {
  if (!(await getMember())) return fail("signIn");
  const parsed = idSchema.safeParse({ postId: formData.get("postId") });
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("delete_my_post", { p_post_id: parsed.data.postId });
  if (error) return fail(spaceErrorFor(error.code));

  revalidatePath("/space", "layout");
  return { status: "ok" };
}

/** MOD-6: one appeal per moderator decision. RLS checks it is your own removed post. */
export async function appealDecision(_prev: SpaceState, formData: FormData): Promise<SpaceState> {
  if (!(await getMember())) return fail("signIn");
  const parsed = appealSchema.safeParse({ postId: formData.get("postId"), message: formData.get("message") });
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("appeals")
    .insert({ post_id: parsed.data.postId, message: parsed.data.message });
  if (error) return fail(error.code === "23505" ? "alreadyAppealed" : spaceErrorFor(error.code));

  revalidatePath("/space", "layout");
  return { status: "ok" };
}
