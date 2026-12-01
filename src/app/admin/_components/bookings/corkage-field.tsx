"use client";

import { useState } from "react";
import type { CorkageItem } from "@/lib/pricing";
import { CorkagePicker } from "./corkage-picker";
import { corkageRows, type CorkageRowValue } from "./corkage-rows-data";

/** Corkage dropdown with its own row state, for forms that do not need the rows for a live total (Edit booking). */
export function CorkageField({ presets, initial }: { presets: CorkageItem[]; initial: CorkageItem[] }) {
  const [rows, setRows] = useState<CorkageRowValue[]>(() => corkageRows(initial));
  return <CorkagePicker presets={presets} rows={rows} onChange={setRows} />;
}
