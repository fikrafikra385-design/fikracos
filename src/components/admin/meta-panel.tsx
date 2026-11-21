"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle2, Link2, Megaphone, Send, Unplug } from "lucide-react";
import { api, useApi } from "./use-api";

interface Status {
  connection: {
    source: "db" | "env";
    adAccountId: string;
    pixelId: string;
    accountName: string | null;
    isActive: boolean;
    lastCheck: string | null;
    lastError: string | null;
    tokenPreview: string;
  } | null;
  capi: { leads30d: number; delivered30d: number; lastFailure: { capi_status: string; created_at: string } | null };
}

interface Insights {
  connected: boolean;
  days: number;
  whatsappLeads: number;
  currency?: string;
  error?: string;
  campaigns: Array<{
    campaignId: string;
    campaignName: string;
    impressions: number;
    reach: number;
    clicks: number;
    spend: number;
    leads: number;
    ctr: number;
    cpc: number;
    costPerLead: number | null;
  }>;
  daily: Array<{ date: string; spend: number; leads: number; clicks: number }>;
}

const EVENTS = [
  ["PageView", "Chaque page du site public (hors admin et comptes)."],
  ["ViewContent", "Ouverture d’une fiche produit (référence, catégorie)."],
  ["Search", "Recherche dans le catalogue (terme saisi)."],
  ["ViewCategory", "Événement personnalisé : choix d’un rayon."],
  ["Lead", "Clic « Commander en gros via WhatsApp », navigateur + serveur dédupliqués."],
  ["Contact", "Contact général : WhatsApp ou téléphone commercial."],
  ["CompleteRegistration", "Email du compte professionnel confirmé."],
] as const;

const fmtInt = (n: number) => Math.round(n).toLocaleString("fr-DZ");

