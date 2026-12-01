"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Json } from "@/lib/supabase/database.types";
import { getAdminContext } from "@/lib/supabase/admin";
import { parseCorkageRows } from "@/lib/pricing";
import { readStrings, logChange } from "@/app/admin/_lib/action-helpers";

// The corkage list is the only set of items the booking forms offer. It lives in the same `corkage_presets` setting the
// public booking form already reads, so saving here changes nothing about how totals are calculated.
export async function saveCorkageListAction(formData: FormData) {
  const admin = await getAdminContext();
  if (!admin) redirect("/admin/login");
  const parsed = parseCorkageRows(
    readStrings(formData, "corkage_label", 200),
    readStrings(formData, "corkage_amount", 40),
  );
  if (parsed.invalid) redirect("/admin/corkage?error=corkage");
  const value = parsed.items as unknown as Json;
  const { data: oldRow } = await admin.supabase.from("settings").select("*").eq("key", "corkage_presets").maybeSingle();
  const { error } = await admin.supabase
    .from("settings")
    .upsert({ key: "corkage_presets", value, updated_by: admin.userId }, { onConflict: "key" });
  if (error) redirect("/admin/corkage?error=corkage");
  await logChange(admin.supabase, admin.userId, "settings", "corkage_presets", (oldRow as unknown as Json) ?? null, {
    key: "corkage_presets",
    value,
    updated_by: admin.userId,
  });
  revalidatePath("/", "layout");
  redirect("/admin/corkage?saved=corkage");
}
