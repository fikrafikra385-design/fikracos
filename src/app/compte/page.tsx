import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { AccountForm } from "@/components/auth/account-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Mon compte professionnel — Paracos" };

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/auth/login?next=/compte");
  if (!session.profile) redirect(session.isAdmin ? "/admin" : "/auth/register");

  return (
    <AuthShell
      eyebrow="MON COMPTE PRO"
      title={
        <>
          {session.profile.prenom} {session.profile.nom}
          <em> · {session.profile.nom_etablissement || session.profile.wilaya}</em>
        </>
      }
      lead="Ces coordonnées sont jointes à chacune de vos demandes WhatsApp. Gardez-les à jour pour un devis sans aller-retour."
    >
      <AccountForm profile={session.profile} />
    </AuthShell>
  );
}
