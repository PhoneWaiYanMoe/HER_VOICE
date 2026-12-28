"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CLEAR_TRACES_SLUG, orgCategories } from "@/lib/content";
import { getStaff } from "@/lib/staff";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Staff actions. Each one calls Supabase with the staff member's own session,
 * so the database (role checks inside SECURITY DEFINER functions, RLS with
 * is_admin() = admin + aal2) decides. The audit log is written there too.
 */
export type StaffError =
  | "invalid"
  | "signIn"
  | "staffOnly"
  | "needs2fa"
  | "decided"
  | "urgentNoStrike"
  | "ownRole"
  | "notFound"
  | "badCode"
  | "exists"
  | "failed";

export type StaffState =
  { status: "idle" } | { status: "error"; error: StaffError } | { status: "ok"; secret?: string };

const fail = (error: StaffError): StaffState => ({ status: "error", error });

function staffErrorFor(code: string | undefined): StaffError {
  switch (code) {
    case "HV100":
      return "staffOnly";
    case "HV101":
    case "42501":
      return "needs2fa";
    case "HV102":
      return "decided";
    case "HV103":
      return "urgentNoStrike";
    case "HV104":
      return "ownRole";
    case "HV007":
      return "notFound";
    case "23505":
      return "exists";
    case "22P02":
    case "23514":
      return "invalid";
    default:
      return "failed";
  }
}

// ─── Sign-in and 2FA (ID-5) ─────────────────────────────────────────────────

const signInSchema = z.object({ email: z.email().max(200), password: z.string().min(1).max(200) });

export async function staffSignIn(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return fail("signIn");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return fail("signIn");

  const staff = await getStaffAfterSignIn();
  if (!staff) {
    await supabase.auth.signOut();
    return fail("signIn"); // same message: don't reveal which accounts exist
  }
  redirect(staff.role === "admin" ? "/staff/verify" : "/staff");
}

/** getStaff() is cached per request; read the profile fresh after signing in. */
async function getStaffAfterSignIn() {
  const supabase = await createSupabaseServerClient();
  const { data: claims } = await supabase.auth.getClaims();
  const id = claims?.claims?.sub;
  if (!id) return null;
  const { data } = await supabase.from("profiles").select("role, suspended_at").eq("id", id).maybeSingle();
  if (!data || data.role === "member" || data.suspended_at) return null;
  return { role: data.role };
}

const codeSchema = z.string().regex(/^\d{6}$/);

export async function verifyTotp(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const code = codeSchema.safeParse(String(formData.get("code") ?? "").replace(/\s/g, ""));
  if (!code.success) return fail("badCode");

  const supabase = await createSupabaseServerClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp.find((f) => f.status === "verified");
  if (!factor) return fail("notFound");

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.data });
  if (error) return fail("badCode");
  redirect("/staff");
}

export type EnrollState =
  | { status: "idle" }
  | { status: "error"; error: StaffError }
  | { status: "enrolling"; factorId: string; qr: string; secret: string };

/** Starts TOTP enrolment: removes half-finished factors, then returns a QR code to scan. */
export async function startEnroll(): Promise<EnrollState> {
  if (!(await getStaff())) return { status: "error", error: "staffOnly" };
  const supabase = await createSupabaseServerClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  for (const f of factors?.all ?? []) {
    if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "HerVoice staff" });
  if (error || !data) return { status: "error", error: "failed" };
  return { status: "enrolling", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

export async function confirmEnroll(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const code = codeSchema.safeParse(String(formData.get("code") ?? "").replace(/\s/g, ""));
  const factorId = z.uuid().safeParse(formData.get("factorId"));
  if (!code.success || !factorId.success) return fail("badCode");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factorId.data, code: code.data });
  if (error) return fail("badCode");
  redirect("/staff");
}

export async function staffSignOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/staff/login");
}

// ─── Moderation (MOD-4…7) ───────────────────────────────────────────────────

const rejectReasons = [
  "identifying_info",
  "hate_harassment",
  "explicit",
  "recruiting",
  "fake_advice",
  "spam",
  "off_topic",
] as const;
const note = z.string().trim().max(200).optional();

const moderateSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("approve"), postId: z.uuid() }),
  z.object({ op: z.literal("restore"), postId: z.uuid() }),
  z.object({ op: z.literal("keep_private"), postId: z.uuid() }),
  z.object({ op: z.literal("escalate"), postId: z.uuid() }),
  z.object({ op: z.literal("hide"), postId: z.uuid(), note }),
  z.object({
    op: z.literal("reject"),
    postId: z.uuid(),
    reason: z.enum(rejectReasons),
    strike: z.enum(["on"]).optional(),
  }),
  z.object({ op: z.literal("suspend"), memberId: z.uuid(), note }),
  z.object({ op: z.literal("unsuspend"), memberId: z.uuid(), note }),
]);

