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
    // Onboarding has no tab bar (2026-12-28 design).
    <div data-no-main-nav className="flex min-h-dvh flex-col">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col px-6 pt-3 pb-7">
        <StartFlow signedInAs={member?.alias ?? null} />
      </main>
    </div>
  );
}
