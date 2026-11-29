import type { Database, Json } from "@/lib/supabase/database.types";
import { SettingField } from "./setting-field";
import { SettingsIcon, type SettingsIconName } from "./settings-icon";

type Setting = Database["public"]["Tables"]["settings"]["Row"];

type FieldDefinition = {
  key: string;
  label: string;
  type: "tel" | "text" | "number" | "time";
  multiline?: boolean;
};

// The same twelve settings as before, grouped so related ones sit together.
const sections: { title: string; icon: SettingsIconName; fields: FieldDefinition[] }[] = [
  {
    title: "Contact and arrival",
    icon: "contact",
    fields: [
      { key: "contact_phone", label: "Resort phone", type: "tel" },
      { key: "reply_time_hours", label: "Usual reply time (hours)", type: "number" },
      { key: "arrival_directions", label: "Directions from the port", type: "text", multiline: true },
    ],
  },
  {
    title: "Payment and deposit",
    icon: "payment",
    fields: [
      { key: "gcash_number", label: "GCash number", type: "tel" },
      { key: "gcash_account_name", label: "GCash account name", type: "text" },
      { key: "deposit_amount", label: "Deposit amount (PHP)", type: "number" },
      { key: "deposit_percent", label: "Deposit percentage", type: "number" },
      { key: "payment_deadline_hours", label: "Payment deadline (hours)", type: "number" },
    ],
  },
  {
    title: "Stay times and fees",
    icon: "time",
    fields: [
      { key: "day_tour_start", label: "Day tour starts at", type: "time" },
      { key: "overnight_start", label: "Overnight starts at", type: "time" },
      { key: "extra_guest_fee", label: "Extra guest fee (PHP)", type: "number" },
    ],
  },
  {
    title: "Policies",
    icon: "policy",
    fields: [{ key: "cancellation_refund_policy", label: "Cancellation and refund policy", type: "text", multiline: true }],
  },
];

function settingDisplay(value: Json) {
  if (value === null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  return JSON.stringify(value);
}

export function SettingsEditor({ settings, owner }: { settings: Setting[]; owner: boolean }) {
  const values = new Map(settings.map((setting) => [setting.key, setting.value]));
  return (
    <div className="admin-settings">
      {sections.map((section) => (
        <section key={section.title} className="admin-settings-section" aria-labelledby={`settings-${section.icon}`}>
          <header className="admin-settings-head">
            <span className="admin-settings-icon">
              <SettingsIcon name={section.icon} />
            </span>
            <h2 id={`settings-${section.icon}`}>{section.title}</h2>
          </header>
          <div className="admin-settings-rows">
            {section.fields.map((field) => (
              <SettingField
                key={field.key}
                settingKey={field.key}
                label={field.label}
                type={field.type}
                multiline={field.multiline}
                initial={settingDisplay(values.get(field.key) ?? null)}
                owner={owner}
              />
            ))}
          </div>
        </section>
      ))}
      {!owner && <p className="admin-help">Only the owner account can change resort settings.</p>}
    </div>
  );
}
