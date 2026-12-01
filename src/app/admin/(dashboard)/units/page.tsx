import { AddUnitButton } from "@/app/admin/_components/catalog/add-unit-button";
import { CatalogSection } from "@/app/admin/_components/catalog/catalog-section";
import { CatalogTabs } from "@/app/admin/_components/catalog/catalog-tabs";
import { PackageEditor } from "@/app/admin/_components/catalog/package-editor";
import { UnitEditor } from "@/app/admin/_components/catalog/unit-editor";
import { requireAdmin } from "@/app/admin/_lib/require-admin";
import { AdminPageFrame } from "@/app/admin/_components/ui/admin-page-frame";

export const metadata = { title: "Cottages, rooms and prices" };

type PageProps = { searchParams: Promise<{ error?: string; saved?: string }> };

export default async function AdminUnitsPage({ searchParams }: PageProps) {
  const admin = await requireAdmin();
  const [{ error, saved }, units, packages] = await Promise.all([
    searchParams,
    admin.supabase.from("units").select("*").order("sort_order"),
    admin.supabase.from("packages").select("*").order("sort_order"),
  ]);
  const entranceFees = (packages.data ?? []).filter((item) => item.scope === "walk-in");
  const wholeResort = (packages.data ?? []).filter((item) => item.scope === "exclusive");
  const unitList = units.data ?? [];

  return (
    <AdminPageFrame section="units" flash={{ error, saved }} loadFailed={Boolean(units.error || packages.error)}>
      <CatalogTabs
        label="Prices and places"
        tabs={[
          {
            id: "entrance",
            label: "Entrance fees",
            count: entranceFees.length,
            panel: (
              <CatalogSection
                id="entrance"
                title="Entrance fees"
                help="What each adult and child pays to come in, for a day tour and for an overnight stay."
              >
                <div className="admin-editor-list">
                  {entranceFees.map((item) => (
                    <PackageEditor key={item.id} item={item} />
                  ))}
                </div>
              </CatalogSection>
            ),
          },
          {
            id: "places",
            label: "Cottages and rooms",
            count: unitList.length,
            panel: (
              <CatalogSection
                id="places"
                title="Cottages and rooms"
                help="Update a price or turn a listing on or off. Hidden places stay out of the public site and the booking form."
                action={<AddUnitButton />}
                scroll
              >
                <div className="admin-editor-list">
                  {unitList.map((unit) => (
                    <UnitEditor key={unit.id} unit={unit} />
                  ))}
                </div>
              </CatalogSection>
            ),
          },
          {
            id: "packages",
            label: "Whole resort",
            count: wholeResort.length,
            panel: (
              <CatalogSection
                id="packages"
                title="Whole-resort packages"
                help="Prices for renting the whole resort. Edit names in all three languages."
              >
                <div className="admin-editor-list">
                  {wholeResort.map((item) => (
                    <PackageEditor key={item.id} item={item} />
                  ))}
                </div>
              </CatalogSection>
            ),
          },
        ]}
      />
    </AdminPageFrame>
  );
}
