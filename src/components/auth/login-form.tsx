"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import type { Translate } from "@/lib/i18n/dictionary";

function translateAuthError(message: string, t: Translate) {
  if (/banned/i.test(message)) return t("login.errSuspended");
  if (/Email not confirmed/i.test(message)) return t("login.errUnconfirmed");
  if (/Invalid login credentials/i.test(message)) return t("login.errInvalid");
  return message;
}

export function LoginForm({
  next,
  notice,
}: {
  next: string | null;
  notice: { tone: "ok" | "error"; text: string } | null;
}) {
  const { t } = useI18n();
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
      setError(t("login.errConfig"));
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (authError || !data.user) {
      setLoading(false);
      setError(translateAuthError(authError?.message ?? t("login.errFailed"), t));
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
      setError(t("login.errSuspended"));
      return;
    }

    // Full navigation so the new session cookie is used server-side right away.
    window.location.assign(`/auth/continue${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }

  async function onReset() {
    setError(null);
    if (!email.trim()) {
      setError(t("login.errResetEmail"));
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
        <span>{t("login.email")}</span>
        <input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contact@pharmacie.dz"
          dir="ltr"
        />
      </label>

      <label className="b2b-field">
        <span>{t("login.password")}</span>
        <div className="b2b-input-affix">
          <input
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("login.hide") : t("login.show")}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </label>

      <div className="b2b-form-row">
        <button type="button" className="b2b-link" onClick={onReset}>
          {t("login.forgot")}
        </button>
        {resetSent && <span className="b2b-hint">{t("login.resetSent")}</span>}
      </div>

      {error && <p className="b2b-error" role="alert">{error}</p>}

      <button type="submit" className="pf-button b2b-submit" disabled={loading}>
        {loading ? t("login.submitting") : t("login.submit")} <ArrowUpRight size={17} className="b2b-flip" />
      </button>

      <p className="b2b-switch">
        {t("login.noAccount")} <Link href="/auth/register">{t("login.registerLink")}</Link>
      </p>
    </form>
  );
}
