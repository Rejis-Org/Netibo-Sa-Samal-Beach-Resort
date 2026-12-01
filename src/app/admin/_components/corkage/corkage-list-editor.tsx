import type { CorkageItem } from "@/lib/pricing";
import { saveCorkageListAction } from "@/app/admin/_actions/corkage";
import { CorkageRows } from "@/app/admin/_components/bookings/corkage-rows";
import { corkageRows } from "@/app/admin/_components/bookings/corkage-rows-data";

/** The list of corkage items and fees. Bookings pick from this list; nobody types corkage on a booking. */
export function CorkageListEditor({ items }: { items: CorkageItem[] }) {
  return (
    <section className="admin-catalog-section" aria-labelledby="corkage-list-title">
      <header className="admin-catalog-head">
        <div>
          <h2 id="corkage-list-title">Items and fees</h2>
          <p>
            {items.length === 0
              ? "No items yet. Add the first one below."
              : `${items.length} ${items.length === 1 ? "item" : "items"} on the list.`}
          </p>
        </div>
      </header>
      <form action={saveCorkageListAction} className="admin-form admin-corkage-list-form">
        <CorkageRows
          help="One row per item, with its fee in pesos. To remove an item, use × on its row. Saving updates the dropdown on every booking form."
          labelPlaceholder="Item, for example Red Horse 6-pack"
          rows={corkageRows(items)}
        />
        <div className="admin-corkage-list-actions">
          <button className="button button-blue button-small" type="submit">
            Save corkage list
          </button>
        </div>
      </form>
    </section>
  );
}
