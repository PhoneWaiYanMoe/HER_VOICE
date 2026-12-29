import { getFormatter, getTranslations } from "next-intl/server";
import { moderate } from "@/app/actions/staff";
import { MascotAvatar } from "@/components/Mascot";
import { Badge, buttonStyles } from "@/components/ui";
import type { QueueItem } from "@/lib/staff";
import { StaffForm } from "./StaffForm";

const rejectReasons = [
  "identifying_info",
  "hate_harassment",
  "explicit",
  "recruiting",
  "fake_advice",
  "spam",
  "off_topic",
] as const;

/** One item in the review queue (MOD-3, MOD-4, MOD-7). */
export async function QueueCard({ item, trustThreshold }: { item: QueueItem; trustThreshold: number }) {
  const [t, ts, format] = await Promise.all([getTranslations("staff.queue"), getTranslations("space"), getFormatter()]);
  const a = item.author;
  const isReported = item.status === "hidden";

  const authorMeta = !a
    ? null
    : a.role !== "member"
      ? t("staffAuthor")
      : [
          a.trust === "trusted" ? t("trusted") : t("newMember"),
          a.trust === "new" ? t("progress", { count: a.approvedCount, total: trustThreshold }) : null,
          t("strikes", { count: a.strikes }),
        ]
          .filter(Boolean)
          .join(" · ");
  const meta = [authorMeta, ts(`langs.${item.lang}`), item.tag ? ts(`tags.${item.tag}`) : t("newReply")]
    .filter(Boolean)
    .join(" · ");
  const strikeHint = a && a.role === "member" ? t(`strikeHint${Math.min(a.strikes + 1, 3)}` as "strikeHint1") : null;

  return (
    <article className={`rounded-group bg-sf p-6 ${item.urgent ? "shadow-[inset_0_0_0_2px_var(--al)]" : ""}`}>
      <div className="flex flex-wrap items-center gap-3 text-[13px]">
        <MascotAvatar who={a?.avatar ?? "linh"} size={44} />
        <div className="min-w-0 flex-1 leading-[1.35]">
          <b className="block text-[16px] font-semibold">{a?.alias ?? ts("formerMember")}</b>
          <span className="text-mu">{meta}</span>
        </div>
        <span className="text-mu">{format.relativeTime(new Date(item.createdAt), new Date())}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
        {item.urgent ? (
          <Badge tone="urgent">{t("urgentBadge")}</Badge>
        ) : isReported ? (
          <Badge>{t("reported", { count: item.reportCount })}</Badge>
        ) : (
          <Badge tone="chip">{item.parent ? t("newReply") : t("newPost")}</Badge>
        )}
        {item.escalated && <Badge>{t("escalated")}</Badge>}
      </div>

      {item.parent && (
        <p className="mt-3 line-clamp-2 border-l-2 border-bd-strong pl-3 text-[13px] text-mu">
          {t("replyTo")} {item.parent.body}
        </p>
      )}
      <p
        lang={item.lang}
        className="mt-3 max-w-[30em] text-[22px] leading-[1.38] font-semibold tracking-[-0.02em] break-words whitespace-pre-line [&:lang(my)]:text-[19px] [&:lang(my)]:leading-[1.8] [&:lang(my)]:tracking-normal"
      >
        {item.body}
      </p>
      {item.urgent && <p className="mt-1 text-[13px] text-mu">{t("matched")}</p>}
      {item.reportReasons.length > 0 && (
        <p className="mt-1 text-[13px] text-mu">
          {t("reportReasons")} {item.reportReasons.map((r) => `${ts(`reasons.${r.reason}`)} (${r.count})`).join(" · ")}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-start gap-2">
        {item.status === "pending" && (
          <StaffForm action={moderate}>
            <input type="hidden" name="op" value="approve" />
            <input type="hidden" name="postId" value={item.id} />
            <button type="submit" className={buttonStyles.decide}>
              {t("approve")}
            </button>
          </StaffForm>
        )}
        {isReported && (
          <StaffForm action={moderate}>
            <input type="hidden" name="op" value="restore" />
            <input type="hidden" name="postId" value={item.id} />
            <button type="submit" className={buttonStyles.outline}>
              {t("restore")}
            </button>
          </StaffForm>
        )}
        {item.urgent ? (
          <>
            <StaffForm action={moderate}>
              <input type="hidden" name="op" value="keep_private" />
              <input type="hidden" name="postId" value={item.id} />
              <button type="submit" className={buttonStyles.decideSoft}>
                {t("keepPrivate")}
              </button>
            </StaffForm>
            {!item.escalated && (
              <StaffForm action={moderate}>
                <input type="hidden" name="op" value="escalate" />
                <input type="hidden" name="postId" value={item.id} />
                <button type="submit" className={buttonStyles.decideText}>
                  {t("escalate")}
                </button>
              </StaffForm>
            )}
          </>
        ) : (
          <details className="group">
            <summary
              className={`${buttonStyles.outline} cursor-pointer list-none [&::-webkit-details-marker]:hidden ${
                isReported ? "border-al text-al" : ""
              }`}
            >
              {isReported ? t("remove") : t("reject")} ▾
            </summary>
            <StaffForm
              action={moderate}
              className="mt-2 flex w-[min(100%,360px)] flex-col gap-2 rounded-[20px] border border-bd bg-bg p-4"
            >
              <input type="hidden" name="op" value="reject" />
              <input type="hidden" name="postId" value={item.id} />
              <label htmlFor={`reason-${item.id}`} className="text-[13px] font-semibold">
                {t("reasonLabel")}
              </label>
              <select
                id={`reason-${item.id}`}
                name="reason"
                required
                className="h-11 rounded-btn border border-bd-strong bg-bg px-3 text-[14px]"
              >
                {rejectReasons.map((r) => (
                  <option key={r} value={r}>
                    {ts(`rejectReasons.${r}`)}
                  </option>
                ))}
              </select>
              {a?.role === "member" && (
                <label className="flex min-h-11 items-center gap-2 text-[14px]">
                  <input type="checkbox" name="strike" defaultChecked={isReported} className="size-5 accent-p" />
                  {t("strike")}
                </label>
              )}
              {strikeHint && <p className="text-[12px] text-mu">{strikeHint}</p>}
              <button type="submit" className={buttonStyles.danger}>
                {isReported ? t("remove") : t("reject")}
              </button>
            </StaffForm>
          </details>
        )}
      </div>
    </article>
  );
}
