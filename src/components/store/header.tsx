"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, Menu, X, ArrowUpRight, UserRound, LogOut, LayoutDashboard, Building2, PhoneCall } from "lucide-react";
import { useState, useEffect } from "react";
import { useUI } from "@/lib/store/ui";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { useLanguage } from "@/components/store/language-provider";
import { useStorefrontSettings } from "@/components/store/storefront-settings-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserProfile } from "@/lib/types";

export function Header() {
  const [menu, setMenu] = useState(false);
  const mounted = useHydrated();
  const query = useUI((s) => s.searchQuery);
  const setQuery = useUI((s) => s.setSearchQuery);
  const { language, toggleLanguage, t } = useLanguage();
  const settings = useStorefrontSettings();
  
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("paracos_user_profile");
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem("paracos_user_profile");
    setProfile(null);
  };

  const navLinks = [
    { label: "Catalogue de gros", href: "/#boutique" },
    { label: "Nouveautés", href: "/#nouveautes" },
    { label: "Laboratoires", href: "/#marques" },
    { label: "Protocole B2B", href: "/#philosophie" },
    { label: "Contact Grossiste", href: "/#contact" },
  ];

  return (
    <>
      {/* Announcement Bar */}
      <div className="pf-announcement">
        <span>Centrale de gros B2B en Algérie · Approvisionnement direct officines & cliniques</span>
        <a href={`tel:${settings.phone}`}>
          Ligne Grossiste {settings.phone} <ArrowUpRight size={12} />
        </a>
      </div>

      {/* Main Header */}
      <header className="pf-header">
        <div className="pf-header-inner">
          <Link href="/#accueil" aria-label="Paracos Pro — Accueil" className="shrink-0">
            <Image
              src="/paracos-logo.svg"
              width={190}
              height={55}
              alt="Paracos Pro — Vente en Gros"
              priority
              className="h-11 w-auto"
            />
          </Link>

          {/* Desktop & Mobile Navigation */}
          <nav className={menu ? "pf-nav is-open" : "pf-nav"} aria-label="Navigation principale">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenu(false)}
                className="text-foreground/80 hover:text-foreground transition-colors font-medium"
              >
                {link.label}
              </a>
            ))}

            <form
              className="pf-mobile-search"
              onSubmit={(e) => {
                e.preventDefault();
                setMenu(false);
                document.getElementById("boutique")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <input
                aria-label="Rechercher une référence de gros…"
                placeholder="Rechercher une référence ou SKU…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" aria-label="Lancer la recherche">
                <Search size={18} />
              </button>
            </form>
          </nav>

          {/* Header Actions */}
          <div className="pf-header-actions">
            {/* Language Switch */}
            <button
              type="button"
              className="pf-language-toggle"
              onClick={toggleLanguage}
              aria-label={language === "fr" ? "Passer en arabe" : "التبديل إلى الفرنسية"}
            >
              {language === "fr" ? "العربية" : "Français"}
            </button>

            {/* Instant Search Bar */}
            <label className="pf-search hidden md:flex">
              <Search size={16} />
              <input
                aria-label="Rechercher une référence ou SKU de gros"
                placeholder="Rechercher une référence…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  document.getElementById("boutique")?.scrollIntoView({ behavior: "smooth" });
                }}
              />
            </label>

            {/* WhatsApp Quick Quote CTA */}
            <a
              href="https://wa.me/213550000000"
              target="_blank"
              rel="noreferrer"
              className="hidden lg:inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>WhatsApp Direct</span>
            </a>

            {/* Professional Account Area */}
            {mounted && profile ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="pf-account" aria-label={`Compte pro ${profile.nom}`}>
                    <span aria-hidden>{profile.nom.slice(0, 2).toUpperCase()}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 bg-card border border-border shadow-lg">
                  <DropdownMenuLabel>
                    <span className="block truncate font-semibold text-sm text-foreground">
                      {profile.nom} {profile.prenom}
                    </span>
                    <span className="block text-xs font-normal text-muted-foreground truncate">
                      {profile.nom_etablissement || profile.institution_type}
                    </span>
                    <span className="inline-block mt-1 text-[10px] font-mono uppercase bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                      Compte Professionnel Vérifié
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <LayoutDashboard size={15} /> Administration / Stats
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-dz-red focus:text-dz-red cursor-pointer">
                    <LogOut size={15} /> Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2 border-l border-[#073570]/15 pl-4">
                <Link
                  href="/auth/login"
                  className="pf-account pf-account-ghost"
                  aria-label="Espace professionnel — Connexion"
                  title="Connexion Espace Pro"
                >
                  <UserRound size={18} />
                </Link>
                <Link
                  href="/auth/register"
                  className="hidden sm:inline-block text-xs font-semibold text-[#073570] hover:underline"
                >
                  Inscription Pro
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              className="pf-menu"
              aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
