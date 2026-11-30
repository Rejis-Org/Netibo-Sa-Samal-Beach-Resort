import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";

type Position = { x: number; y: number };
type Side = "left" | "right";
type Dock = { side: Side; ratio: number };
type DragState = { pointerId: number; startX: number; startY: number; offsetX: number; offsetY: number; moved: boolean };

const storageKey = "netibo-chat-position";
const dockStorageKey = "netibo-chat-dock";
const dockQuery = "(max-width: 740px)";
const defaultDock: Dock = { side: "right", ratio: 0.5 };
const dockSize = { width: 50, height: 58 };
const dockTopLimit = 80;
const dockBottomLimit = 16;

function subscribeDock(onChange: () => void) {
  const query = window.matchMedia(dockQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function clampPosition(position: Position): Position {
  const margin = 12;
  const buttonSize = 62;
  return {
    x: Math.max(margin, Math.min(position.x, window.innerWidth - buttonSize - margin)),
    y: Math.max(margin, Math.min(position.y, window.innerHeight - buttonSize - margin)),
  };
}

function clampDragPosition(position: Position): Position {
  return {
    x: Math.max(0, Math.min(position.x, document.documentElement.clientWidth - dockSize.width)),
    y: Math.max(dockTopLimit, Math.min(position.y, window.innerHeight - dockSize.height - dockBottomLimit)),
  };
}

function clampRatio(ratio: number) {
  return Math.max(0.15, Math.min(ratio, 0.88));
}

export function useDraggable() {
  const [position, setPosition] = useState<Position | null>(null);
  const [dock, setDock] = useState<Dock>(defaultDock);
  const [dragPosition, setDragPosition] = useState<Position | null>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const docked = useSyncExternalStore(subscribeDock, () => window.matchMedia(dockQuery).matches, () => false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as Position;
          if (Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) setPosition(clampPosition(parsed));
        }
        const savedDock = window.localStorage.getItem(dockStorageKey);
        if (savedDock) {
          const parsed = JSON.parse(savedDock) as Dock;
          if ((parsed.side === "left" || parsed.side === "right") && Number.isFinite(parsed.ratio)) {
            setDock({ side: parsed.side, ratio: clampRatio(parsed.ratio) });
          }
        }
      } catch {
        setPosition(null);
      }
    });
    const handleResize = () => setPosition((current) => current ? clampPosition(current) : current);
    window.addEventListener("resize", handleResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const savePosition = useCallback((next: Position) => {
    const bounded = clampPosition(next);
    setPosition(bounded);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(bounded));
    } catch {
      return;
    }
  }, []);

  // On phones the launcher snaps to the left or right screen edge when it is released.
  const saveDock = useCallback((next: Position) => {
    const bounded = clampDragPosition(next);
    const side: Side = bounded.x + dockSize.width / 2 < document.documentElement.clientWidth / 2 ? "left" : "right";
    const nextDock: Dock = { side, ratio: clampRatio((bounded.y + dockSize.height / 2) / window.innerHeight) };
    setDock(nextDock);
    setDragPosition(null);
    try {
      window.localStorage.setItem(dockStorageKey, JSON.stringify(nextDock));
    } catch {
      return;
    }
  }, []);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const current = docked ? { x: rect.left, y: rect.top } : position ?? { x: rect.left, y: rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - current.x,
      offsetY: event.clientY - current.y,
      moved: false,
    };
    suppressClick.current = false;
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    const next = { x: event.clientX - activeDrag.offsetX, y: event.clientY - activeDrag.offsetY };
    if (Math.abs(event.clientX - activeDrag.startX) > 4 || Math.abs(event.clientY - activeDrag.startY) > 4) activeDrag.moved = true;
    if (!activeDrag.moved) return;
    if (docked) setDragPosition(clampDragPosition(next));
    else setPosition(clampPosition(next));
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    if (activeDrag.moved) {
      suppressClick.current = true;
      const next = { x: event.clientX - activeDrag.offsetX, y: event.clientY - activeDrag.offsetY };
      if (docked) saveDock(next);
      else savePosition(next);
    }
    drag.current = null;
  }

  function onPointerCancel(event: PointerEvent<HTMLButtonElement>) {
    if (!docked) return onPointerUp(event);
    const activeDrag = drag.current;
    if (!activeDrag || activeDrag.pointerId !== event.pointerId) return;
    if (activeDrag.moved) suppressClick.current = true;
    setDragPosition(null);
    drag.current = null;
  }

  function consumeSuppressedClick() {
    if (!suppressClick.current) return false;
    suppressClick.current = false;
    return true;
  }

  const panelStyle = position && !docked ? (() => {
    const panelWidth = Math.min(390, window.innerWidth - 24);
    const panelHeight = Math.min(610, window.innerHeight - 24);
    const left = Math.max(12, Math.min(position.x + 31 - panelWidth / 2, window.innerWidth - panelWidth - 12));
    const aboveTop = position.y - panelHeight - 12;
    const top = aboveTop >= 12 ? aboveTop : position.y + 74;
    const boundedTop = Math.max(12, Math.min(top, window.innerHeight - panelHeight - 12));
    return { left, top: boundedTop, right: "auto", bottom: "auto" };
  })() : undefined;

  const dockStyle: CSSProperties | undefined = docked
    ? dragPosition
      ? { left: dragPosition.x, top: dragPosition.y }
      : ({ "--dock-ratio": dock.ratio } as CSSProperties)
    : undefined;

  return {
    position: docked ? null : position,
    panelStyle,
    docked,
    dockSide: dock.side,
    dockStyle,
    dragging: dragPosition !== null,
    consumeSuppressedClick,
    pointerHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  };
}
