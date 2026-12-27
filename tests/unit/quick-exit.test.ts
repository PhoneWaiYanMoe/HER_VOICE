import { describe, expect, it, vi } from "vitest";
import { QUICK_EXIT_URL, createDoubleEscDetector, quickExit } from "@/lib/quick-exit";

describe("double-Escape detector (SAFE-1)", () => {
  it("does not trigger on a single press", () => {
    const onEscape = createDoubleEscDetector(700);
    expect(onEscape(1000)).toBe(false);
  });

  it("triggers on two presses within the window", () => {
    const onEscape = createDoubleEscDetector(700);
    onEscape(1000);
    expect(onEscape(1600)).toBe(true);
  });

  it("does not trigger when the presses are too far apart", () => {
    const onEscape = createDoubleEscDetector(700);
    onEscape(1000);
    expect(onEscape(1800)).toBe(false);
  });

  it("needs a fresh pair after triggering (a third press alone does nothing)", () => {
    const onEscape = createDoubleEscDetector(700);
    onEscape(1000);
    onEscape(1200);
    expect(onEscape(1300)).toBe(false);
  });
});

describe("quickExit", () => {
  it("replaces the history entry instead of pushing a new one", () => {
    const replace = vi.fn();
    quickExit({ location: { replace } as unknown as Location });
    expect(replace).toHaveBeenCalledWith(QUICK_EXIT_URL);
  });
});
