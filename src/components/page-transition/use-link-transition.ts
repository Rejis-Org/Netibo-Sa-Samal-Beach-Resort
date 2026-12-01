"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { isLowEndDevice } from "./low-end-device";
import { playPaperFade } from "./paper-fade";
import { shouldIntercept } from "./should-intercept";
import { FAILSAFE_MS, MIN_COVER_MS } from "./timing";

type Options = {
  start: () => boolean;
  pageReady: () => void;
  reset: () => void;
};

/** Starts the cover on internal link clicks and reveals once the next page is on screen. */
export function useLinkTransition({ start, pageReady, reset }: Options) {
  const pathname = usePathname();
  const pending = useRef<{ from: string; startedAt: number } | null>(null);
  const lastPathname = useRef(pathname);
  const readyTimer = useRef<number | undefined>(undefined);
  const failsafeTimer = useRef<number | undefined>(undefined);

  const clearTimers = useCallback(() => {
    window.clearTimeout(readyTimer.current);
    window.clearTimeout(failsafeTimer.current);
  }, []);

  useEffect(() => {
    // Capture phase, so the cover starts together with the navigation that <Link> triggers afterwards.
    const onClick = (event: MouseEvent) => {
      // Reduced motion: no sweep at all, the page just swaps. Checked on every click so a changed setting applies at once.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Low-end device: skip the full sweep. The pathname effect below plays the light paper fade instead.
      if (isLowEndDevice()) return;
      if (!shouldIntercept(event) || !start()) return;

      // Latest click wins: earlier timers no longer apply.
      clearTimers();
      pending.current = { from: window.location.pathname, startedAt: performance.now() };
      failsafeTimer.current = window.setTimeout(() => {
        pending.current = null;
        pageReady();
      }, FAILSAFE_MS);
    };

    // A page restored from the back/forward cache must not come back covered.
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      clearTimers();
      pending.current = null;
      reset();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", onPageShow);
      clearTimers();
    };
  }, [start, pageReady, reset, clearTimers]);

  // The next page has rendered once the path differs from where the click happened.
  useEffect(() => {
    const previous = lastPathname.current;
    lastPathname.current = pathname;

    const current = pending.current;
    // Not started by a link click (back/forward, language switch, redirect): light paper fade only.
    if (!current) {
      if (previous !== pathname) playPaperFade();
      return;
    }
    if (window.location.pathname === current.from) return;

    pending.current = null;

    // The screen is still covered here: jump to the top and move focus to <main> so keyboard and screen reader users start at the new page.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.getElementById("main")?.focus({ preventScroll: true });
    clearTimers();
    const wait = Math.max(0, MIN_COVER_MS - (performance.now() - current.startedAt));
    readyTimer.current = window.setTimeout(pageReady, wait);
  }, [pathname, pageReady, clearTimers]);
}
