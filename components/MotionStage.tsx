"use client";

import { useEffect } from "react";

const isEntrance = (a: Animation): a is CSSAnimation =>
  a instanceof CSSAnimation && a.animationName.startsWith("hv-in-");

/** Where the element sits once it has arrived, ignoring its own entrance offset. */
function restingTop(el: Element): number {
  const { transform } = getComputedStyle(el);
  return el.getBoundingClientRect().top - (transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42);
}

/**
 * Plays entrances when they are seen. The design's timelines assume the whole
 * screen is visible; on a phone most of a page is below the fold, where an
 * entrance would finish before anyone scrolls to it. Those are held at their
 * first frame and played on scroll. Without JavaScript they simply run on load.
 */
export function MotionStage() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const held = new Map<Element, CSSAnimation[]>();
    let frame = 0;

    const isBelow = (el: Element) => restingTop(el) > window.innerHeight * 0.96;

    const hold = (a: Animation) => {
      const el = a.effect instanceof KeyframeEffect ? a.effect.target : null;
      if (!el || !isEntrance(a) || held.get(el)?.includes(a) || !isBelow(el)) return;
      a.pause();
      // Ready to start at once, except for a part that follows another (data-lag).
      const lag = el instanceof HTMLElement ? Number(el.dataset.lag ?? 0) * 1000 : 0;
      a.currentTime = Number(a.effect!.getTiming().delay ?? 0) - lag;
      held.set(el, [...(held.get(el) ?? []), a]);
    };

    const release = (all = false) => {
      frame = 0;
      for (const [el, animations] of held) {
        if (!all && el.isConnected && isBelow(el)) continue;
        held.delete(el);
        for (const a of animations) a.play();
      }
    };

    const onStart = (event: AnimationEvent) => {
      if (!event.animationName.startsWith("hv-in-") || !(event.target instanceof Element)) return;
      event.target.getAnimations().forEach(hold);
    };
    const onScroll = () => {
      if (held.size && !frame) frame = requestAnimationFrame(() => release());
    };
    const releaseAll = () => release(true);

    // Entrances that began before this script loaded.
    document.getAnimations().forEach(hold);
    document.addEventListener("animationstart", onStart);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("beforeprint", releaseAll);
    return () => {
      cancelAnimationFrame(frame);
      releaseAll();
      document.removeEventListener("animationstart", onStart);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("beforeprint", releaseAll);
    };
  }, []);

  return null;
}
