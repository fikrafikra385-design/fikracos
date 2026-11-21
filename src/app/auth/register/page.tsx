import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Inscription professionnelle — Paracos" };

export default async function RegisterPage() {
  const session = await getSession();
  if (session?.profile) redirect("/compte");

  return (
    <AuthShell
      eyebrow="OUVERTURE DE COMPTE PRO"
      title={
        <>
          Un compte, <em>des devis plus rapides.</em>
        </>
      }
      lead="Réservé aux pharmacies, médecins, chirurgiens-dentistes et parapharmacies. Vos coordonnées sont jointes à chaque demande WhatsApp, le commercial vous répond sans aller-retour."
    >
      <RegisterForm />
    </AuthShell>
  );
}
