import { getFormatter, getTranslations } from "next-intl/server";
import { resolveAppeal } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { Badge, buttonStyles } from "@/components/ui";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** MOD-6: moderators can read appeals; only an admin with 2FA decides. */
export default async function AppealsPage() {
  const staff = await requireStaff();
  const canDecide = staff.role === "admin" && staff.aal === "aal2";
  const supabase = await createSupabaseServerClient();
  const [t, ts, format, { data: appeals }] = await Promise.all([
    getTranslations("staff.appeals"),
    getTranslations("space"),
    getFormatter(),
    supabase
      .from("appeals")
      .select("id, post_id, author_id, message, status, created_at, resolved_at, resolution_note")
      .order("created_at", { ascending: true })
      .limit(100),
  ]);

  const rows = appeals ?? [];
  const postIds = rows.map((a) => a.post_id);
  const authorIds = rows.map((a) => a.author_id);
  const [{ data: posts }, { data: authors }] = await Promise.all([
    postIds.length ? supabase.from("posts").select("id, body, lang, reject_reason").in("id", postIds) : { data: [] },
    authorIds.length ? supabase.from("profiles").select("id, alias").in("id", authorIds) : { data: [] },
  ]);
  const postMap = new Map((posts ?? []).map((p) => [p.id, p]));
  const aliasMap = new Map((authors ?? []).map((p) => [p.id, p.alias]));
  const open = rows.filter((a) => a.status === "open");
  const resolved = rows
    .filter((a) => a.status !== "open")
    .slice(-10)
    .reverse();

  return (
    <>
      <PageIntro title={t("title")} sub={t("lead")} />
      {!canDecide && <p className="rounded-btn bg-sf p-3 text-[14px] text-tx-2">{t("adminOnly")}</p>}
      {open.length === 0 && <p className="py-6 text-mu">{t("empty")}</p>}
      {open.map((appeal) => {
        const post = postMap.get(appeal.post_id);
        return (
          <article key={appeal.id} className="border-b border-bd px-6 pt-3 pb-7">
            <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
              <b className="text-[14px] font-semibold">{aliasMap.get(appeal.author_id)}</b>
              <span className="text-mu">
                {t("removedFor")} {post?.reject_reason ? ts(`rejectReasons.${post.reject_reason}`) : "—"}
              </span>
              <span className="ml-auto text-mu">{format.relativeTime(new Date(appeal.created_at), new Date())}</span>
            </div>
            {post && (
              <p lang={post.lang} className="mt-3 max-w-[68ch] text-[16px] break-words whitespace-pre-line">
                {post.body}
              </p>
            )}
            <div className="mt-3 rounded-btn bg-sf p-3 text-[14px]">
              <b className="block text-[12px] font-semibold text-mu">{t("message")}</b>
              <span className="whitespace-pre-line">{appeal.message}</span>
            </div>
            {canDecide && (
              <StaffForm action={resolveAppeal} className="mt-4 flex flex-col gap-2">
                <input type="hidden" name="appealId" value={appeal.id} />
                <label htmlFor={`note-${appeal.id}`} className="text-[13px] font-semibold">
                  {t("note")}
                </label>
                <input
                  id={`note-${appeal.id}`}
                  name="note"
                  maxLength={200}
                  className="h-11 rounded-btn border border-bd-strong bg-bg px-3"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    name="decision"
                    value="overturn"
                    className={`${buttonStyles.primary} h-11 text-[14px]`}
                  >
                    {t("overturn")}
                  </button>
                  <button type="submit" name="decision" value="uphold" className={buttonStyles.outline}>
                    {t("uphold")}
                  </button>
                </div>
              </StaffForm>
            )}
          </article>
        );
      })}
      {resolved.length > 0 && (
        <section aria-labelledby="resolved" className="mt-6">
          <h2 id="resolved" className="mb-2 text-[15px] font-semibold">
            {t("resolved")}
          </h2>
          <ul className="divide-y divide-bd text-[14px]">
            {resolved.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 py-3">
                <b className="font-semibold">{aliasMap.get(a.author_id)}</b>
                <Badge tone={a.status === "overturned" ? "chip" : "outline"}>
                  {a.status === "overturned" ? t("overturn") : t("uphold")}
                </Badge>
                {a.resolution_note && <span className="text-mu">{a.resolution_note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
