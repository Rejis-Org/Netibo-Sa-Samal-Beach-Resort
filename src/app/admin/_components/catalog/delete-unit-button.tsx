"use client";

import { useRef, useState } from "react";
import { deleteUnitAction } from "@/app/admin/_actions/catalog";
import { ConfirmDialog } from "@/app/admin/_components/ui/confirm-dialog";

export function DeleteUnitButton({ unitId, unitName }: { unitId: string; unitName: string }) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <>
      <form ref={formRef} action={deleteUnitAction}>
        <input type="hidden" name="id" value={unitId} />
      </form>
      <button type="button" className="admin-unit-delete" onClick={() => setOpen(true)}>
        Delete {unitName}
      </button>
      <ConfirmDialog
        open={open}
        title={`Delete ${unitName}?`}
        confirmLabel="Delete"
        cancelLabel="Keep it"
        tone="danger"
        onConfirm={() => {
          setOpen(false);
          formRef.current?.requestSubmit();
        }}
        onCancel={() => setOpen(false)}
      >
        This removes it from the site and deletes its uploaded photos. It cannot be undone.
      </ConfirmDialog>
    </>
  );
}
