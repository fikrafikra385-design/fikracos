"use client";

import "./admin.css";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BarChart3, LogOut, Megaphone, Menu, Package, RefreshCw, Settings, Users } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useParacos } from "@/components/paracos-provider";
import { StatsPanel } from "./stats-panel";
import { UsersPanel } from "./users-panel";
import { ProductsPanel } from "./products-panel";
import { SyncPanel } from "./sync-panel";
import { SettingsPanel } from "./settings-panel";
import { MetaPanel } from "./meta-panel";

const VIEWS = {
  stats: { label: "Vue d’ensemble", icon: BarChart3, title: "Vue d’ensemble", subtitle: "Demandes WhatsApp de gros, inscriptions et produits les plus demandés.", Panel: StatsPanel },
  users: { label: "Clients pro", icon: Users, title: "Clients professionnels", subtitle: "Création, requalification, réinitialisation et suspension des comptes.", Panel: UsersPanel },
  products: { label: "Catalogue B2B", icon: Package, title: "Catalogue B2B", subtitle: "Produits publiés dans ParaFikra : visibilité côté Fikracos et conditionnement de gros. Prix et lots ne sont jamais lus.", Panel: ProductsPanel },
  meta: { label: "Meta Ads", icon: Megaphone, title: "Meta Ads", subtitle: "Connexion Pixel & API Conversions, performance des campagnes et coût par demande.", Panel: MetaPanel },
  sync: { label: "Synchronisation", icon: RefreshCw, title: "Synchronisation ParaFikra", subtitle: "Le catalogue est lu en direct ; le webhook et la réconciliation rafraîchissent le cache.", Panel: SyncPanel },
  settings: { label: "Paramètres", icon: Settings, title: "Paramètres", subtitle: "Numéro WhatsApp commercial, modèle de message et coordonnées affichées.", Panel: SettingsPanel },
} as const;

type ViewId = keyof typeof VIEWS;
const MAIN: ViewId[] = ["stats", "users", "products", "meta"];
const SYSTEM: ViewId[] = ["sync", "settings"];

function Brand({ onNavigate }: { onNavigate: () => void }) {
  return (
    <Link href="/admin" className="pf-admin-brand" onClick={(e) => { e.preventDefault(); onNavigate(); }} aria-label="Fikracos — vue d’ensemble">
      <img src="/logo.svg" alt="Fikracos" width={157} height={44} />
      <span>ESPACE DE GESTION B2B</span>
    </Link>
  );
}

function NavList({ view, setView }: { view: ViewId; setView: (v: ViewId) => void }) {
  const item = (id: ViewId) => {
    const { label, icon: Icon } = VIEWS[id];
    const active = view === id;
    return (
      <button key={id} type="button" aria-current={active ? "page" : undefined} onClick={() => setView(id)}>
        <Icon size={18} strokeWidth={1.6} />
        <span>{label}</span>
        {active && <span className="pf-admin-active-marker" />}
      </button>
    );
  };
  return (
    <nav className="pf-admin-nav" aria-label="Administration Fikracos">
      <span className="pf-admin-nav-label">VOTRE PLATEFORME</span>
      {MAIN.map(item)}
      <span className="pf-admin-nav-label is-second">SYSTÈME</span>
      {SYSTEM.map(item)}
    </nav>
  );
}

function SidebarFooter({ name, email }: { name: string | null; email: string }) {
  const { signOut } = useParacos();
  const display = name || email;
  return (
    <div className="pf-admin-sidebar-footer">
      <Link href="/" className="pf-admin-shop-link">
        Voir le site <ArrowUpRight size={17} />
      </Link>
      <div className="pf-admin-profile">
        <span>{display.slice(0, 2).toUpperCase()}</span>
        <div>
          <strong>{display}</strong>
          <small>Administrateur</small>
        </div>
      </div>
      <button type="button" className="pf-admin-signout" onClick={() => void signOut()}>
        <LogOut size={15} /> Déconnexion
      </button>
    </div>
  );
}

export function AdminDashboard({ adminEmail, adminName }: { adminEmail: string; adminName: string | null }) {
  const [view, setViewState] = useState<ViewId>("stats");
  const [menuOpen, setMenuOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const reduce = useReducedMotion();
  const current = VIEWS[view];
  const Panel = current.Panel;

  const setView = (v: ViewId) => {
    setViewState(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="pf-admin" dir="ltr" lang="fr">
      <aside className="pf-admin-sidebar">
        <Brand onNavigate={() => setView("stats")} />
        <NavList view={view} setView={setView} />
        <SidebarFooter name={adminName} email={adminEmail} />
      </aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="pf-admin-mobile-sidebar w-72 border-0 p-0">
          <SheetTitle className="sr-only">Navigation Fikracos</SheetTitle>
          <Brand onNavigate={() => setView("stats")} />
          <NavList view={view} setView={setView} />
          <SidebarFooter name={adminName} email={adminEmail} />
        </SheetContent>
      </Sheet>

      <div className="pf-admin-body">
        <div className="pf-admin-mobile-bar">
          <button type="button" onClick={() => setMenuOpen(true)} aria-label="Ouvrir la navigation">
            <Menu size={22} />
          </button>
          <img src="/logo.svg" alt="Fikracos" width={125} height={35} />
          <Link href="/" aria-label="Voir le site">
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <header className="pf-admin-topbar">
          <span>
            ESPACE ÉQUIPE <span>/</span> {current.title}
          </span>
          <Link href="/">
            Voir le site <ArrowUpRight size={16} />
          </Link>
        </header>
        <div className="pf-admin-page-heading">
          <div>
            <span className="pf-admin-kicker">FIKRACOS · ADMINISTRATION</span>
            <h1>{current.title}</h1>
            <p>{current.subtitle}</p>
          </div>
          <div className="pf-admin-page-actions">
            <button type="button" className="pf-admin-refresh" onClick={() => setRefreshKey((k) => k + 1)} aria-label="Actualiser les données">
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
        <main className="pf-admin-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${view}-${refreshKey}`}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <Panel />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
