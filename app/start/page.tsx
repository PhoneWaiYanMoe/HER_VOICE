import { AppHeader } from "@/components/AppHeader";
import { DemoBanner } from "@/components/DemoBanner";
import { StartFlow } from "@/components/identity/StartFlow";
import { Page } from "@/components/Page";
import { getMember } from "@/lib/session";

/**
 * Screens 2 and 3 (Figma): lilac while choosing, mist once the phrase shows.
 * Members are not redirected away from here: creating the identity sets the
 * session cookie, which re-renders this page, and the phrase must stay on screen.
 */
export default async function StartPage() {
  const member = await getMember();
  return (
    <Page bg="lilac" className="has-[[data-phrase-step]]:bg-mist">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col pb-8 wide:max-w-[1200px] wide:px-4">
        <StartFlow signedInAs={member?.alias ?? null} />
      </main>
    </Page>
  );
}
