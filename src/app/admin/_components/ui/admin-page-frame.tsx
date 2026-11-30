import { findSection, type AdminSectionId } from "@/app/admin/_lib/admin-sections";
import { formatTodayFull } from "@/app/admin/_lib/format";
import { flashToasts, type Flash } from "@/app/admin/_lib/messages";
import { FlashToasts } from "@/components/toast-stack";

type FrameProps = {
  section: AdminSectionId;
  flash?: Flash;
  loadFailed?: boolean;
  wide?: boolean;
  children: React.ReactNode;
};

export function AdminPageFrame({ section, flash, loadFailed, wide, children }: FrameProps) {
  const meta = findSection(section);
  const today = formatTodayFull();
  return (
    <>
      <header className="admin-page-header">
        <div>
          <p className="eyebrow">{meta?.eyebrow}</p>
          <h1>{meta?.label}</h1>
        </div>
        <div className="admin-page-header-side">
          <span>{today}</span>
          <p>{meta?.description}</p>
        </div>
      </header>
      <FlashToasts items={flashToasts(flash, loadFailed)} />
      <div className={wide ? "admin-content admin-content-wide" : "admin-content"}>{children}</div>
    </>
  );
}
