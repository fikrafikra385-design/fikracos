import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSession, homeFor } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion professionnelle — Paracos" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; confirmed?: string; error?: string; registered?: string }>;
}) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : null;
  const session = await getSession();
  if (session && (session.profile || session.isAdmin)) redirect(next ?? homeFor(session));

  let notice: { tone: "ok" | "error"; text: string } | null = null;
  if (params.confirmed) notice = { tone: "ok", text: "Email confirmé. Connectez-vous pour activer votre espace pro." };
  if (params.registered) notice = { tone: "ok", text: "Compte créé. Ouvrez l'email de confirmation avant de vous connecter." };
  if (params.error === "lien") notice = { tone: "error", text: "Lien de confirmation expiré ou déjà utilisé." };

  return (
    <AuthShell
      eyebrow="ESPACE PROFESSIONNEL"
      title={
        <>
          Accédez à vos <em>demandes de gros.</em>
        </>
      }
      lead="Connectez-vous pour que chaque demande WhatsApp transmette automatiquement votre établissement, votre téléphone et votre wilaya."
    >
      <LoginForm next={next} notice={notice} />
    </AuthShell>
  );
}
