import type { ReactNode } from "react";

type CatalogSectionProps = {
  id: string;
  title: string;
  help: string;
  action?: ReactNode;
  /** Keep the list inside a fixed-height box that scrolls on its own, so a long list does not stretch the page. */
  scroll?: boolean;
  children: ReactNode;
};

/** One tab of the Cottages, rooms and prices page: a heading with a short explanation, then its editors. */
export function CatalogSection({ id, title, help, action, scroll, children }: CatalogSectionProps) {
  return (
    <section id={id} className="admin-catalog-section" aria-labelledby={`${id}-title`}>
      <header className="admin-catalog-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{help}</p>
        </div>
        {action && <div className="admin-catalog-head-side">{action}</div>}
      </header>
      <div className={`admin-catalog-body${scroll ? " admin-catalog-body-scroll" : ""}`}>{children}</div>
    </section>
  );
}
