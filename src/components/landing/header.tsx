"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, LayoutDashboard, ListChecks, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useParacos } from "@/components/paracos-provider";
import { useI18n } from "@/components/i18n-provider";
import { useUI } from "@/lib/store/ui";
import { displayStoredWilaya } from "@/lib/data/wilayas";

function scrollToCatalog() {
  document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { session, settings, signOut } = useParacos();
  const { t, lang, setLang } = useI18n();
  const query = useUI((s) => s.searchQuery);
  const setQuery = useUI((s) => s.setSearchQuery);
  const profile = session?.profile;
  const phone = settings.commercial_phone;

  const nav = [
    { label: t("nav.catalog"), href: "/#catalogue" },
    { label: t("nav.rayons"), href: "/#rayons" },
    { label: t("nav.process"), href: "/#processus" },
    { label: t("nav.labs"), href: "/#laboratoires" },
    { label: t("nav.faq"), href: "/#questions" },
  ];

  const initials = profile
    ? `${profile.prenom[0] ?? ""}${profile.nom[0] ?? ""}`.toUpperCase()
    : (session?.email.slice(0, 2).toUpperCase() ?? "");
  const institution = profile ? t(`inst.${profile.institution_type}` as const) : "";

  const langToggle = (
    <button
      type="button"
      className="pf-language-toggle"
      onClick={() => setLang(lang === "fr" ? "ar" : "fr")}
      aria-label={t("lang.switchAria")}
      lang={lang === "fr" ? "ar" : "fr"}
    >
      {t("lang.switch")}
    </button>
  );

  return (
    <>
      <div className="pf-announcement">
        <span>{t("header.announcement")}</span>
        {phone && (
          <a href={`tel:${phone}`}>
            {t("header.sales")} <bdi dir="ltr">{phone}</bdi> <ArrowUpRight size={12} />
          </a>
        )}
      </div>

      <header className="pf-header">
        <div className="pf-header-inner">
          <Link href="/" aria-label="Fikracos" className="shrink-0">
            <img src="/logo.svg" width={157} height={44} alt="Fikracos" className="b2b-logo" />
          </Link>

          <nav className={open ? "pf-nav is-open" : "pf-nav"} aria-label={t("nav.main")}>
            {nav.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <form
              className="pf-mobile-search"
              onSubmit={(e) => {
                e.preventDefault();
                setOpen(false);
                scrollToCatalog();
              }}
            >
              <input aria-label={t("search.aria")} placeholder={t("search.placeholder")} value={query} onChange={(e) => setQuery(e.target.value)} />
              <button type="submit" aria-label={t("search.submit")}>
                <Search size={18} />
              </button>
            </form>
          </nav>

          <div className="pf-header-actions">
            {langToggle}
            <form
              className="pf-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                scrollToCatalog();
              }}
            >
              <Search size={16} />
              <input
                aria-label={t("search.aria")}
                placeholder={t("search.placeholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={scrollToCatalog}
              />
            </form>

            {session ? (
              <DropdownMenu dir={lang === "ar" ? "rtl" : "ltr"}>
                <DropdownMenuTrigger asChild>
                  <button className="pf-account" aria-label={t("header.account")}>
                    <span aria-hidden>{initials}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel>
                    <span className="block truncate text-sm font-semibold">
                      {profile ? `${profile.prenom} ${profile.nom}` : session.email}
                    </span>
                    {profile && (
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {profile.nom_etablissement || institution} · {displayStoredWilaya(profile.wilaya, lang)}
                      </span>
                    )}
                    {profile && !profile.is_email_confirmed && (
                      <span className="mt-1 block text-[11px] font-normal text-amber-700">{t("header.unconfirmed")}</span>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {profile && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/compte#demandes">
                          <ListChecks size={15} /> {t("header.myRequests")}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/compte#coordonnees">
                          <UserRound size={15} /> {t("header.myAccount")}
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {session.isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <LayoutDashboard size={15} /> {t("header.admin")}
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void signOut()}>
                    <LogOut size={15} /> {t("header.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="b2b-header-auth">
                <Link href="/auth/login" className="b2b-header-login">
                  {t("header.login")}
                </Link>
                <Link href="/auth/register" className="b2b-header-register">
                  {t("header.register")}
                </Link>
              </div>
            )}

            <button
              className="pf-menu"
              aria-label={open ? t("header.menuClose") : t("header.menuOpen")}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
