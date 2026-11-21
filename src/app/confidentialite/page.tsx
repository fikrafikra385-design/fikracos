import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Confidentialité — Fikracos" };

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité">
      <h2>Données collectées</h2>
      <p>
        À l’inscription : nom, prénom, email, téléphone, type d’institution, établissement et wilaya. Ces données sont
        jointes à vos demandes WhatsApp pour permettre au service commercial de vous répondre.
      </p>
      <p>
        À chaque demande WhatsApp : le produit concerné, la date, votre compte s’il est connecté et une empreinte hachée
        de votre adresse IP (l’adresse elle-même n’est pas conservée).
      </p>
      <h2>Mesure publicitaire</h2>
      <p>
        Ce site utilise le Pixel Meta et l’API Conversions pour mesurer l’efficacité de ses campagnes auprès des
        professionnels de santé. Les identifiants transmis à Meta (email, téléphone) sont hachés avant envoi.
      </p>
      <h2>Vos droits</h2>
      <p>
        Conformément à la loi n° 18-07 relative à la protection des personnes physiques dans le traitement des données à
        caractère personnel, vous pouvez demander l’accès, la rectification ou la suppression de vos données à
        [email du responsable].
      </p>
    </LegalPage>
  );
}
