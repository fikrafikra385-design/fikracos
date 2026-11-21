"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { api, useApi } from "./use-api";

interface Settings {
  whatsapp_phone_number: string;
  default_message_template: string;
  meta_pixel_id: string;
  commercial_phone: string | null;
  commercial_email: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
}

export function SettingsPanel() {
  const { data, error } = useApi<{ settings: Settings }>("/api/admin/settings");
  const [form, setForm] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data?.settings) setForm(data.settings);
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      await api("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify({ whatsapp_phone_number: form.whatsapp_phone_number, default_message_template: form.default_message_template, commercial_phone: form.commercial_phone ?? "", commercial_email: form.commercial_email ?? "", instagram_url: form.instagram_url ?? "", facebook_url: form.facebook_url ?? "" }),
      });
      toast.success("Paramètres enregistrés");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <header className="b2b-admin-head">
        </header>
      {error && <p className="b2b-error">{error}</p>}
      {form && (
        <form onSubmit={save} className="b2b-admin-card b2b-form" noValidate>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Numéro WhatsApp commercial (international)</span>
              <input value={form.whatsapp_phone_number} onChange={(e) => setForm({ ...form, whatsapp_phone_number: e.target.value })} placeholder="213555000000" />
            </label>
            <div className="b2b-field">
              <span>Pixel Meta</span>
              <p className="b2b-muted">Le Pixel et l’API Conversions se configurent dans l’onglet Meta Ads (connexion vérifiée).</p>
            </div>
          </div>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Téléphone affiché</span>
              <input value={form.commercial_phone ?? ""} onChange={(e) => setForm({ ...form, commercial_phone: e.target.value })} />
            </label>
            <label className="b2b-field">
              <span>Email commercial</span>
              <input type="email" value={form.commercial_email ?? ""} onChange={(e) => setForm({ ...form, commercial_email: e.target.value })} />
            </label>
          </div>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Instagram (bouton flottant)</span>
              <input
                type="url"
                value={form.instagram_url ?? ""}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                placeholder="https://instagram.com/paracos.dz"
              />
            </label>
            <label className="b2b-field">
              <span>Facebook (bouton flottant)</span>
              <input
                type="url"
                value={form.facebook_url ?? ""}
                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                placeholder="https://facebook.com/paracos.dz"
              />
            </label>
          </div>
          <p className="b2b-muted">Laisser vide pour masquer le bouton correspondant sur le site.</p>
          <label className="b2b-field">
            <span>Modèle de message (variables : {"{product_name}"}, {"{sku}"})</span>
            <textarea
              rows={3}
              value={form.default_message_template}
              onChange={(e) => setForm({ ...form, default_message_template: e.target.value })}
            />
          </label>
          <div className="b2b-dialog-preview">
            <span>Aperçu</span>
            <pre>{buildWhatsAppMessage({ name: "PRODUIT EXEMPLE 200ML", sku: "REF-001" }, null, form.default_message_template)}</pre>
          </div>
          <button type="submit" className="pf-button b2b-submit" disabled={saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      )}
    </section>
  );
}
