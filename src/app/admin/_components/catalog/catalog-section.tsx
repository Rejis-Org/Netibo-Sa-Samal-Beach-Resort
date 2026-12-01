import type { ReactNode } from "react";

type CatalogSectionProps = {
  id: string;
  title: string;
  help: string;
  count: number;
  countLabel: string;
  action?: ReactNode;
  children: ReactNode;
};

/** One category on the Cottages, rooms and prices page: a heading with a short explanation, then its editors. */
export function CatalogSection({ id, title, help, count, countLabel, action, children }: CatalogSectionProps) {
  return (
    <section id={id} className="admin-catalog-section" aria-labelledby={`${id}-title`}>
      <header className="admin-catalog-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{help}</p>
        </div>
        <div className="admin-catalog-head-side">
          <span className="admin-catalog-count">
            {count} {countLabel}
          </span>
          {action}
        </div>
      </header>
      <div className="admin-catalog-body">{children}</div>
    </section>
  );
}
