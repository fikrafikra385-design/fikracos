"use client";

import Link from "next/link";
import { Building2, Search, ShieldCheck, User, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { UserProfile } from "@/lib/types";

interface NavbarProps {
  onSearch?: (term: string) => void;
  searchTerm?: string;
}

export function Navbar({ onSearch, searchTerm }: NavbarProps) {
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    // Check local session or mock profile
    const saved = localStorage.getItem("paracos_user_profile");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("paracos_user_profile");
    setUser(null);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Clinical Notice */}
      <div className="border-b border-slate-100 bg-slate-900 px-4 py-1.5 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-400" />
            <span className="font-medium text-slate-200">
              Centrale d'achat B2B Paracos
            </span>
            <span className="text-slate-400">
              — Distribution réservée aux officines et praticiens en Algérie
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-slate-400">
            <span>Catalogue synchronisé avec ParaFikra</span>
            <Link href="/admin" className="text-slate-300 hover:text-white transition-colors">
              Administration
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                PARACOS
              </span>
              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-none">
              Gros Parapharmaceutique
            </p>
          </div>
        </Link>

        {/* Global Search */}
        {onSearch && (
          <div className="relative flex-1 max-w-md hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par produit, laboratoire ou référence SKU..."
              value={searchTerm || ""}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {/* Auth / Account Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-slate-900">
                  {user.nom} {user.prenom}
                </p>
                <p className="text-[11px] text-blue-700">
                  {user.institution_type === "AUTRE" 
                    ? user.institution_other_details || "Établissement"
                    : user.institution_type}
                </p>
              </div>
              <button
                onClick={handleLogout}
                title="Déconnexion"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="rounded-md px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Connexion
              </Link>
              <Link
                href="/auth/register"
                className="flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-blue-800 transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Inscription Pro</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
