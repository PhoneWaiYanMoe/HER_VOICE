import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Icon, type IconName } from "@/components/Icon";
import { HomeIllustration } from "@/components/Mascot";

export default async function HomePage() {
  const t = await getTranslations("home");
  const pillars: { href: string; icon: IconName; title: string; desc: string }[] = [
    { href: "/space", icon: "space", title: t("spaceTitle"), desc: t("spaceDesc") },
    { href: "/hub", icon: "hub", title: t("hubTitle"), desc: t("hubDesc") },
    { href: "/learn", icon: "learn", title: t("learnTitle"), desc: t("learnDesc") },
  ];

  return (
    <>
      <AppHeader showLanguage />
      <DemoBanner />
      <div className="mx-auto max-w-[760px]">
        <HomeIllustration alt={t("mascotsAlt")} />
        <main className="px-5 pt-7 pb-6">
          <h1 className="mb-3 text-[38px] font-semibold leading-[1.12] tracking-[-0.035em]">{t("title")}</h1>
          <p className="mb-6 text-base text-mu">{t("lead")}</p>

          <div className="flex flex-col gap-2">
            <Link
              href="/start"
              className="flex h-[50px] items-center justify-center rounded-btn bg-p px-3.5 text-[15px] font-semibold text-on-p no-underline"
            >
              {t("continue")}
            </Link>
            <Link
              href="/restore"
              className="flex h-[50px] items-center justify-center rounded-btn border border-bd-strong bg-bg px-3.5 text-[15px] font-semibold text-tx no-underline"
            >
              {t("haveRecovery")}
            </Link>
          </div>
          <p className="mt-3.5 mb-9 text-[13px] text-mu">{t("alias")}</p>

          <ul className="mb-6 rounded-panel bg-sf">
            {pillars.map((pillar, index) => (
              <li key={pillar.href} className={index < pillars.length - 1 ? "border-b border-bd" : undefined}>
                <Link href={pillar.href} className="flex items-center gap-3.5 p-[18px] text-tx no-underline">
                  <span className="text-pd">
                    <Icon name={pillar.icon} size={24} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">{pillar.title}</span>
                    <span className="block text-[13px] text-mu">{pillar.desc}</span>
                  </span>
                  <span className="text-mu">
                    <Icon name="chevron" size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mb-4 text-[13px] text-tx-2">{t("disclaimer")}</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
            <Link href="/about" className="text-pd">
              {t("about")}
            </Link>
            <Link href="/privacy" className="text-pd">
              {t("privacy")}
            </Link>
            <Link href="/guidelines" className="text-pd">
              {t("guidelines")}
            </Link>
          </nav>
        </main>
      </div>
    </>
  );
}
