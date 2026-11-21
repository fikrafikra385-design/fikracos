import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Conditions professionnelles — Fikracos" };

export default function Page() {
  return (
    <LegalPage title="Conditions professionnelles">
      <h2>Accès réservé</h2>
      <p>
        Fikracos s’adresse exclusivement aux professionnels de santé et aux établissements de distribution
        parapharmaceutique exerçant en Algérie. Fikracos peut suspendre tout compte dont les informations ne
        correspondent pas à une activité professionnelle.
      </p>
      <h2>Demandes et devis</h2>
      <p>
        Une demande envoyée via WhatsApp ne constitue pas une commande ferme. Les prix, quantités minimales,
        disponibilités et délais sont confirmés par le service commercial avant toute expédition.
      </p>
      <h2>Livraison et règlement</h2>
      <p>[Conditions de livraison, de règlement et de retour à compléter par la direction commerciale.]</p>
    </LegalPage>
  );
}
