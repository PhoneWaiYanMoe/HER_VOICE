import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { deleteContent, saveOrganization } from "@/app/actions/staff";
import { PageIntro } from "@/components/PageIntro";
import { StaffForm } from "@/components/staff/StaffForm";
import { TrilingualField } from "@/components/staff/TrilingualField";
import { buttonStyles } from "@/components/ui";
import { orgCategories, type Trilingual } from "@/lib/content";
import { requireStaff } from "@/lib/staff";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const input = "h-11 w-full rounded-btn border border-bd-strong bg-bg px-3";
const label = "text-[14px] font-semibold";

/** HUB-5: create or edit one Support Hub entry, in all three languages. */
export default async function EditOrgPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff({ admin: true });
  const { id } = await params;
  const isNew = id === "new";
  const supabase = await createSupabaseServerClient();

  const { data: org } = isNew
    ? { data: null }
    : await supabase.from("organizations").select("*").eq("id", id).maybeSingle();
  if (!isNew && !org) notFound();

  const [t, tc, tv, tcat] = await Promise.all([
    getTranslations("staff.hub"),
    getTranslations("staff.content"),
    getTranslations("verification"),
    getTranslations("categories"),
  ]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageIntro title={isNew ? t("new") : org!.name} sub={tc("langHint")} />
      <StaffForm action={saveOrganization} className="flex max-w-[720px] flex-col gap-4">
        {org && <input type="hidden" name="id" value={org.id} />}
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className={label}>
            {t("name")}
          </label>
          <input id="name" name="name" required maxLength={120} defaultValue={org?.name ?? ""} className={input} />
        </div>
        <TrilingualField
          name="description"
          label={t("description")}
          value={(org?.description ?? {}) as Trilingual}
          multiline
          max={600}
        />
        <fieldset className="flex flex-wrap gap-2">
          <legend className={`${label} mb-1`}>{t("categories")}</legend>
          {orgCategories.map((c) => (
            <label
              key={c}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-chip border border-bd px-3 text-[13px] has-checked:border-p has-checked:bg-tint has-checked:font-semibold"
            >
              <input
                type="checkbox"
                name="categories"
                value={c}
                defaultChecked={org?.categories.includes(c)}
                className="accent-p"
              />
              {tcat(c)}
            </label>
          ))}
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="city" className={label}>
              {t("city")}
            </label>
            <input id="city" name="city" maxLength={80} defaultValue={org?.city ?? ""} className={input} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="phone" className={label}>
              {t("phone")}
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              maxLength={30}
              defaultValue={org?.phone ?? ""}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor="website" className={label}>
              {t("website")}
            </label>
            <input
              id="website"
              name="website"
              type="url"
              pattern="https://.*"
              maxLength={300}
              defaultValue={org?.website ?? ""}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="verification" className={label}>
              {t("verification")}
            </label>
            <select
              id="verification"
              name="verification"
              defaultValue={org?.verification ?? "listed"}
              aria-describedby="verified-hint"
              className={input}
            >
              {(["listed", "contacted", "verified"] as const).map((v) => (
                <option key={v} value={v}>
                  {tv(v)}
                </option>
              ))}
            </select>
            <p id="verified-hint" className="text-[12px] text-mu">
              {t("verifiedHint")}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="last_checked" className={label}>
              {t("lastChecked")}
            </label>
            <input
              id="last_checked"
              name="last_checked"
              type="date"
              required
              defaultValue={org?.last_checked ?? today}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="sort_order" className={label}>
              {tc("sortOrder")}
            </label>
            <input
              id="sort_order"
              name="sort_order"
              type="number"
              min={0}
              max={999}
              defaultValue={org?.sort_order ?? 0}
              className={input}
            />
          </div>
          <label className="flex min-h-11 items-center gap-2 self-end text-[14px]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={org?.published ?? false}
              className="size-5 accent-p"
            />
            {tc("published")}
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={`${buttonStyles.primary} h-11 text-[14px]`}>
            {tc("save")}
          </button>
          <Link href="/staff/hub" className={buttonStyles.outline}>
            {tc("cancel")}
          </Link>
        </div>
      </StaffForm>
      {org && (
        <StaffForm action={deleteContent} className="mt-6 border-t border-bd pt-4">
          <input type="hidden" name="table" value="organizations" />
          <input type="hidden" name="id" value={org.id} />
          <button type="submit" className={buttonStyles.danger}>
            {tc("delete")}
          </button>
        </StaffForm>
      )}
    </>
  );
}
