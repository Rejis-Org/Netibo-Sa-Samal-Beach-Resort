import { CorkageListEditor } from "@/app/admin/_components/corkage/corkage-list-editor";
import { requireAdmin } from "@/app/admin/_lib/require-admin";
import { AdminPageFrame } from "@/app/admin/_components/ui/admin-page-frame";
import { normalizeCorkageItems } from "@/lib/pricing";

export const metadata = { title: "Corkage list" };

type PageProps = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function AdminCorkagePage({ searchParams }: PageProps) {
  const admin = await requireAdmin();
  const [{ error, saved }, setting] = await Promise.all([
    searchParams,
    admin.supabase.from("settings").select("value").eq("key", "corkage_presets").maybeSingle(),
  ]);
  return (
    <AdminPageFrame section="corkage" flash={{ error, saved }} loadFailed={Boolean(setting.error)}>
      <CorkageListEditor items={normalizeCorkageItems(setting.data?.value)} />
    </AdminPageFrame>
  );
}
