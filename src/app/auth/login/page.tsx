"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, AlertCircle, ArrowLeft, ArrowUpRight } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authError) throw authError;
      }

      // Fallback demo profile if offline
      const demoProfile = {
        id: "usr_demo",
        email,
        nom: "Benali",
        prenom: "Dr. Karim",
        telephone: "0550123456",
        institution_type: "PHARMACIE",
        nom_etablissement: "Pharmacie Principale",
        wilaya: "16 - Alger",
        is_active: true,
        is_email_confirmed: true,
      };
      localStorage.setItem("paracos_user_profile", JSON.stringify(demoProfile));

      router.push("/");
    } catch (err: any) {
      setError(err.message || "Identifiants invalides");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-block">
          <Image
            src="/paracos-logo.svg"
            width={180}
            height={50}
            alt="Paracos Pro"
            priority
            className="h-10 w-auto mx-auto"
          />
        </Link>
        <h2 className="mt-6 text-2xl font-serif text-[#073570] font-semibold">
          Espace Professionnel Sécurisé
        </h2>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Connectez-vous pour identifier votre établissement lors des demandes de gros WhatsApp.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-[#073570]/10 bg-card p-8 shadow-sm space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium text-foreground mb-1">
                Adresse email professionnelle
              </label>
              <div className="relative">
                <Mail className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="docteur@pharmacie-alger.dz"
                  className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none focus:ring-1 focus:ring-[#073570]/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-medium text-foreground">
                  Mot de passe
                </label>
              </div>
              <div className="relative">
                <Lock className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none focus:ring-1 focus:ring-[#073570]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#073570] py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#154687] transition-all disabled:opacity-50 active:scale-[0.99] cursor-pointer mt-2"
            >
              <span>{loading ? "Connexion en cours..." : "Accéder à mon Espace Pro"}</span>
              <ArrowUpRight className="size-3.5" />
            </button>
          </form>

          <div className="border-t border-border pt-4 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Pas encore de compte professionnel ?
            </p>
            <Link
              href="/auth/register"
              className="inline-block text-xs font-semibold text-[#073570] hover:underline"
            >
              Créer un compte professionnel (Pharmacie, Médecin, Clinique) →
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Retour au catalogue de gros</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
