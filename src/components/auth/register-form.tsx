"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff, MailCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { INSTITUTION_TYPES, type InstitutionType } from "@/lib/types";
import { useI18n } from "@/components/i18n-provider";
import { WILAYAS, wilayaDisplay, wilayaLabel } from "@/lib/data/wilayas";
import { normalizePhone, validateProfile } from "@/lib/validation";
import { InstitutionGlyph } from "@/components/graphics/institution-glyph";

type FormState = {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone: string;
  institution_type: InstitutionType;
  institution_other_details: string;
  nom_etablissement: string;
  wilaya: string;
  commune: string;
};

const INITIAL: FormState = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
  telephone: "",
  institution_type: "PHARMACIE",
  institution_other_details: "",
  nom_etablissement: "",
  wilaya: "",
  commune: "",
};

export function RegisterForm({ initialType = "PHARMACIE" }: { initialType?: InstitutionType }) {
  const { t, lang } = useI18n();
  const [form, setForm] = useState<FormState>({ ...INITIAL, institution_type: initialType });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const invalid = validateProfile(form, false, lang) ?? (form.password.length < 8 ? t("val.password") : null);
    if (invalid) {
      setError(invalid);
      return;
    }
    if (!isSupabaseConfigured()) {
      setError(t("login.errConfig"));
      return;
    }

    setLoading(true);
    const email = form.email.trim().toLowerCase();
    const { data, error: signUpError } = await createClient().auth.signUp({
      email,
      password: form.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        // Read by the on_paracos_signup trigger to create the b2b_profiles row.
        data: {
          app: "paracos",
          nom: form.nom.trim(),
          prenom: form.prenom.trim(),
          telephone: normalizePhone(form.telephone),
          institution_type: form.institution_type,
          institution_other_details: form.institution_type === "AUTRE" ? form.institution_other_details.trim() : "",
          nom_etablissement: form.nom_etablissement.trim(),
          wilaya: form.wilaya,
          commune: form.commune.trim(),
        },
      },
    });
    setLoading(false);

    if (signUpError) {
      setError(/already/i.test(signUpError.message) ? t("reg.exists") : signUpError.message);
      return;
    }
    // Supabase returns a user with no identities when the email is already taken.
    if (data.user && data.user.identities?.length === 0) {
      setError(t("reg.exists"));
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="b2b-sent">
        <MailCheck size={28} strokeWidth={1.4} />
        <h2>{t("reg.sentTitle")}</h2>
        <p>{t("reg.sentText", { email: sentTo })}</p>
        <Link className="pf-text-link" href="/">
          {t("reg.back")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="b2b-form" noValidate>
      <fieldset className="b2b-institutions">
        <legend>{t("reg.institution")}</legend>
        <div>
          {INSTITUTION_TYPES.map((type) => (
            <label key={type} className={form.institution_type === type ? "is-active" : ""}>
              <input
                type="radio"
                name="institution_type"
                value={type}
                checked={form.institution_type === type}
                onChange={() => set("institution_type", type)}
              />
              <InstitutionGlyph type={type} />
              <span>{t(`inst.${type}` as const)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {form.institution_type === "AUTRE" && (
        <label className="b2b-field">
          <span>{t("reg.otherDetails")}</span>
          <input
            value={form.institution_other_details}
            onChange={(e) => set("institution_other_details", e.target.value)}
            placeholder={t("reg.otherPlaceholder")}
          />
        </label>
      )}

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>{t("reg.nom")}</span>
          <input autoComplete="family-name" value={form.nom} onChange={(e) => set("nom", e.target.value)} />
        </label>
        <label className="b2b-field">
          <span>{t("reg.prenom")}</span>
          <input autoComplete="given-name" value={form.prenom} onChange={(e) => set("prenom", e.target.value)} />
        </label>
      </div>

      <label className="b2b-field">
        <span>{t("reg.etab")}</span>
        <input
          autoComplete="organization"
          value={form.nom_etablissement}
          onChange={(e) => set("nom_etablissement", e.target.value)}
          placeholder={t("reg.etabPlaceholder")}
        />
      </label>

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>{t("reg.tel")}</span>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={form.telephone}
            onChange={(e) => set("telephone", e.target.value)}
            placeholder="0550 12 34 56"
            dir="ltr"
          />
        </label>
        <label className="b2b-field">
          <span>{t("reg.wilaya")}</span>
          <select value={form.wilaya} onChange={(e) => set("wilaya", e.target.value)}>
            <option value="">{t("reg.choose")}</option>
            {WILAYAS.map((w) => (
              <option key={w.code} value={wilayaLabel(w)}>
                {wilayaDisplay(w, lang)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="b2b-field">
        <span>{t("reg.email")}</span>
        <input type="email" dir="ltr" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
      </label>

      <label className="b2b-field">
        <span>{t("reg.password")}</span>
        <div className="b2b-input-affix">
          <input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("login.hide") : t("login.show")}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </label>

      {error && <p className="b2b-error" role="alert">{error}</p>}

      <button type="submit" className="pf-button b2b-submit" disabled={loading}>
        {loading ? t("reg.submitting") : t("reg.submit")} <ArrowUpRight size={17} className="b2b-flip" />
      </button>

      <p className="b2b-switch">
        {t("reg.already")} <Link href="/auth/login">{t("reg.login")}</Link>
      </p>
    </form>
  );
}
