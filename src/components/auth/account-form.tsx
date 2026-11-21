"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { WILAYAS, displayStoredWilaya, wilayaDisplay, wilayaLabel } from "@/lib/data/wilayas";
import { useI18n } from "@/components/i18n-provider";
import { normalizePhone, validateProfile } from "@/lib/validation";
import type { UserProfile } from "@/lib/types";

/**
 * Self-service edit of contact data (RLS "self update"). Institution type,
 * email and activation stay under admin control (FR-04), enforced by the
 * guard_b2b_profile_update trigger.
 */
export function AccountForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const { t, lang } = useI18n();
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
    const invalid = validateProfile({ ...form, institution_type: profile.institution_type, institution_other_details: profile.institution_other_details }, true, lang);
    if (invalid) return setError(invalid);
    if (password && password.length < 8) return setError(t("val.password"));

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
    toast.success(t("acc.saved"));
    router.refresh();
  }

  return (
    <form onSubmit={onSave} className="b2b-form" noValidate>
      <div className="b2b-readonly">
        <div>
          <span>{t("acc.institution")}</span>
          <strong>
            {t(`inst.${profile.institution_type}` as const)}
            {profile.institution_type === "AUTRE" && profile.institution_other_details ? ` (${profile.institution_other_details})` : ""}
          </strong>
        </div>
        <div>
          <span>{t("acc.email")}</span>
          <strong dir="ltr">{profile.email}</strong>
        </div>
        <small>{t("acc.readonly")}</small>
      </div>

      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>{t("acc.nom")}</span>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
        </label>
        <label className="b2b-field">
          <span>{t("acc.prenom")}</span>
          <input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} />
        </label>
      </div>
      <label className="b2b-field">
        <span>{t("acc.etab")}</span>
        <input value={form.nom_etablissement} onChange={(e) => setForm({ ...form, nom_etablissement: e.target.value })} />
      </label>
      <div className="b2b-grid-2">
        <label className="b2b-field">
          <span>{t("acc.tel")}</span>
          <input type="tel" dir="ltr" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
        </label>
        <label className="b2b-field">
          <span>{t("acc.wilaya")}</span>
          <select value={form.wilaya} onChange={(e) => setForm({ ...form, wilaya: e.target.value })}>
            {!WILAYAS.some((w) => wilayaLabel(w) === form.wilaya) && <option value={form.wilaya}>{displayStoredWilaya(form.wilaya, lang)}</option>}
            {WILAYAS.map((w) => (
              <option key={w.code} value={wilayaLabel(w)}>
                {wilayaDisplay(w, lang)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="b2b-field">
        <span>{t("acc.newPassword")}</span>
        <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      {error && <p className="b2b-error" role="alert">{error}</p>}
      <button type="submit" className="pf-button b2b-submit" disabled={saving}>
        {saving ? t("acc.saving") : t("acc.save")} <ArrowUpRight size={17} className="b2b-flip" />
      </button>
    </form>
  );
}
