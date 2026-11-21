"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, LayoutDashboard, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useParacos } from "@/components/paracos-provider";
import { useUI } from "@/lib/store/ui";
import { formatInstitution } from "@/lib/whatsapp";

const NAV = [
  { label: "Catalogue", href: "/#catalogue" },
  { label: "Rayons", href: "/#rayons" },
  { label: "Comment commander", href: "/#processus" },
  { label: "Laboratoires", href: "/#laboratoires" },
  { label: "Questions", href: "/#questions" },
];

function scrollToCatalog() {
  document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" });
}

export function Header() {
  const [open, setOpen] = useState(false);
  const { session, settings, signOut } = useParacos();
  const query = useUI((s) => s.searchQuery);
  const setQuery = useUI((s) => s.setSearchQuery);
  const profile = session?.profile;
  const phone = settings.commercial_phone;

  const initials = profile
    ? `${profile.prenom[0] ?? ""}${profile.nom[0] ?? ""}`.toUpperCase()
    : (session?.email.slice(0, 2).toUpperCase() ?? "");

  return (
    <>
      <div className="pf-announcement">
        <span>Paracos — Plateforme dédiée aux professionnels de santé &amp; vente en gros</span>
        {phone && (
          <a href={`tel:${phone}`}>
            Service commercial {phone} <ArrowUpRight size={12} />
          </a>
        )}
      </div>

      <header className="pf-header">
        <div className="pf-header-inner">
          <Link href="/" aria-label="Paracos — accueil" className="shrink-0">
            <img src="/logo.svg" width={142} height={44} alt="Paracos par ParaFikra" className="b2b-logo" />
          </Link>

          <nav className={open ? "pf-nav is-open" : "pf-nav"} aria-label="Navigation principale">
            {NAV.map((link) => (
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
              <input
                aria-label="Rechercher un produit, un laboratoire ou un SKU"
                placeholder="Produit, laboratoire ou SKU"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" aria-label="Rechercher">
                <Search size={18} />
              </button>
            </form>
          </nav>

          <div className="pf-header-actions">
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
                aria-label="Rechercher un produit, un laboratoire ou un SKU"
                placeholder="Produit, laboratoire, SKU"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={scrollToCatalog}
              />
            </form>

            {session ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="pf-account" aria-label="Mon compte">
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
                        {profile.nom_etablissement || formatInstitution(profile)} · {profile.wilaya}
                      </span>
                    )}
                    {profile && !profile.is_email_confirmed && (
                      <span className="mt-1 block text-[11px] font-normal text-amber-700">Email à confirmer</span>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {profile && (
                    <DropdownMenuItem asChild>
                      <Link href="/compte">
                        <UserRound size={15} /> Mon compte professionnel
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {session.isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">
                        <LayoutDashboard size={15} /> Administration
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void signOut()}>
                    <LogOut size={15} /> Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="b2b-header-auth">
                <Link href="/auth/login" className="b2b-header-login">
                  Connexion
                </Link>
                <Link href="/auth/register" className="b2b-header-register">
                  Inscription Pro
                </Link>
              </div>
            )}

            <button
              className="pf-menu"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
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