export async function moderate(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = moderateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const a = parsed.data;
  const supabase = await createSupabaseServerClient();

  const { error } = await (() => {
    switch (a.op) {
      case "approve":
        return supabase.rpc("mod_approve", { p_post_id: a.postId });
      case "restore":
        return supabase.rpc("mod_restore", { p_post_id: a.postId });
      case "keep_private":
        return supabase.rpc("mod_keep_private", { p_post_id: a.postId });
      case "escalate":
        return supabase.rpc("mod_escalate", { p_post_id: a.postId });
      case "hide":
        return supabase.rpc("mod_hide", { p_post_id: a.postId, p_reason: a.note });
      case "reject":
        return supabase.rpc("mod_reject", { p_post_id: a.postId, p_reason: a.reason, p_strike: a.strike === "on" });
      case "suspend":
        return supabase.rpc("mod_suspend", { p_member: a.memberId, p_reason: a.note ?? "" });
      case "unsuspend":
        return supabase.rpc("mod_unsuspend", { p_member: a.memberId, p_reason: a.note });
    }
  })();
  if (error) return fail(staffErrorFor(error.code));

  revalidatePath("/staff", "layout");
  revalidatePath("/space", "layout");
  return { status: "ok" };
}

const appealSchema = z.object({
  appealId: z.uuid(),
  decision: z.enum(["uphold", "overturn"]),
  note,
});

export async function resolveAppeal(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = appealSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("admin_resolve_appeal", {
    p_appeal_id: parsed.data.appealId,
    p_overturn: parsed.data.decision === "overturn",
    p_note: parsed.data.note,
  });
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff", "layout");
  return { status: "ok" };
}

// ─── Team (admin) ───────────────────────────────────────────────────────────

const roles = ["member", "moderator", "admin"] as const;

export async function setRole(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = z.object({ profileId: z.uuid(), role: z.enum(roles) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("admin_set_role", {
    p_profile_id: parsed.data.profileId,
    p_role: parsed.data.role,
  });
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff/team");
  return { status: "ok" };
}

/**
 * Creates a staff login with a one-time temporary password, shown once to the
 * admin. The account is created with the service role (sign-up is off), and
 * the role is then set by admin_set_role with the admin's own session, so the
 * change is checked (admin + 2FA) and audited by the database.
 */
export async function addStaff(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = z
    .object({ email: z.email().max(200), role: z.enum(["moderator", "admin"]) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");

  const supabase = await createSupabaseServerClient();
  const { data: allowed } = await supabase.rpc("is_admin");
  if (!allowed) return fail("needs2fa");

  const password = randomBytes(15).toString("base64url");
  const { data, error } = await createSupabaseAdminClient().auth.admin.createUser({
    email: parsed.data.email,
    password,
    email_confirm: true,
  });
  if (error) return fail(error.code === "email_exists" ? "exists" : "failed");

  const role = await supabase.rpc("admin_set_role", { p_profile_id: data.user.id, p_role: parsed.data.role });
  if (role.error) {
    await createSupabaseAdminClient().auth.admin.deleteUser(data.user.id);
    return fail(staffErrorFor(role.error.code));
  }
  revalidatePath("/staff/team");
  return { status: "ok", secret: password };
}

// ─── Content (HUB-5, LRN-1) ─────────────────────────────────────────────────
// Written straight to the tables: RLS requires is_admin(), and a trigger audits each change.

const text = (max: number) => z.string().trim().max(max);
const trilingual = (max: number, requireEn: boolean) =>
  z.object({ en: requireEn ? text(max).min(1) : text(max), vi: text(max), my: text(max) });

function pickTrilingual(formData: FormData, field: string) {
  return {
    en: formData.get(`${field}_en`) ?? "",
    vi: formData.get(`${field}_vi`) ?? "",
    my: formData.get(`${field}_my`) ?? "",
  };
}

/** Drops empty translations, so the page falls back to English with a "Not yet translated" note. */
function compact(value: { en: string; vi: string; my: string }) {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v.length > 0));
}

const orgSchema = z.object({
  id: z.uuid().optional(),
  name: text(120).min(1),
  description: trilingual(600, true),
  categories: z.array(z.enum(orgCategories)).max(orgCategories.length),
  city: text(80),
  website: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(300)]),
  phone: z.union([
    z.literal(""),
    z
      .string()
      .trim()
      .regex(/^[0-9+() .-]{3,30}$/),
  ]),
  verification: z.enum(["listed", "contacted", "verified"]),
  last_checked: z.iso.date(),
  published: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
});

