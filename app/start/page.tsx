import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { StartFlow } from "@/components/identity/StartFlow";
import { getMember } from "@/lib/session";

/**
 * Members are not redirected away from here: creating the identity sets the
 * session cookie, which re-renders this page, and the phrase must stay on screen.
 */
export default async function StartPage() {
  const member = await getMember();
  return (
    <>
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-[560px] px-5 pt-5 pb-8">
        <StartFlow signedInAs={member?.alias ?? null} />
      </main>
    </>
  );
}
