import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { UtensilsIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Store",
  description: "Learn about the food and store items at Netibo sa Samal.",
};

export default async function StorePage() {
  const t = await getTranslations("pages.storePage");
  return (
    <section className="page-section page-container">
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <div className="feature-split feature-split-single">
        <article className="feature-note feature-note-food"><span className="panel-icon" aria-hidden="true"><UtensilsIcon size={28} /></span><h2>{t("foodTitle")}</h2><p>{t("foodText")}</p></article>
      </div>
    </section>
  );
}
