"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { BananaPiece, PalmPiece, PaperArt } from "./art-types";
import { shared } from "./art-shared";
import { drawCover } from "./draw-cover";
import { COVER_MS, REVEAL_MS } from "./timing";
import type { TransitionPhase } from "./transition-machine";
import "./page-transition-overlay.css";

/** Phones and portrait tablets get their own leaf layout. */
const TALL_QUERY = "(max-aspect-ratio: 8/9)";

function Banana({ piece }: { piece: BananaPiece }) {
  return (
    <>
      <path d={piece.left + piece.right} fill={shared.shadow} fillOpacity={0.24} transform="translate(7 9)" />
      <path d={piece.left} fill={shared.bananaLeft} />
      <path d={piece.right} fill={shared.bananaRight} />
      <path d={piece.veins} fill={shared.shadow} fillOpacity={0.2} />
      <path d={piece.rib} fill={shared.shadow} fillOpacity={0.2} transform="translate(2 3)" />
      <path d={piece.rib} fill={shared.bananaRib} />
    </>
  );
}

function Palm({ piece }: { piece: PalmPiece }) {
  return (
    <>
      <path d={piece.leaves} fill={shared.shadow} fillOpacity={0.24} transform="translate(6 8)" />
      <path d={piece.leaves} fill={piece.fill} />
      <path d={piece.rib} fill={shared.shadow} fillOpacity={0.2} transform="translate(3 5)" />
      <path d={piece.rib} fill={piece.ribFill} />
    </>
  );
}

/** Loads only the art that matches the current screen shape, and swaps it on rotate/resize. */
function usePaperArt() {
  const [art, setArt] = useState<PaperArt | null>(null);

  useEffect(() => {
    const query = window.matchMedia(TALL_QUERY);
    let latest = 0;

    const load = () => {
      const request = ++latest;
      (query.matches ? import("./art-tall") : import("./art-wide"))
        .then((module) => {
          if (request === latest) setArt(module.art);
        })
        .catch(() => {
          // Offline or stale deploy: navigation keeps working without the art.
        });
    };

    load();
    query.addEventListener("change", load);
    return () => {
      latest += 1;
      query.removeEventListener("change", load);
    };
  }, []);

  return art;
}

export type OverlayProps = {
  phase: TransitionPhase;
  /** Called once the art is downloaded and a transition can start. */
  onAvailable: () => void;
  onCovered: () => void;
  onRevealed: () => void;
};

/** Plays the current phase. The progress survives phase changes, so an interrupted reveal covers again without a jump. */
function useCoverAnimation(art: PaperArt | null, { phase, onCovered, onRevealed }: OverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (phase === "idle") progressRef.current = 0;
    if (!root || !art || phase === "idle") return;

    let last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      // Capped so one slow frame during navigation does not make the leaves jump.
      const elapsed = Math.min(64, Math.max(0, now - last));
      last = now;
      if (phase === "covering") progressRef.current = Math.min(1, progressRef.current + elapsed / COVER_MS);
      if (phase === "revealing") progressRef.current = Math.max(0, progressRef.current - elapsed / REVEAL_MS);
      drawCover(root, art, progressRef.current, now);

      if (phase === "covering" && progressRef.current === 1) onCovered();
      else if (phase === "revealing" && progressRef.current === 0) onRevealed();
      else frame = requestAnimationFrame(tick);
    };

    // Position everything before the first paint to avoid a flash of the fully covered state.
    drawCover(root, art, progressRef.current, last);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [art, phase, onCovered, onRevealed]);

  return rootRef;
}

/** Paper-cut cover, driven by the transition state machine. */
export default function PageTransitionOverlay(props: OverlayProps) {
  const { phase, onAvailable } = props;
  const art = usePaperArt();
  const rootRef = useCoverAnimation(art, props);
  const available = art !== null;

  useEffect(() => {
    if (available) onAvailable();
  }, [available, onAvailable]);

  if (!art) return null;
  const viewBox = `0 0 ${art.viewBox[0]} ${art.viewBox[1]}`;

  return (
    <div ref={rootRef} className="pt-overlay" data-page-transition={phase} aria-hidden="true" hidden={phase === "idle"}>
      <svg className="pt-wash" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path d={shared.wash} fill={shared.shadow} fillOpacity={0.22} transform="translate(0 14)" />
        <path d={shared.wash} fill={shared.washFill} />
      </svg>
      {art.pieces.map((piece, index) => (
        <div key={index} className="pt-piece">
          <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice">
            {piece.kind === "banana" ? <Banana piece={piece} /> : <Palm piece={piece} />}
          </svg>
        </div>
      ))}
      <div className="pt-card">
        <Image src="/netibo-logo-v2.png" alt="" width={1458} height={427} sizes="370px" loading="eager" />
      </div>
    </div>
  );
}
