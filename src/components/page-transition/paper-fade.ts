const FADE_MS = 350;

/**
 * Short paper-colored fade for navigations that did not start from a link click
 * (back/forward, language switch, redirects). It never blocks: no pointer events, removed when done.
 */
export function playPaperFade() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // A full cover is already playing, so it handles the reveal itself.
  if (document.querySelector(".pt-overlay:not([hidden])")) return;

  const veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  Object.assign(veil.style, {
    position: "fixed",
    inset: "0",
    zIndex: "1099",
    background: "var(--paper, #fffdf7)",
    pointerEvents: "none",
  });

  if (typeof veil.animate !== "function") return;
  document.body.appendChild(veil);

  const remove = () => veil.remove();
  veil.animate([{ opacity: 0.92 }, { opacity: 0 }], { duration: FADE_MS, easing: "ease-out" }).finished.then(remove, remove);
}
