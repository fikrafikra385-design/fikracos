import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Mentions légales — Fikracos" };

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <h2>Éditeur</h2>
      <p>[Raison sociale] — [Forme juridique], capital de [montant] DA.</p>
      <p>Siège : [adresse complète], Algérie.</p>
      <p>RC : [numéro] · NIF : [numéro] · NIS : [numéro] · Article d’imposition : [numéro].</p>
      <p>Agrément de distribution : [référence de l’agrément].</p>
      <h2>Hébergement</h2>
      <p>Application hébergée par Vercel Inc. (région Francfort) ; base de données Supabase.</p>
      <h2>Contenu</h2>
      <p>
        Les fiches produits sont publiées à titre d’information. Aucune information de prix n’est publiée sur ce site :
        les conditions commerciales sont communiquées individuellement aux professionnels.
      </p>
    </LegalPage>
  );
}
