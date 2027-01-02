import { ViewTransition } from "react";

const BG = {
  night: "bg-night",
  deep: "bg-deep",
  violet: "bg-violet",
  lilac: "bg-lilac",
  mist: "bg-mist",
  paper: "bg-paper",
} as const;

type Ground = keyof typeof BG;

/**
 * A member screen's background (Figma: each screen has one). On phones it
 * reaches under the tab bar, so the bar's rounded corners sit on the colour of
 * the last band (`foot`, the page colour by default). The header inside takes
 * the page colour too (bg-inherit).
 *
 * Moving between screens dissolves, or pushes in from the right for links with
 * transitionTypes={PUSH} (Figma prototype). Browsers without view transitions
 * just switch.
 */
export function Page({
  bg,
  foot = bg,
  children,
  className = "",
}: {
  bg: Ground;
  foot?: Ground;
  children: React.ReactNode;
  className?: string;
}) {
  const change = { push: "push", default: "dissolve" };
  return (
    <ViewTransition enter={change} exit={change} default="none">
      <div className={`flex min-h-dvh flex-col overflow-x-clip -mb-[84px] min-[900px]:mb-0 ${BG[bg]} ${className}`}>
        {children}
        <div aria-hidden="true" className={`h-[84px] shrink-0 min-[900px]:hidden ${BG[foot]}`} />
      </div>
    </ViewTransition>
  );
}
