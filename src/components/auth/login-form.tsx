"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function translateAuthError(message: string) {
  if (/banned/i.test(message)) return "Ce compte est suspendu. Contactez le service commercial.";
  if (/Email not confirmed/i.test(message)) return "Email non confirmé. Ouvrez le lien reçu par email.";
  if (/Invalid login credentials/i.test(message)) return "Email ou mot de passe incorrect.";
  return message;
}

export function LoginForm({
  next,
  notice,
}: {
  next: string | null;
  notice: { tone: "ok" | "error"; text: string } | null;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Configuration Supabase manquante sur ce déploiement.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (authError || !data.user) {
      setLoading(false);
      setError(translateAuthError(authError?.message ?? "Connexion impossible"));
      return;
    }

    const { data: profile } = await supabase
      .from("b2b_profiles")
      .select("is_active")
      .eq("id", data.user.id)
      .maybeSingle();
    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("Ce compte est suspendu. Contactez le service commercial.");
      return;
    }

    // Full navigation so the new session cookie is used server-side right away.
    window.location.assign(`/auth/continue${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }

  async function onReset() {
    setError(null);
    if (!email.trim()) {
      setError("Saisissez votre email pour recevoir le lien de réinitialisation.");
      return;
    }
    const { error: resetError } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/compte`,
    });
    if (resetError) setError(resetError.message);
    else setResetSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="b2b-form" noValidate>
      {notice && <p className={notice.tone === "ok" ? "b2b-notice" : "b2b-error"}>{notice.text}</p>}

      <label className="b2b-field">
        <span>Email professionnel</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contact@pharmacie.dz"
        />
      </label>

      <label className="b2b-field">
        <span>Mot de passe</span>
        <div className="b2b-input-affix">
          <input
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer" : "Afficher"}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </label>

      <div className="b2b-form-row">
        <button type="button" className="b2b-link" onClick={onReset}>
          Mot de passe oublié
        </button>
        {resetSent && <span className="b2b-hint">Lien envoyé.</span>}
      </div>

      {error && <p className="b2b-error" role="alert">{error}</p>}

      <button type="submit" className="pf-button b2b-submit" disabled={loading}>
        {loading ? "Connexion…" : "Se connecter"} <ArrowUpRight size={17} />
      </button>

      <p className="b2b-switch">
        Pas encore de compte ? <Link href="/auth/register">Inscription professionnelle</Link>
      </p>
    </form>
  );
}
