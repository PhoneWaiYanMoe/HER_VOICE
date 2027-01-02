import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { Headline } from "@/components/Headline";
import { RestoreForm } from "@/components/identity/RestoreForm";
import { Friends } from "@/components/Mascot";
import { Page } from "@/components/Page";
import { WaveBand, WaveLine } from "@/components/Wave";
import { display } from "@/components/ui";
import { getMember } from "@/lib/session";

/** Screen 4, Welcome back (Figma): the form, then Linh and Mya behind the waves at the bottom. */
export default async function RestorePage() {
  if (await getMember()) redirect("/");
  const t = await getTranslations("identity");
  return (
    <Page bg="lilac" foot="deep">
      <AppHeader />
      <DemoBanner />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[560px] px-6 pt-4 wide:grid wide:max-w-[1200px] wide:grid-cols-2 wide:gap-16 wide:px-10 wide:pt-10">
          <div>
            <h1
              className={`${display} max-w-[280px] text-[58px] wide:max-w-none wide:text-balance wide:text-[clamp(72px,6.6vw,96px)] [&:lang(my)]:text-[38px] wide:[&:lang(my)]:text-[clamp(34px,3.4vw,50px)]`}
            >
              <Headline blur={8}>{t("restoreTitle")}</Headline>
            </h1>
            <p className="mt-3 wide:max-w-[46ch] text-[16px] leading-[1.45] text-mu wide:mt-5 wide:text-[18px]">
              {t("restoreLead")}
            </p>
          </div>
          <RestoreForm />
        </div>

        <div className="mt-auto pt-6">
          <div className="mx-auto flex max-w-[560px] justify-end pr-[22px] wide:-mb-[38px] wide:max-w-[1200px] wide:justify-start wide:pl-10">
            <Friends
              size={162}
              rise={{ from: 150, linh: 0.8, mya: 1, move: 0.9 }}
              className="h-auto w-[241px] wide:w-[344px]"
            />
          </div>
          <WaveBand band="violet" className="-mt-[88px]">
            <div className="h-[86px]">
              <WaveLine
                amp={16}
                width={4}
                draw={{ delay: 0.8, duration: 0.9 }}
                className="absolute inset-x-0 top-[6px]"
              />
            </div>
          </WaveBand>
          <WaveBand band="deep" flow="right" className="-mt-12">
            <div className="h-[84px]" />
          </WaveBand>
        </div>
      </main>
    </Page>
  );
}
