import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SupplyMark } from "@/components/graphics/supply-mark";

/** Split layout shared by login and register: brand panel left, form right. */
export function AuthShell({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <div className="b2b-auth">
      <aside className="b2b-auth-aside" aria-hidden="true">
        <Link href="/" className="b2b-auth-logo">
          <img src="/logo.svg" alt="" width={142} height={44} className="b2b-logo brightness-0 invert" />
        </Link>
        <div className="b2b-auth-art">
          <SupplyMark />
        </div>
        <ul className="b2b-auth-points">
          <li>Catalogue complet ParaFikra, sans prix publics</li>
          <li>Demandes WhatsApp pré-remplies avec vos coordonnées</li>
          <li>Devis de gros traité par un commercial dédié</li>
        </ul>
      </aside>

      <main className="b2b-auth-main">
        <Link href="/" className="b2b-back">
          <ArrowLeft size={15} /> Retour au catalogue
        </Link>
        <div className="b2b-auth-card">
          <span className="pf-eyebrow">
            <span /> {eyebrow}
          </span>
          <h1 className="b2b-auth-title">{title}</h1>
          <p className="b2b-auth-lead">{lead}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