export async function saveOrganization(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = orgSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    description: pickTrilingual(formData, "description"),
    categories: formData.getAll("categories"),
    city: formData.get("city") ?? "",
    website: formData.get("website") ?? "",
    phone: formData.get("phone") ?? "",
    verification: formData.get("verification"),
    last_checked: formData.get("last_checked"),
    published: formData.get("published") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });
  if (!parsed.success) return fail("invalid");
  const { id, ...o } = parsed.data;
  const row = {
    ...o,
    description: compact(o.description),
    city: o.city || null,
    website: o.website || null,
    phone: o.phone || null,
  };

  const supabase = await createSupabaseServerClient();
  const { error } = id
    ? await supabase.from("organizations").update(row).eq("id", id)
    : await supabase.from("organizations").insert(row);
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff/hub");
  revalidatePath("/hub");
  redirect("/staff/hub");
}

const articleSchema = z.object({
  id: z.uuid().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9-]{2,80}$/)
    .refine((slug) => slug !== CLEAR_TRACES_SLUG), // reserved for the built-in guide (LRN-3)
  category: trilingual(60, true),
  title: trilingual(160, true),
  body: trilingual(12000, true),
  read_minutes: z.coerce.number().int().min(1).max(60),
  published: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(999),
});

export async function saveArticle(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = articleSchema.safeParse({
    id: formData.get("id") || undefined,
    slug: formData.get("slug"),
    category: pickTrilingual(formData, "category"),
    title: pickTrilingual(formData, "title"),
    body: pickTrilingual(formData, "body"),
    read_minutes: formData.get("read_minutes"),
    published: formData.get("published") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });
  if (!parsed.success) return fail("invalid");
  const { id, ...a } = parsed.data;
  const row = { ...a, category: compact(a.category), title: compact(a.title), body: compact(a.body) };

  const supabase = await createSupabaseServerClient();
  const { error } = id
    ? await supabase.from("articles").update(row).eq("id", id)
    : await supabase.from("articles").insert(row);
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff/learn");
  revalidatePath("/learn", "layout");
  redirect("/staff/learn");
}

export async function deleteContent(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = z
    .object({ table: z.enum(["organizations", "articles"]), id: z.uuid() })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const supabase = await createSupabaseServerClient();
  const { error, count } = await supabase.from(parsed.data.table).delete({ count: "exact" }).eq("id", parsed.data.id);
  if (error) return fail(staffErrorFor(error.code));
  if (!count) return fail("needs2fa");
  const back = parsed.data.table === "organizations" ? "/staff/hub" : "/staff/learn";
  revalidatePath(back);
  redirect(back);
}

// ─── Settings (admin) ───────────────────────────────────────────────────────

const settingsSchema = z.object({
  report_threshold: z.coerce.number().int().min(1).max(20),
  trust_threshold: z.coerce.number().int().min(1).max(50),
  posts_per_hour: z.coerce.number().int().min(1).max(100),
  replies_per_hour: z.coerce.number().int().min(1).max(500),
  reports_per_hour: z.coerce.number().int().min(1).max(500),
  signups_per_hour: z.coerce.number().int().min(1).max(5000),
});

export async function saveSettings(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const s = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("settings").upsert([
    { key: "report_threshold", value: s.report_threshold },
    { key: "trust_threshold", value: s.trust_threshold },
    {
      key: "rate_limits",
      value: {
        posts_per_hour: s.posts_per_hour,
        replies_per_hour: s.replies_per_hour,
        reports_per_hour: s.reports_per_hour,
        signups_per_hour: s.signups_per_hour,
      },
    },
  ]);
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff/settings");
  return { status: "ok" };
}

export async function addDangerPhrase(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = z
    .object({ lang: z.enum(["en", "vi", "my"]), phrase: z.string().trim().min(3).max(80) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("danger_phrases").insert(parsed.data);
  if (error) return fail(staffErrorFor(error.code));
  revalidatePath("/staff/settings");
  return { status: "ok" };
}

export async function removeDangerPhrase(_prev: StaffState, formData: FormData): Promise<StaffState> {
  const parsed = z.object({ id: z.coerce.number().int().positive() }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail("invalid");
  const supabase = await createSupabaseServerClient();
  const { error, count } = await supabase.from("danger_phrases").delete({ count: "exact" }).eq("id", parsed.data.id);
  if (error) return fail(staffErrorFor(error.code));
  if (!count) return fail("needs2fa");
  revalidatePath("/staff/settings");
  return { status: "ok" };
}
