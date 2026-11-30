"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { CircleCheck, CircleExclamationPoint, TriangleExclamationPoint, X } from "lucide-react";

export type ToastTone = "success" | "warning" | "error";

export type ToastItem = {
  id: string;
  tone: ToastTone;
  message: string;
  link?: { href: string; label: string };
  /** URL parameters that put this toast on the page. They are removed from the address when it is closed. */
  clear?: string[];
};

const icons = {
  success: CircleCheck,
  warning: TriangleExclamationPoint,
  error: CircleExclamationPoint,
} as const;

const subscribe = () => () => {};

type ToastStackProps = {
  items: ToastItem[];
  onDismiss: (id: string) => void;
  closeLabel?: string;
};

/** Floating messages that sit on top of the page, so they never push the layout down. They stay until closed. */
export function ToastStack({ items, onDismiss, closeLabel = "Close message" }: ToastStackProps) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted || items.length === 0) return null;
  return createPortal(
    <div className="toast-stack">
      {items.map((item) => {
        const Icon = icons[item.tone];
        return (
          <div key={item.id} className={`toast toast-${item.tone}`} role={item.tone === "success" ? "status" : "alert"}>
            <Icon className="toast-icon" size={24} aria-hidden="true" />
            <p className="toast-body">
              {item.message}
              {item.link && (
                <>
                  {" "}
                  <a className="toast-link" href={item.link.href} target="_blank" rel="noopener noreferrer">
                    {item.link.label}
                  </a>
                </>
              )}
            </p>
            <button type="button" className="toast-close" onClick={() => onDismiss(item.id)} aria-label={closeLabel}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

type FlashToastsProps = { items: ToastItem[]; closeLabel?: string };

/** Toasts decided by the server page (after a save, a failed load, a bad sign-in). */
export function FlashToasts({ items, closeLabel }: FlashToastsProps) {
  const router = useRouter();
  const signature = items.map((item) => item.id).join("|");
  const [state, setState] = useState({ signature, closed: [] as string[] });
  // A new set of messages from the server starts fresh, so the same message can show again later.
  if (state.signature !== signature) setState({ signature, closed: [] });
  const closed = state.signature === signature ? state.closed : [];

  function dismiss(id: string) {
    const item = items.find((entry) => entry.id === id);
    setState({ signature, closed: [...closed, id] });
    if (item?.clear?.length) {
      // Drop the flash from the address so a refresh does not bring the message back.
      const url = new URL(window.location.href);
      for (const key of item.clear) url.searchParams.delete(key);
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }
  }

  return (
    <ToastStack
      items={items.filter((item) => !closed.includes(item.id))}
      onDismiss={dismiss}
      closeLabel={closeLabel}
    />
  );
}
