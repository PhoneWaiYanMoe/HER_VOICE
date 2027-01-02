import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getMember, type Member } from "./session";
import { createSupabaseServerClient } from "./supabase/server";

export type Staff = Member & { role: "moderator" | "admin"; email: string; aal: "aal1" | "aal2" };

/** The signed-in staff account with its 2FA level, or null. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  const member = await getMember();
  if (!member || member.role === "member" || member.suspended) return null;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  return {
    ...member,
    role: member.role,
    email: typeof claims?.email === "string" ? claims.email : "",
    aal: claims?.aal === "aal2" ? "aal2" : "aal1",
  };
});

/**
 * Page guard for staff screens (ID-5). Admin screens also need the second
 * factor in this session. The database checks the same rules again (RLS and
 * the staff functions), so this is for a clear redirect, not for security.
 */
export async function requireStaff(options: { admin?: boolean } = {}): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/staff/login");
  if (options.admin) {
    if (staff.role !== "admin") redirect("/staff");
    if (staff.aal !== "aal2") redirect("/staff/verify");
  }
  return staff;
}

export type StaffCounts = {
  queue: number;
  urgent: number;
  pending: number;
  hidden: number;
  appeals: number;
  /** When the oldest item in the queue arrived, or null when it is empty. */
  oldest: string | null;
};

/** The queue page shows at most this many items (urgent first, then oldest). */
export const QUEUE_LIMIT = 100;

export async function getStaffCounts(): Promise<StaffCounts> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("staff_counts");
  const c = (data ?? {}) as Partial<StaffCounts>;
  return {
    queue: c.queue ?? 0,
    urgent: c.urgent ?? 0,
    pending: c.pending ?? 0,
    hidden: c.hidden ?? 0,
    appeals: c.appeals ?? 0,
    oldest: c.oldest ?? null,
  };
}

export const queueTabs = ["all", "urgent", "pending", "hidden"] as const;
export type QueueTab = (typeof queueTabs)[number];

export type QueueItem = {
  id: string;
  parent: { id: string; body: string } | null;
  body: string;
  lang: "en" | "vi" | "my";
  tag: string | null;
  status: "pending" | "hidden";
  urgent: boolean;
  escalated: boolean;
  reportCount: number;
  createdAt: string;
  author: {
    id: string;
    alias: string;
    avatar: "linh" | "mya";
    trust: "new" | "trusted";
    approvedCount: number;
    strikes: number;
    role: "member" | "moderator" | "admin";
  } | null;
  reportReasons: { reason: string; count: number }[];
};

/** MOD-3: urgent first, then oldest first. Staff read these rows through RLS (is_staff). */
export async function getQueue(tab: QueueTab): Promise<QueueItem[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("posts")
    .select("id, parent_id, body, lang, tag, status, urgent, escalated_at, report_count, created_at, author_id")
    .is("author_deleted_at", null)
    .order("urgent", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(QUEUE_LIMIT);
  query = tab === "pending" || tab === "hidden" ? query.eq("status", tab) : query.in("status", ["pending", "hidden"]);
  if (tab === "urgent") query = query.eq("urgent", true);

  const { data: rows } = await query;
  if (!rows?.length) return [];

  const authorIds = [...new Set(rows.map((r) => r.author_id).filter((x): x is string => !!x))];
  const parentIds = [...new Set(rows.map((r) => r.parent_id).filter((x): x is string => !!x))];
  const hiddenIds = rows.filter((r) => r.status === "hidden").map((r) => r.id);

  const [authors, parents, reports] = await Promise.all([
    authorIds.length
      ? supabase.from("profiles").select("id, alias, avatar, trust, approved_count, strikes, role").in("id", authorIds)
      : null,
    parentIds.length ? supabase.from("posts").select("id, body").in("id", parentIds) : null,
    hiddenIds.length ? supabase.from("reports").select("post_id, reason").in("post_id", hiddenIds) : null,
  ]);
  const authorMap = new Map((authors?.data ?? []).map((a) => [a.id, a]));
  const parentMap = new Map((parents?.data ?? []).map((p) => [p.id, p]));

  return rows.map((r) => {
    const a = r.author_id ? authorMap.get(r.author_id) : undefined;
    const reasons = new Map<string, number>();
    for (const rep of reports?.data ?? []) {
      if (rep.post_id === r.id) reasons.set(rep.reason, (reasons.get(rep.reason) ?? 0) + 1);
    }
    return {
      id: r.id,
      parent: r.parent_id ? (parentMap.get(r.parent_id) ?? null) : null,
      body: r.body,
      lang: r.lang,
      tag: r.tag,
      status: r.status as "pending" | "hidden",
      urgent: r.urgent,
      escalated: r.escalated_at !== null,
      reportCount: r.report_count,
      createdAt: r.created_at,
      author: a
        ? {
            id: a.id,
            alias: a.alias,
            avatar: a.avatar,
            trust: a.trust,
            approvedCount: a.approved_count,
            strikes: a.strikes,
            role: a.role,
          }
        : null,
      reportReasons: [...reasons].map(([reason, count]) => ({ reason, count })),
    };
  });
}
