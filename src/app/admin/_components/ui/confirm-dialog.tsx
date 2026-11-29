"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  /** The explanation under the title. */
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  /** "danger" is for actions that cannot be undone (red button and icon). */
  tone?: "default" | "danger";
  onConfirm: () => void;
  /** Called for the cancel button, Esc and a click on the backdrop. */
  onCancel: () => void;
};

/**
 * A small confirmation dialog in the admin's own style, used instead of the browser's plain confirm() box.
 * Built on the native <dialog> element, so it sits above any other open dialog, traps focus and closes on Esc.
 * The first button (cancel) gets focus, so pressing Enter by accident never confirms.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  tone = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="admin-confirm"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onMouseDown={(event) => {
        pressedOnBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && pressedOnBackdrop.current) onCancel();
        pressedOnBackdrop.current = false;
      }}
    >
      {open && (
        <div className="admin-confirm-card">
          <span className={`admin-confirm-icon${tone === "danger" ? " admin-confirm-icon-danger" : ""}`} aria-hidden="true">
            !
          </span>
          <h2 id={titleId}>{title}</h2>
          <p>{children}</p>
          <div className="admin-confirm-actions">
            <button type="button" className="button button-small admin-modal-cancel" onClick={onCancel}>
              {cancelLabel}
            </button>
            <button
              type="button"
              className={`button button-small ${tone === "danger" ? "admin-confirm-danger" : "button-blue"}`}
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
