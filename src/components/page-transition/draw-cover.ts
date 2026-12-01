import type { PaperArt } from "./art-types";

/** How much of the cover timeline one leaf takes to arrive. */
const LEAF_SPAN = 0.42;

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/**
 * Draws one moment of the cover (0 = nothing, 1 = screen covered) using only transform and opacity.
 * Playing it backwards is the reveal.
 */
export function drawCover(root: HTMLElement, art: PaperArt, progress: number, now: number) {
  const width = root.clientWidth;
  const height = root.clientHeight;
  const [viewWidth, viewHeight] = art.viewBox;
  const wide = viewWidth > viewHeight;
  const scale = Math.max(width / viewWidth, height / viewHeight);
  const offsetX = (width - viewWidth * scale) / 2;
  const offsetY = (height - viewHeight * scale) / 2;

  const wash = root.querySelector<SVGElement>(".pt-wash");
  if (wash) wash.style.transform = `translateY(${-(1 - easeOut(clamp(progress / 0.34))) * 100}%)`;

  root.querySelectorAll<HTMLElement>(".pt-piece").forEach((element, index) => {
    const piece = art.pieces[index];
    if (!piece) return;
    const u = clamp((progress - piece.start) / LEAF_SPAN);
    const eased = easeOut(u);

    let rotation = (1 - easeBack(u)) * piece.lift;
    if (u > 0.9) rotation += Math.sign(piece.lift) * 1.1 * Math.sin((now / 1000) * 1.1 + index * 1.7) * clamp((u - 0.9) / 0.1);

    const dx = piece.mx * (1 - eased) * (wide ? 0.1 : 0.16) * width;
    const dy = piece.my * (1 - eased) * (wide ? 0.16 : 0.12) * height;
    const size = wide ? 0.88 + 0.12 * eased : 0.72 + 0.28 * eased;

    // Pivot on the leaf's base so it swings from the screen edge.
    element.style.transformOrigin = `${offsetX + piece.x * scale}px ${offsetY + piece.y * scale}px`;
    element.style.opacity = String(clamp(u / 0.35));
    element.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rotation.toFixed(2)}deg) scale(${size.toFixed(3)})`;
  });

  const card = root.querySelector<HTMLElement>(".pt-card");
  if (card) {
    const shown = clamp((progress - 0.8) / 0.2);
    card.style.opacity = String(shown);
    card.style.transform = `translate(-50%, -50%) scale(${0.6 + 0.4 * easeOut(shown)})`;
  }
}
