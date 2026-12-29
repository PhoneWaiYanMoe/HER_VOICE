import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon } from "@/components/Icon";
import { InfoFooter } from "@/components/InfoFooter";
import { TalkIllustration, WelcomeIllustration } from "@/components/Mascot";
import { buttonStyles, stagger } from "@/components/ui";
import { getMember } from "@/lib/session";

/** One sentence per line ("Speak. / Connect. / Be safe."), in any of the three languages. */
function sentences(text: string) {
  return text.split(/(?<=[.။])\s+/);
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [member, { deleted }] = await Promise.all([getMember(), searchParams]);
  return member ? <MemberHome alias={member.alias} /> : <Welcome deleted={deleted === "1"} />;
}

/** Screen 1 (Welcome): deep violet, the two friends, and a white sheet with the two ways in. */
async function Welcome({ deleted }: { deleted: boolean }) {
  const [t, tc] = await Promise.all([getTranslations("home"), getTranslations("common")]);
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  return (
    <div data-no-main-nav className="flex min-h-dvh flex-col bg-deep">
      <AppHeader deep showLanguage />
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
        <h1 className="px-6 pt-3 text-[52px] leading-[1.08] font-bold tracking-[-0.04em] text-on-deep [&:lang(my)]:text-[38px] [&:lang(my)]:leading-[1.5]">
          {sentences(t("title")).map((line, i) => (
            <span key={i} className="block animate-rise" style={stagger(i)}>
              {line}
            </span>
          ))}
        </h1>
        <WelcomeIllustration alt={t("mascotsAlt")} className="mt-auto max-h-[340px]" />
        <div className="relative -mt-8 flex animate-sheet flex-col rounded-t-[32px] bg-bg px-6 pt-6 pb-5 text-center min-[900px]:mb-8 min-[900px]:rounded-b-[32px]">
          {deleted && (
            <p role="status" className="mb-4 rounded-group bg-tint p-4 text-left text-[14px] text-tx-2">
              {t("deleted")}
            </p>
          )}
          <Link href="/start" className={buttonStyles.primary}>
            {t("continue")}
          </Link>
          <Link
            href="/restore"
            className="flex h-12 items-center justify-center text-[15px] font-semibold text-pd no-underline"
          >
            {t("haveRecovery")}
          </Link>
          <p className="mt-0.5 text-[12px] text-mu">
            {t("welcomeNote")}
            {demo && (
              <>
                <br />
                {tc("demoBanner")}
              </>
            )}
          </p>
          <div className="mt-2 flex justify-center">
            <InfoFooter />
          </div>
        </div>
      </main>
    </div>
  );
}

const tile =
  "group/tile animate-rise rounded-card no-underline transition-[translate,scale,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(33,26,43,.14)] active:scale-[.98]";

/** Screen 4 (Home, signed in): "What do you need?" with three big choices. */
async function MemberHome({ alias }: { alias: string }) {
  const t = await getTranslations("home");
  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex min-h-[calc(100dvh-72px-80px)] w-full max-w-[760px] flex-col px-5 pt-2 pb-4 min-[900px]:min-h-[min(calc(100dvh-72px),760px)]">
        <p className="mb-0.5 animate-rise text-[16px] text-mu">{t("greeting", { alias })}</p>
        <h1 className="mb-5 animate-rise text-[38px] leading-[1.08] font-bold tracking-[-0.04em]" style={stagger(1)}>
          {t("needTitle")}
        </h1>

        <Link
          href="/space"
          className={`${tile} relative block min-h-[270px] grow-[1.35] basis-0 overflow-hidden bg-p text-on-p`}
          style={stagger(2)}
        >
          <span className="absolute top-5 left-[22px] text-[34px] leading-[1.08] font-bold tracking-[-0.035em]">
            {t("toTalk")}
          </span>
          <span className="absolute top-[18px] right-[18px] grid size-12 place-items-center rounded-full bg-white text-[#5c3585] transition-transform group-hover/tile:scale-110">
            <Icon name="arrow" size={24} className="animate-nudge" />
          </span>
          <TalkIllustration className="absolute bottom-0 left-1/2 w-[350px] max-w-full -translate-x-1/2" />
        </Link>

        <div className="mt-3 flex min-h-[170px] grow basis-0 gap-3">
          <Link
            href="/hub"
            className={`${tile} flex flex-1 flex-col justify-between gap-3 bg-tint p-5 text-tx`}
            style={stagger(3)}
          >
            <span className="grid size-14 place-items-center rounded-full bg-bg text-pd transition-transform duration-300 group-hover/tile:scale-110 group-hover/tile:-rotate-6">
              <Icon name="hub" size={28} />
            </span>
            <span className="text-[24px] leading-[1.15] font-bold tracking-[-0.03em] [&:lang(my)]:text-[18px] [&:lang(my)]:leading-[1.6]">
              {t("toFindHelp")}
            </span>
          </Link>
          <Link
            href="/learn"
            className={`${tile} flex flex-1 flex-col justify-between gap-3 bg-tint p-5 text-tx`}
            style={stagger(4)}
          >
            <span className="grid size-14 place-items-center rounded-full bg-bg text-pd transition-transform duration-300 group-hover/tile:scale-110 group-hover/tile:rotate-6">
              <Icon name="learn" size={28} />
            </span>
            <span className="text-[24px] leading-[1.15] font-bold tracking-[-0.03em] [&:lang(my)]:text-[18px] [&:lang(my)]:leading-[1.6]">
              {t("toLearn")}
            </span>
          </Link>
        </div>
        <p className="mt-3.5 animate-rise text-center text-[12px] text-mu" style={stagger(5)}>
          {t("peersNote")}
        </p>
      </main>
    </>
  );
}
