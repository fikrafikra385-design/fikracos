"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { WILAYAS, wilayaLabel } from "@/lib/data/wilayas";
import { formatInstitution } from "@/lib/whatsapp";
import { normalizePhone, validateProfile } from "@/lib/validation";
import type { UserProfile } from "@/lib/types";

/**
 * Self-service edit of contact data (RLS "self update"). Institution type,
 * email and activation stay under admin control (FR-04), enforced by the
 * guard_b2b_profile_update trigger.
 */
export function AccountForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const [form, setForm] = useState({
    nom: profile.nom,
    prenom: profile.prenom,
    telephone: profile.telephone,
    nom_etablissement: profile.nom_etablissement ?? "",
    wilaya: profile.wilaya,
  });
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const invalid = validateProfile({ ...form, institution_type: profile.institution_type, institution_other_details: profile.institution_other_details }, true);
    if (invalid) return setError(invalid);
    if (password && password.length < 8) return setError("Le mot de passe doit contenir au moins 8 caractères.");

    setSaving(true);
    const supabase = createClient();
    const { error: updateError } = await supabase
      .from("b2b_profiles")
      .update({
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        telephone: normalizePhone(form.telephone),
        nom_etablissement: form.nom_etablissement.trim() || null,
        wilaya: form.wilaya,
      })
      .eq("id", profile.id);
    if (!updateError && password) {
      const { error: pwError } = await supabase.auth.updateUser({ password });
      if (pwError) {
        setSaving(false);
        return setError(pwError.message);
      }
      setPassword("");
    }
    setSaving(false);
    if (updateError) return setError(updateError.message);
    toast.success("Coordonnées mises à jour");
    router.refresh();
  }

  return (
    <form onSubmit={onSave} className="b2b-form" noValidate>
      <div className="b2b-readonly">
        <div>
          <span>Institution</span>
          <strong>{formatInstitution(profile)}</strong>
        </div>
        <div>
          <span>Email</span>
          <strong>{profile.email}</strong>
        </div>
        <small>Pour modifier ces champs, contactez le service commercial.</small>
      </div>

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>Nom</span>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
        </label>
        <label className="b2b-field">
          <span>Prénom</span>
          <input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
        </label>
      </div>
      <label className="b2b-field">
        <span>Établissement</span>
        <input value={form.nom_etablissement} onChange={(e) => setForm({ ...form, nom_etablissement: e.target.value })} />
      </label>
      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>Téléphone</span>
          <input type="tel" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
        </label>
        <label className="b2b-field">
          <span>Wilaya</span>
          <select value={form.wilaya} onChange={(e) => setForm({ ...form, wilaya: e.target.value })}>
            {!WILAYAS.some((w) => wilayaLabel(w) === form.wilaya) && <option value={form.wilaya}>{form.wilaya}</option>}
            {WILAYAS.map((w) => (
              <option key={w.code} value={wilayaLabel(w)}>
                {wilayaLabel(w)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="b2b-field">
        <span>Nouveau mot de passe (facultatif)</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      {error && <p className="b2b-error" role="alert">{error}</p>}
      <button type="submit" className="pf-button b2b-submit" disabled={saving}>
        {saving ? "Enregistrement…" : "Enregistrer"} <ArrowUpRight size={17} />
      </button>
    </form>
  );
}
