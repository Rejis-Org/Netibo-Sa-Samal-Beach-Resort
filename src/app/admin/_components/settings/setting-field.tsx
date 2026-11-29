"use client";

import { useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { saveSettingAction } from "@/app/admin/_actions/settings";

type SettingFieldProps = {
  settingKey: string;
  label: string;
  type: "tel" | "text" | "number" | "time";
  /** Long text (policies, directions) gets a taller box instead of a one-line input. */
  multiline?: boolean;
  /** The value that is saved right now. Save stays disabled until the box differs from it. */
  initial: string;
  owner: boolean;
};

function SaveButton({ changed }: { changed: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="admin-setting-save" disabled={!changed || pending}>
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

export function SettingField({ settingKey, label, type, multiline = false, initial, owner }: SettingFieldProps) {
  const [value, setValue] = useState(initial);
  const inputId = useId();
  const changed = value !== initial;

  return (
    <form
      action={saveSettingAction}
      className={`admin-setting-row${multiline ? " admin-setting-row-multiline" : ""}`}
      data-changed={changed}
    >
      <input type="hidden" name="key" value={settingKey} />
      <label htmlFor={inputId}>{label}</label>
      {multiline ? (
        <textarea
          id={inputId}
          name="value"
          rows={3}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          disabled={!owner}
        />
      ) : (
        <input
          id={inputId}
          name="value"
          type={type}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          disabled={!owner}
        />
      )}
      {owner && <SaveButton changed={changed} />}
    </form>
  );
}
