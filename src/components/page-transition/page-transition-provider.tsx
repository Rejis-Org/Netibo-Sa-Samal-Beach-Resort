"use client";

import { type ComponentType, createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { OverlayProps } from "./page-transition-overlay";
import { initialState, type TransitionPhase, transitionReducer } from "./transition-machine";
import { useLinkTransition } from "./use-link-transition";

type PageTransition = {
  phase: TransitionPhase;
  /** Begins covering the screen. Returns false if the art is not downloaded yet, so navigate without animation. */
  start: () => boolean;
  /** Tells the cover that the next page is on screen. */
  pageReady: () => void;
};

const PageTransitionContext = createContext<PageTransition | null>(null);

export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) throw new Error("usePageTransition must be used inside PageTransitionProvider");
  return context;
}

/** Owns the transition state. The overlay code is fetched only after the browser is idle, so first paint is not affected. */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const [Overlay, setOverlay] = useState<ComponentType<OverlayProps> | null>(null);
  const [{ phase }, dispatch] = useReducer(transitionReducer, initialState);
  const availableRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      import("./page-transition-overlay")
        .then((module) => {
          if (!cancelled) setOverlay(() => module.default);
        })
        .catch(() => {
          // Without the overlay, pages simply change with no animation.
        });
    };

    // Safari has no requestIdleCallback.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const handle = hasIdle ? window.requestIdleCallback(load, { timeout: 3000 }) : window.setTimeout(load, 1500);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, []);

  const onAvailable = useCallback(() => {
    availableRef.current = true;
  }, []);
  const onCovered = useCallback(() => dispatch({ type: "covered" }), []);
  const onRevealed = useCallback(() => dispatch({ type: "revealed" }), []);

  const start = useCallback(() => {
    if (!availableRef.current) return false;
    dispatch({ type: "start" });
    return true;
  }, []);
  const pageReady = useCallback(() => dispatch({ type: "page-ready" }), []);

  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  useLinkTransition({ start, pageReady, reset });

  const value = useMemo(() => ({ phase, start, pageReady }), [phase, start, pageReady]);

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      {Overlay ? <Overlay phase={phase} onAvailable={onAvailable} onCovered={onCovered} onRevealed={onRevealed} /> : null}
    </PageTransitionContext.Provider>
  );
}
