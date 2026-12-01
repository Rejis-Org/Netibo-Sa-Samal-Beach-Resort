"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { CloseIcon, MenuIcon } from "@/components/icons";

const links = [
  { href: "/packages", key: "packages" },
  { href: "/stay", key: "stay" },
  { href: "/schedule", key: "schedule" },
  { href: "/find-us", key: "findUs" },
] as const;

export function SiteHeader() {
  const t = useTranslations("navigation");
  const actions = useTranslations("actions");
  const common = useTranslations("common");
  const pathname = usePathname();
  // The menu is tied to the page it was opened on, so it also closes by itself on back/forward and language switch.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const setMenuOpen = (next: boolean | ((open: boolean) => boolean)) =>
    setMenuPath((current) => {
      const open = current === pathname;
      return (typeof next === "function" ? next(open) : next) ? pathname : null;
    });

  function isActive(href: string) {
    return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  }

  return (
    <header className="site-header">
      <div className="site-header-inner page-container">
        <Link className="brand" href="/" aria-label={common("homeLabel")} onClick={() => setMenuOpen(false)}>
          <Image src="/netibo-logo-v2.png" alt="Netibo sa Samal Beach Resort" width={1458} height={427} preload />
        </Link>
        <nav className="desktop-nav" aria-label={t("label")}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}>
              {t(link.key)}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
          <Link className="button button-small button-yellow header-book" href="/book">{actions("book")}</Link>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? actions("closeMenu") : actions("openMenu")}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}</span>
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label={t("label")}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-nav-inner page-container">
              <Link href="/" aria-current={isActive("/") ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                {t("home")}
              </Link>
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {t(link.key)}
                </Link>
              ))}
              <Link className="mobile-book-link" href="/book" onClick={() => setMenuOpen(false)}>
                {actions("book")}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
