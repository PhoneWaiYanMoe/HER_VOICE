import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { deleteContent, saveArticle } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { TrilingualField } from "@/components/staff/TrilingualField";
import { buttonStyles } from "@/components/ui";
import type { Trilingual } from "@/lib/content";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const input = "h-11 w-full rounded-btn border border-bd-strong bg-bg px-3";
const label = "text-[14px] font-semibold";

/** LRN-1: create or edit one Learn article, in all three languages. */
export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff({ admin: true });
  const { id } = await params;
  const isNew = id === "new";
  const supabase = await createSupabaseServerClient();
  const { data: article } = isNew
    ? { data: null }
    : await supabase.from("articles").select("*").eq("id", id).maybeSingle();
  if (!isNew && !article) notFound();

  const [t, tc] = await Promise.all([getTranslations("staff.learn"), getTranslations("staff.content")]);

  return (
    <>
      <PageIntro title={isNew ? t("new") : ((article!.title as Trilingual).en ?? "")} sub={tc("langHint")} />
      <StaffForm action={saveArticle} className="flex max-w-[760px] flex-col gap-4">
        {article && <input type="hidden" name="id" value={article.id} />}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="slug" className={label}>
              {t("slug")}
            </label>
            <input
              id="slug"
              name="slug"
              required
              pattern="[a-z0-9-]{2,80}"
              defaultValue={article?.slug ?? ""}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="read_minutes" className={label}>
              {t("readMinutes")}
            </label>
            <input
              id="read_minutes"
              name="read_minutes"
              type="number"
              min={1}
              max={60}
              required
              defaultValue={article?.read_minutes ?? 3}
              className={input}
            />
          </div>
        </div>
        <TrilingualField
          name="category"
          label={t("category")}
          value={(article?.category ?? {}) as Trilingual}
          max={60}
        />
        <TrilingualField name="title" label={t("titleField")} value={(article?.title ?? {}) as Trilingual} max={160} />
        <p className="text-[12px] text-mu">{t("bodyHint")}</p>
        <TrilingualField
          name="body"
          label={t("body")}
          value={(article?.body ?? {}) as Trilingual}
          multiline
          rows={10}
          max={12000}
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex min-h-11 items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={article?.published ?? false}
              className="size-5 accent-p"
            />
            {tc("published")}
          </label>
          <label htmlFor="sort_order" className="text-[14px]">
            {tc("sortOrder")}
          </label>
          <input
            id="sort_order"
            name="sort_order"
            type="number"
            min={0}
            max={999}
            defaultValue={article?.sort_order ?? 0}
            className="h-11 w-24 rounded-btn border border-bd-strong bg-bg px-3"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={`${buttonStyles.primary} h-11 text-[14px]`}>
            {tc("save")}
          </button>
          <Link href="/staff/learn" className={buttonStyles.outline}>
            {tc("cancel")}
          </Link>
        </div>
      </StaffForm>
      {article && (
        <StaffForm action={deleteContent} className="mt-6 border-t border-bd pt-4">
          <input type="hidden" name="table" value="articles" />
          <input type="hidden" name="id" value={article.id} />
          <button type="submit" className={buttonStyles.danger}>
            {tc("delete")}
          </button>
        </StaffForm>
      )}
    </>
  );
}