function Daily({ rows, money }: { rows: Insights["daily"]; money: (n: number) => string }) {
  if (!rows.length) return <p className="b2b-muted">Aucune donnée journalière sur la période.</p>;
  const max = Math.max(1, ...rows.map((r) => r.spend));
  const w = 100 / rows.length;
  return (
    <svg className="b2b-admin-bars" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Dépenses publicitaires par jour">
      {rows.map((r, i) => {
        const h = (r.spend / max) * 36;
        return (
          <rect key={r.date} x={i * w + w * 0.15} y={40 - h} width={w * 0.7} height={h} rx="0.4" fill="var(--brand)" opacity={r.spend ? 0.85 : 0.12}>
            <title>{`${r.date} : ${money(r.spend)} · ${r.leads} lead(s) Meta`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

export function MetaPanel() {
  const status = useApi<Status>("/api/admin/meta");
  const [days, setDays] = useState(14);
  const insights = useApi<Insights>(`/api/admin/meta/insights?days=${days}`);
  const conn = status.data?.connection ?? null;

  const [form, setForm] = useState({ accessToken: "", adAccountId: "", pixelId: "" });
  const [saving, setSaving] = useState(false);
  const [testCode, setTestCode] = useState("");
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (conn) setForm((f) => ({ ...f, adAccountId: conn.adAccountId, pixelId: conn.pixelId }));
  }, [conn]);

  async function connect(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api<{ accountName: string; pixelName: string }>("/api/admin/meta", { method: "POST", body: JSON.stringify(form) });
      toast.success(`Meta connecté : ${res.accountName} · Pixel ${res.pixelName}`);
      setForm((f) => ({ ...f, accessToken: "" }));
      await Promise.all([status.reload(), insights.reload()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Connexion refusée");
      await status.reload();
    } finally {
      setSaving(false);
    }
  }

  async function disconnect() {
    if (!window.confirm("Déconnecter Meta ? Le Pixel et l’API Conversions cesseront d’envoyer des événements.")) return;
    try {
      await api("/api/admin/meta", { method: "DELETE" });
      toast.success("Meta déconnecté");
      setForm({ accessToken: "", adAccountId: "", pixelId: "" });
      await Promise.all([status.reload(), insights.reload()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  }

  async function sendTest() {
    setTesting(true);
    try {
      await api("/api/admin/meta/test", { method: "POST", body: JSON.stringify({ testEventCode: testCode }) });
      toast.success("Événement reçu par Meta. Vérifiez Events Manager > Tester les événements.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Échec de l’envoi");
    } finally {
      setTesting(false);
    }
  }

  const currency = insights.data?.currency ?? "DZD";
  const money = (n: number) => `${Math.round(n).toLocaleString("fr-DZ")} ${currency}`;
  const campaigns = insights.data?.campaigns ?? [];
  const totals = campaigns.reduce(
    (t, c) => ({ spend: t.spend + c.spend, leads: t.leads + c.leads, clicks: t.clicks + c.clicks, impressions: t.impressions + c.impressions }),
    { spend: 0, leads: 0, clicks: 0, impressions: 0 },
  );
  const whatsappLeads = insights.data?.whatsappLeads ?? 0;
  const capi = status.data?.capi;
  const deliveryRate = capi && capi.leads30d ? Math.round((capi.delivered30d / capi.leads30d) * 100) : null;

  return (
    <section>
      {status.error && <p className="b2b-error">{status.error}</p>}

      <div className="b2b-admin-card">
        <div className="b2b-meta-status">
          <div>
            <span className={`b2b-meta-dot ${conn?.isActive ? "is-on" : conn ? "is-off" : ""}`}>
              {conn?.isActive ? <CheckCircle2 size={20} /> : conn ? <AlertTriangle size={20} /> : <Megaphone size={20} />}
            </span>
            <div>
              <h3>
                {conn?.isActive ? conn.accountName || "Compte Meta connecté" : conn ? "Connexion Meta en erreur" : "Meta non connecté"}
                {conn?.isActive && <span className="b2b-pill is-green">Vérifié</span>}
                {conn?.source === "env" && <span className="b2b-pill is-amber">Variables d’environnement</span>}
              </h3>
              <p>
                {conn
                  ? `Compte pub act_${conn.adAccountId} · Pixel ${conn.pixelId} · Jeton ${conn.tokenPreview}${conn.lastCheck ? ` · vérifié le ${new Date(conn.lastCheck).toLocaleString("fr-DZ", { dateStyle: "short", timeStyle: "short" })}` : ""}`
                  : "Aucun événement n’est envoyé à Meta tant que la connexion n’est pas vérifiée."}
              </p>
              {conn?.lastError && <p className="b2b-error" style={{ marginTop: 8 }}>{conn.lastError}</p>}
            </div>
          </div>
          {conn?.source === "db" && (
            <button type="button" className="b2b-ghost-btn b2b-danger-btn" onClick={() => void disconnect()}>
              <Unplug size={15} /> Déconnecter
            </button>
          )}
        </div>
      </div>

      <div className="b2b-kpis">
        <div>
          <span>Dépenses ({days} j)</span>
          <strong>{insights.data?.connected ? money(totals.spend) : "—"}</strong>
          <small>Compte publicitaire Meta</small>
        </div>
        <div>
          <span>Leads Meta ({days} j)</span>
          <strong>{insights.data?.connected ? fmtInt(totals.leads) : "—"}</strong>
          <small>{totals.leads ? `${money(totals.spend / totals.leads)} / lead` : "Coût par lead indisponible"}</small>
        </div>
        <div>
          <span>Demandes WhatsApp ({days} j)</span>
          <strong>{fmtInt(whatsappLeads)}</strong>
          <small>{whatsappLeads && totals.spend ? `${money(totals.spend / whatsappLeads)} / demande réelle` : "Enregistrées par Fikracos"}</small>
        </div>
        <div>
          <span>API Conversions (30 j)</span>
          <strong>{deliveryRate === null ? "—" : `${deliveryRate} %`}</strong>
          <small>{capi ? `${fmtInt(capi.delivered30d)} / ${fmtInt(capi.leads30d)} leads reçus par Meta` : "—"}</small>
        </div>
      </div>
      {capi?.lastFailure && (
        <p className="b2b-error" style={{ marginBottom: 16 }}>
          Dernier refus CAPI ({new Date(capi.lastFailure.created_at).toLocaleString("fr-DZ", { dateStyle: "short", timeStyle: "short" })}) :{" "}
          {capi.lastFailure.capi_status === "not_connected" ? "Meta non connecté au moment du clic." : capi.lastFailure.capi_status}
        </p>
      )}

      <div className="b2b-admin-card">
        <div className="b2b-admin-head" style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Campagnes</h2>
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Période">
            <option value={7}>7 jours</option>
            <option value={14}>14 jours</option>
            <option value={30}>30 jours</option>
            <option value={90}>90 jours</option>
          </select>
        </div>
        {insights.loading && !insights.data && <p className="b2b-admin-loading">Lecture des statistiques Meta…</p>}
        {insights.data?.error && <p className="b2b-error">{insights.data.error}</p>}
        {insights.error && !insights.data && <p className="b2b-error">{insights.error}</p>}
        {insights.data && !insights.data.connected && (
          <p className="b2b-muted">Connectez Meta ci-dessous pour afficher les dépenses et leads réels de vos campagnes. Aucune donnée fictive n’est affichée.</p>
        )}
        {insights.data?.connected && (
          <>
            <Daily rows={insights.data.daily} money={money} />
            <div className="b2b-table-wrap" style={{ marginTop: 14 }}>
              <table className="b2b-table">
                <thead>
                  <tr>
                    <th>Campagne</th>
                    <th>Dépenses</th>
                    <th>Impressions</th>
                    <th>Clics</th>
                    <th>CTR</th>
                    <th>Leads</th>
                    <th>Coût / lead</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => (
                    <tr key={c.campaignId}>
                      <td data-label="Campagne">{c.campaignName}</td>
                      <td data-label="Dépenses">{money(c.spend)}</td>
                      <td data-label="Impressions">{fmtInt(c.impressions)}</td>
                      <td data-label="Clics">{fmtInt(c.clicks)}</td>
                      <td data-label="CTR">{c.ctr.toFixed(2)} %</td>
                      <td data-label="Leads">{fmtInt(c.leads)}</td>
                      <td data-label="Coût / lead">{c.costPerLead === null ? "—" : money(c.costPerLead)}</td>
                    </tr>
                  ))}
                  {!campaigns.length && (
                    <tr>
                      <td colSpan={7} className="b2b-muted">
                        Aucune campagne active sur la période.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <div className="b2b-admin-split">
        <form onSubmit={connect} className="b2b-admin-card b2b-form" style={{ marginTop: 0 }} noValidate>
          <h2>
            <Link2 size={15} className="inline" /> {conn ? "Mettre à jour la connexion" : "Connecter Meta"}
          </h2>
          <label className="b2b-field">
            <span>Jeton d’accès (System User, permissions ads_read)</span>
            <input
              type="password"
              autoComplete="off"
              value={form.accessToken}
              onChange={(e) => setForm({ ...form, accessToken: e.target.value })}
              placeholder={conn ? "Laisser vide pour conserver le jeton actuel" : "EAAG…"}
            />
          </label>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>ID du compte publicitaire</span>
              <input inputMode="numeric" value={form.adAccountId} onChange={(e) => setForm({ ...form, adAccountId: e.target.value })} placeholder="1234567890" />
            </label>
            <label className="b2b-field">
              <span>ID du Pixel / Dataset</span>
              <input inputMode="numeric" value={form.pixelId} onChange={(e) => setForm({ ...form, pixelId: e.target.value })} placeholder="9876543210" />
            </label>
          </div>
          <button type="submit" className="pf-button b2b-submit" disabled={saving}>
            {saving ? "Vérification auprès de Meta…" : "Vérifier et enregistrer"}
          </button>
          <div className="b2b-meta-help">
            Où trouver ces valeurs :
            <ol>
              <li>Meta Business Suite &gt; Paramètres &gt; Utilisateurs système : générez un jeton avec <code>ads_read</code>, assignez-lui le compte publicitaire et le Pixel.</li>
              <li>ID du compte : Gestionnaire de publicités, en haut à gauche (sans <code>act_</code>).</li>
              <li>ID du Pixel : Events Manager &gt; Sources de données.</li>
            </ol>
          </div>
        </form>

        <div className="b2b-admin-card">
          <h2>
            <Send size={15} className="inline" /> Tester l’API Conversions
          </h2>
          <p className="b2b-meta-help">
            Dans Events Manager, ouvrez <strong>Tester les événements</strong>, copiez le code <code>TEST…</code> puis envoyez un
            événement serveur. Il doit apparaître en quelques secondes.
          </p>
          <div className="b2b-meta-test" style={{ marginTop: 12 }}>
            <label className="b2b-field">
              <span>Code de test</span>
              <input value={testCode} onChange={(e) => setTestCode(e.target.value)} placeholder="TEST12345" />
            </label>
            <button type="button" className="b2b-ghost-btn" disabled={!conn?.isActive || testing} onClick={() => void sendTest()}>
              {testing ? "Envoi…" : "Envoyer un événement test"}
            </button>
          </div>
          <h2 style={{ marginTop: 22 }}>Événements suivis</h2>
          <div className="b2b-meta-events">
            {EVENTS.map(([name, text]) => (
              <div key={name}>
                <strong>{name}</strong>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
