"use client";

import { MAX_CORKAGE_ROWS, type CorkageItem } from "@/lib/pricing";
import { peso } from "@/app/admin/_lib/format";
import type { CorkageRowValue } from "./corkage-rows-data";

type Choice = { label: string; amount: number; saved: boolean };

type CorkagePickerProps = {
  /** The corkage list from the Corkage page. */
  presets: CorkageItem[];
  rows: CorkageRowValue[];
  onChange: (rows: CorkageRowValue[]) => void;
};

const sameItem = (choice: { label: string; amount: number }, row: CorkageRowValue) =>
  choice.label === row.label && choice.amount === Number(row.amount);

/**
 * Corkage is chosen from the saved list instead of typed. Each pick fills in the item name and its fee, and the form
 * still submits the same `corkage_label` / `corkage_amount` fields as before, so saving and pricing are unchanged.
 * An item already on a booking that is no longer in the list stays selectable so its fee is not lost.
 */
export function CorkagePicker({ presets, rows, onChange }: CorkagePickerProps) {
  const choices: Choice[] = presets.map((item) => ({ ...item, saved: false }));
  for (const row of rows) {
    if (row.label && !choices.some((choice) => sameItem(choice, row))) {
      choices.push({ label: row.label, amount: Number(row.amount) || 0, saved: true });
    }
  }

  function pick(key: number, value: string) {
    const choice = value === "" ? null : choices[Number(value)];
    onChange(
      rows.map((row) =>
        row.key === key ? { key, label: choice?.label ?? "", amount: choice ? String(choice.amount) : "" } : row,
      ),
    );
  }

  const nextKey = () => rows.reduce((max, row) => Math.max(max, row.key), 0) + 1;

  function remove(key: number) {
    const left = rows.filter((row) => row.key !== key);
    onChange(left.length > 0 ? left : [{ key: nextKey(), label: "", amount: "" }]);
  }

  function add() {
    if (rows.length >= MAX_CORKAGE_ROWS) return;
    onChange([...rows, { key: nextKey(), label: "", amount: "" }]);
  }

  const noList = presets.length === 0;

  return (
    <fieldset className="admin-field-wide admin-corkage-pick">
      <legend>Corkage</legend>
      {noList ? (
        <p className="admin-help">
          The corkage list is empty. Add items and fees in{" "}
          <a href="/admin/corkage" target="_blank" rel="noreferrer">
            Corkage list
          </a>{" "}
          first, then open this form again.
        </p>
      ) : (
        <p className="admin-help">
          Choose what the guest brought. The fee is added to the total for you. Need another item?{" "}
          <a href="/admin/corkage" target="_blank" rel="noreferrer">
            Add it in Corkage list
          </a>
          .
        </p>
      )}
      {rows.map((row, index) => {
        const selected = choices.findIndex((choice) => row.label !== "" && sameItem(choice, row));
        return (
          <div className="admin-corkage-pick-row" key={row.key}>
            <select
              aria-label={`Corkage item ${index + 1}`}
              value={selected === -1 ? "" : String(selected)}
              onChange={(event) => pick(row.key, event.target.value)}
              disabled={noList && selected === -1}
            >
              <option value="">Choose an item…</option>
              {choices.map((choice, position) => (
                <option key={`${choice.label}-${choice.amount}-${position}`} value={position}>
                  {choice.label} — {peso.format(choice.amount)}
                  {choice.saved ? " (already on this booking)" : ""}
                </option>
              ))}
            </select>
            <output className="admin-corkage-fee" aria-label="Corkage fee">
              {row.amount === "" ? "—" : peso.format(Number(row.amount))}
            </output>
            <button
              type="button"
              className="admin-corkage-remove"
              aria-label={`Remove corkage item ${index + 1}`}
              onClick={() => remove(row.key)}
            >
              ×
            </button>
            <input type="hidden" name="corkage_label" value={row.label} />
            <input type="hidden" name="corkage_amount" value={row.amount} />
          </div>
        );
      })}
      {!noList && (
        <button type="button" className="admin-corkage-add" onClick={add} disabled={rows.length >= MAX_CORKAGE_ROWS}>
          + Add another item
        </button>
      )}
    </fieldset>
  );
}
