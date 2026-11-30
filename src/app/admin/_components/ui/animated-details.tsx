"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";

type AnimatedDetailsProps = {
  /** Content of the clickable header row. */
  summary: ReactNode;
  children: ReactNode;
  /** Extra classes next to the shared admin-edit-card styling. */
  className?: string;
  /** Start expanded. Only used on the first render. */
  defaultOpen?: boolean;
};

const OPEN = { duration: 0.32, ease: [0.22, 1, 0.36, 1] } as const;
const CLOSE = { duration: 0.24, ease: [0.4, 0, 0.2, 1] } as const;

/**
 * A native <details> dropdown that slides and fades open and closed.
 * The content stays in the page while closed, so a half-filled form keeps what was typed.
 * People who prefer reduced motion get the browser's plain instant toggle.
 */
export function AnimatedDetails({ summary, children, className, defaultOpen }: AnimatedDetailsProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const playing = useRef<{ stop: () => void } | null>(null);
  const run = useRef(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => () => playing.current?.stop(), []);

  function handleClick(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return;
    event.preventDefault();
    const details = detailsRef.current;
    const body = bodyRef.current;
    if (!details || !body) return;

    // Read where an interrupted animation currently is, so a quick second click reverses smoothly.
    const wasOpen = details.open;
    const height = wasOpen ? body.getBoundingClientRect().height : 0;
    const opacity = wasOpen ? Number(getComputedStyle(body).opacity) : 0;
    const expanding = !wasOpen || details.hasAttribute("data-closing");
    playing.current?.stop();
    const id = ++run.current;

    const reset = () => {
      body.style.height = "";
      body.style.opacity = "";
      body.style.overflow = "";
    };

    body.style.overflow = "hidden";
    if (expanding) {
      details.removeAttribute("data-closing");
      details.open = true;
      const controls = animate(body, { height: [height, body.scrollHeight], opacity: [opacity, 1] }, OPEN);
      playing.current = controls;
      controls.then(() => {
        if (id === run.current) reset();
      }, () => undefined);
    } else {
      details.setAttribute("data-closing", "");
      const controls = animate(body, { height: [height, 0], opacity: [opacity, 0] }, CLOSE);
      playing.current = controls;
      controls.then(() => {
        if (id !== run.current) return;
        details.open = false;
        details.removeAttribute("data-closing");
        reset();
      }, () => undefined);
    }
  }

  return (
    <details ref={detailsRef} className={className ? `admin-edit-card ${className}` : "admin-edit-card"} open={defaultOpen || undefined}>
      <summary onClick={handleClick}>{summary}</summary>
      <div ref={bodyRef}>{children}</div>
    </details>
  );
}