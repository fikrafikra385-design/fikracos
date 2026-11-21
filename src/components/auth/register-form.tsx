"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff, MailCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { INSTITUTION_LABELS, INSTITUTION_TYPES, type InstitutionType } from "@/lib/types";
import { WILAYAS, wilayaLabel } from "@/lib/data/wilayas";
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

export function RegisterForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const invalid = validateProfile(form) ?? (form.password.length < 8 ? "Le mot de passe doit contenir au moins 8 caractères." : null);
    if (invalid) {
      setError(invalid);
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Configuration Supabase manquante sur ce déploiement.");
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
      setError(/already/i.test(signUpError.message) ? "Un compte existe déjà avec cet email." : signUpError.message);
      return;
    }
    // Supabase returns a user with no identities when the email is already taken.
    if (data.user && data.user.identities?.length === 0) {
      setError("Un compte existe déjà avec cet email.");
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="b2b-sent">
        <MailCheck size={28} strokeWidth={1.4} />
        <h2>Confirmez votre adresse</h2>
        <p>
          Un lien de confirmation a été envoyé à <strong>{sentTo}</strong>. Votre espace pro s’active dès que vous
          cliquez dessus.
        </p>
        <Link className="pf-text-link" href="/">
          Revenir au catalogue
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="b2b-form" noValidate>
      <fieldset className="b2b-institutions">
        <legend>Type d’institution</legend>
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
              <span>{INSTITUTION_LABELS[type]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {form.institution_type === "AUTRE" && (
        <label className="b2b-field">
          <span>Précisez l’établissement *</span>
          <input
            value={form.institution_other_details}
            onChange={(e) => set("institution_other_details", e.target.value)}
            placeholder="Clinique, laboratoire d’analyses, centre de soins…"
          />
        </label>
      )}

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>Nom *</span>
          <input autoComplete="family-name" value={form.nom} onChange={(e) => set("nom", e.target.value)} />
        </label>
        <label className="b2b-field">
          <span>Prénom *</span>
          <input autoComplete="given-name" value={form.prenom} onChange={(e) => set("prenom", e.target.value)} />
        </label>
      </div>

      <label className="b2b-field">
        <span>Nom de l’établissement</span>
        <input
          autoComplete="organization"
          value={form.nom_etablissement}
          onChange={(e) => set("nom_etablissement", e.target.value)}
          placeholder="Pharmacie El Amel"
        />
      </label>

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>Téléphone *</span>
          <input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={form.telephone}
            onChange={(e) => set("telephone", e.target.value)}
            placeholder="0550 12 34 56"
          />
        </label>
        <label className="b2b-field">
          <span>Wilaya d’exercice *</span>
          <select value={form.wilaya} onChange={(e) => set("wilaya", e.target.value)}>
            <option value="">Choisir…</option>
            {WILAYAS.map((w) => (
              <option key={w.code} value={wilayaLabel(w)}>
                {wilayaLabel(w)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="b2b-field">
        <span>Email professionnel *</span>
        <input type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
      </label>

      <label className="b2b-field">
        <span>Mot de passe * (8 caractères minimum)</span>
        <div className="b2b-input-affix">
          <input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer" : "Afficher"}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </label>

      {error && <p className="b2b-error" role="alert">{error}</p>}

      <button type="submit" className="pf-button b2b-submit" disabled={loading}>
        {loading ? "Création du compte…" : "Créer mon compte professionnel"} <ArrowUpRight size={17} />
      </button>

      <p className="b2b-switch">
        Déjà inscrit ? <Link href="/auth/login">Connexion</Link>
      </p>
    </form>
  );
}
