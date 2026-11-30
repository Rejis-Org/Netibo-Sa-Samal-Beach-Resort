import type { Database } from "@/lib/supabase/database.types";
import { saveUnitAction } from "@/app/admin/_actions/catalog";
import { DeleteUnitButton } from "./delete-unit-button";
import { AnimatedDetails } from "@/app/admin/_components/ui/animated-details";
import { UnitFormFields } from "./unit-form-fields";

type Unit = Database["public"]["Tables"]["units"]["Row"];

export function UnitEditor({ unit }: { unit: Unit }) {
  return (
    <AnimatedDetails
      summary={
        <>
          <span>{unit.name}</span>
          <span>{unit.active ? "Visible on site" : "Hidden"}</span>
        </>
      }
    >
      <form action={saveUnitAction} className="admin-form admin-editor-form">
        <input type="hidden" name="id" value={unit.id} />
        <UnitFormFields unit={unit} photoFolder={unit.id} />
        <button className="button button-blue admin-field-wide" type="submit">
          Save {unit.name}
        </button>
      </form>
      <div className="admin-unit-danger">
        <p>
          Made by mistake or a duplicate? Delete it here. A cottage or room that already has bookings cannot be deleted,
          so turn off &quot;Show on public site&quot; to hide it instead.
        </p>
        <DeleteUnitButton unitId={unit.id} unitName={unit.name} />
      </div>
    </AnimatedDetails>
  );
}
