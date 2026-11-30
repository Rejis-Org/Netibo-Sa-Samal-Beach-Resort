"use client";

import { useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

type DayState = "available" | "partial" | "exclusive" | "closed";
type Tone = DayState | "idle" | "control";

type Props = {
  children: ReactNode;
  labels: Record<DayState, string>;
};

const query = "(hover: hover) and (pointer: fine)";
const ringSize: Record<Tone, number> = { idle: 22, control: 40, available: 46, partial: 46, exclusive: 46, closed: 46 };
const spring = { stiffness: 620, damping: 40, mass: 0.4 };

function subscribe(notify: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const hasFinePointer = () => window.matchMedia(query).matches;
const serverSnapshot = () => false;

export function CalendarCursor({ children, labels }: Props) {
  const finePointer = useSyncExternalStore(subscribe, hasFinePointer, serverSnapshot);
  const reduceMotion = useReducedMotion();
  const enabled = finePointer && !reduceMotion;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const smoothX = useSpring(x, spring);
  const smoothY = useSpring(y, spring);
  const [inside, setInside] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [tone, setTone] = useState<Tone>("idle");
  const [label, setLabel] = useState("");

  function enter(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || event.pointerType !== "mouse") return;
    x.set(event.clientX);
    y.set(event.clientY);
    smoothX.jump(event.clientX);
    smoothY.jump(event.clientY);
    setInside(true);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || event.pointerType !== "mouse") return;
    x.set(event.clientX);
    y.set(event.clientY);
    const target = event.target as HTMLElement;
    const day = target.closest<HTMLElement>(".calendar-day:not(:disabled)");
    if (day) {
      const state = (day.dataset.state ?? "available") as DayState;
      setTone(state);
      setLabel(labels[state]);
      return;
    }
    setTone(target.closest(".calendar-month-button:not(:disabled)") ? "control" : "idle");
    setLabel("");
  }

  function leave() {
    setInside(false);
    setPressed(false);
  }

  return (
    <div
      className="calendar-cursor-zone"
      data-cursor={enabled ? "on" : "off"}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
    >
      {children}
      {enabled && (
        <motion.div className="calendar-cursor" data-tone={tone} aria-hidden="true" style={{ x: smoothX, y: smoothY }} animate={{ opacity: inside ? 1 : 0 }} transition={{ duration: 0.15 }}>
          <motion.span className="calendar-cursor-ring" animate={{ width: ringSize[tone], height: ringSize[tone], scale: pressed ? 0.86 : 1 }} transition={{ type: "spring", stiffness: 420, damping: 28 }} />
          <span className="calendar-cursor-dot" />
          {label && <motion.span key={label} className="calendar-cursor-label" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>{label}</motion.span>}
        </motion.div>
      )}
    </div>
  );
}
