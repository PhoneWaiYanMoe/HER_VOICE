import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { Icon, type IconName } from "@/components/Icon";
import { Headline } from "@/components/Headline";
import { InfoFooter } from "@/components/InfoFooter";
import { Friends } from "@/components/Mascot";
import { Page } from "@/components/Page";
import { WaveBand, WaveLine, type Band } from "@/components/Wave";
import { buttonStyles, display } from "@/components/ui";
import { enter, PUSH } from "@/lib/motion";
import { getMember } from "@/lib/session";

/** One sentence per line ("Speak. / Connect. / Be safe."), in any of the three languages. */
function sentences(text: string) {
  return text.split(/(?<=[.။])\s+/);
}

const DOORS: {
  href: string;
  band: Band;
  icon: IconName;
  title: "spaceTitle" | "hubTitle" | "learnTitle";
  desc: "spaceDesc" | "hubDesc" | "learnDesc";
}[] = [
  { href: "/space", band: "deep", icon: "space", title: "spaceTitle", desc: "spaceDesc" },
  { href: "/hub", band: "night", icon: "hub", title: "hubTitle", desc: "hubDesc" },
  { href: "/learn", band: "lilac", icon: "learn", title: "learnTitle", desc: "learnDesc" },
];

/**
 * Screen 1, Home ("Voices as light", Figma 2026-12-29). Night sky, Linh and
 * Mya under a violet sun, waves of light with the gold thread, then three
 * wave "doors" into SafeSpace, the Support Hub and Learn. Visitors get the
 * two ways in; members get a way straight into SafeSpace.
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [member, { deleted }, t, tc, ti] = await Promise.all([
    getMember(),
    searchParams,
    getTranslations("home"),
    getTranslations("common"),
    getTranslations("identity"),
  ]);
  // The two ways in (or, for members, straight to SafeSpace). On phones they
  // sit on the violet wave; on wide screens beside the friends, under the lead.
  const waysIn = (
    <>
      {deleted === "1" && !member && (
        <p role="status" className="mb-4 rounded-[22px] bg-white/15 p-4 text-left text-[14px] text-white">
          {t("deleted")}
        </p>
      )}
      {member ? (
        <>
          <p className="mb-3 text-[15px] text-white">{t("greeting", { alias: member.alias })}</p>
          <div {...enter({ delay: 1.4, y: 50 }, "flex flex-col")}>
            <Link href="/space" className={buttonStyles.white}>
              {ti("goToSpace")}
            </Link>
          </div>
        </>
      ) : (
        <>
          <div {...enter({ delay: 1.4, y: 50 }, "flex flex-col")}>
            <Link href="/start" transitionTypes={PUSH} className={buttonStyles.white}>
              {t("continue")}
            </Link>
          </div>
          <div {...enter({ delay: 1.55, y: 50 }, "mt-1 flex flex-col")}>
            <Link href="/restore" transitionTypes={PUSH} className={buttonStyles.quiet}>
              {t("haveRecovery")}
            </Link>
          </div>
          <p className="mt-1 text-center text-[13px] text-white">{t("alias")}</p>
        </>
      )}
    </>
  );
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  return (
    <Page bg="night" foot="paper">
      <AppHeader dark showLanguage />
      <main className="flex flex-1 flex-col">
        <div className="wide:mx-auto wide:grid wide:w-full wide:max-w-[1200px] wide:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] wide:items-end wide:px-10">
          <section className="mx-auto w-full max-w-[760px] px-6 pt-1 text-white wide:self-center wide:px-0 wide:pt-4 wide:pb-[120px]">
            {demo && <p className="mb-3 text-[12px] text-on-deep-mu">{tc("demoBanner")}</p>}
            <h1
              className={`${display} text-[64px] wide:text-[clamp(84px,7.4vw,116px)] [&:lang(my)]:text-[42px] wide:[&:lang(my)]:text-[60px]`}
            >
              <Headline total={1.3} blur={10}>
                {sentences(t("title"))}
              </Headline>
            </h1>
            <p
              {...enter(
                { delay: 0.9, y: 24 },
                "mt-4 max-w-[42ch] text-[17px] leading-[1.45] text-on-deep-mu wide:mt-6 wide:text-[19px]",
              )}
            >
              {t("lead")}
            </p>
            <div className="mt-8 hidden max-w-[420px] flex-col wide:flex">{waysIn}</div>
          </section>

          {/* The friends stand behind the waves, which cover their lower half. */}
          <div className="mt-12 flex justify-center wide:mt-10 wide:-mb-[46px]">
            <Friends
              size={240}
              sun
              rise={{ from: 220, linh: 0.45, mya: 0.65, move: 1 }}
              alt={t("mascotsAlt")}
              className="h-auto w-[358px] wide:w-[min(600px,100%)]"
            />
          </div>
        </div>
        {/* Offsets are the Figma frames': each band runs on under the next one. */}
        <WaveBand band="soft" seconds={6} className="-mt-[78px]">
          <div className="h-[324px]">
            <WaveLine seconds={6} draw={{ delay: 0.8, duration: 1.2 }} className="absolute inset-x-0 top-[22px]" />
          </div>
        </WaveBand>
        <WaveBand band="deep" flow="right" seconds={6} className="-mt-[274px]">
          <div className="h-[284px]" />
        </WaveBand>
        <WaveBand band="violet" seconds={6} className="-mt-[230px]">
          <div className="mx-auto flex max-w-[480px] flex-col px-6 pt-20 pb-[136px] text-center wide:hidden">
            {waysIn}
          </div>
          <div className="hidden h-[150px] wide:block" />
        </WaveBand>

        {/* Three doors. Each band overlaps the one before it. */}
        {DOORS.map((door, i) => {
          const light = door.band === "lilac";
          return (
            <WaveBand
              key={door.href}
              band={door.band}
              flow={i % 2 ? "left" : "right"}
              seconds={6}
              className={i === 0 ? "-mt-[100px]" : "-mt-[58px]"}
            >
              <Link
                href={door.href}
                className={`group mx-auto flex min-h-[240px] max-w-[760px] items-start gap-4 px-6 pt-[78px] pb-[70px] no-underline wide:min-h-0 wide:max-w-[1200px] wide:items-center wide:px-10 wide:pt-[84px] wide:pb-[92px] ${
                  light ? "text-tx" : "text-white"
                }`}
              >
                <span
                  {...enter(
                    { delay: 1.5 + i * 0.15, x: -60, move: 0.8 },
                    "min-w-0 flex-1 wide:grid wide:grid-cols-2 wide:items-center wide:gap-12",
                  )}
                >
                  <span
                    className={`${display} block text-[42px] wide:text-[64px] [&:lang(my)]:text-[30px] wide:[&:lang(my)]:text-[42px]`}
                  >
                    {t(door.title)}
                  </span>
                  <span
                    className={`mt-2 block max-w-[250px] text-[14px] leading-[1.45] wide:mt-0 wide:max-w-[36ch] wide:text-[18px] ${light ? "text-mu" : "text-on-deep-mu"}`}
                  >
                    {t(door.desc)}
                  </span>
                </span>
                <span className="mt-2.5 grid size-[46px] shrink-0 place-items-center wide:mt-0 wide:size-16 wide:[&_svg]:size-12 transition-transform duration-300 group-hover:translate-x-1 group-active:scale-90">
                  <span {...enter({ delay: 1.7 + i * 0.15, lag: 0.2, scale: 0.2, fade: false, spring: true }, "grid")}>
                    <Icon name={door.icon} size={36} strokeWidth={2.2} />
                  </span>
                </span>
              </Link>
            </WaveBand>
          );
        })}

        <WaveBand band="paper" amp={16} seconds={6} className="-mt-[42px] flex-1">
          <div className="mx-auto max-w-[760px] px-6 pt-[68px] pb-6 wide:flex wide:max-w-[1200px] wide:items-center wide:justify-between wide:gap-10 wide:px-10">
            <p className="max-w-[46ch] text-[13px] leading-[1.45] text-tx">{t("disclaimer")}</p>
            <div className="mt-3 wide:mt-0 wide:shrink-0">
              <InfoFooter />
            </div>
          </div>
        </WaveBand>
      </main>
    </Page>
  );
}
