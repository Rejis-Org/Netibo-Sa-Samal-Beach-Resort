"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type CatalogTab = { id: string; label: string; count: number; panel: ReactNode };

/**
 * Tabs for the Cottages, rooms and prices page. Every panel is rendered on the server and kept mounted, so
 * half-typed edits survive a tab switch. The active tab follows the URL hash (#entrance, #places, #packages),
 * so links and redirects can open a specific tab.
 */
export function CatalogTabs({ tabs, label }: { tabs: CatalogTab[]; label: string }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const ids = tabs.map((tab) => tab.id).join(",");

  useEffect(() => {
    const known = ids.split(",");
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (known.includes(id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [ids]);

  function select(id: string, focus = false) {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
    if (focus) buttons.current[id]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1;
    const target =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (target === null) return;
    event.preventDefault();
    select(tabs[target].id, true);
  }

  return (
    <div className="admin-catalog-tabs">
      <div className="admin-tab-list" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => {
              buttons.current[tab.id] = node;
            }}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            className="admin-tab"
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => select(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span>{tab.label}</span>
            <span className="admin-tab-count">{tab.count}</span>
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={active !== tab.id}
        >
          {tab.panel}
        </div>
      ))}
    </div>
  );
}
