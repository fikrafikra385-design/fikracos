"use client";

import { useState } from "react";
import { INSTITUTION_LABELS, type InstitutionType } from "@/lib/types";
import { useApi } from "./use-api";

interface Stats {
  days: number;
  totalClicks: number;
  identifiedClicks: number;
  totalProfiles: number;
  newProfiles: number;
  topProducts: Array<{ product_id: string; name: string; sku: string; count: number }>;
  byInstitution: Record<string, number>;
  series: Array<{ day: string; count: number }>;
  recentLeads: Array<{
    id: string;
    product_name: string;
    product_sku: string;
    institution_type: InstitutionType | null;
    created_at: string;
    b2b_profiles: { nom: string; prenom: string; nom_etablissement: string | null; wilaya: string } | null;
  }>;
}

function Bars({ series }: { series: Stats["series"] }) {
  const max = Math.max(1, ...series.map((s) => s.count));
  const w = 100 / series.length;
  return (
    <svg className="b2b-admin-bars" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Clics WhatsApp par jour">
      {series.map((s, i) => {
        const h = (s.count / max) * 36;
        return (
          <rect key={s.day} x={i * w + w * 0.15} y={40 - h} width={w * 0.7} height={h} rx="0.4" fill="var(--brand)" opacity={s.count ? 0.85 : 0.12}>
            <title>{`${s.day} : ${s.count}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

export function StatsPanel() {
  const [days, setDays] = useState(30);
  const { data, error, loading } = useApi<Stats>(`/api/admin/stats?days=${days}`);
  const institutionMax = data ? Math.max(1, ...Object.values(data.byInstitution)) : 1;

  return (
    <section>
      <header className="b2b-admin-head">
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Période">
          <option value={7}>7 jours</option>
          <option value={30}>30 jours</option>
          <option value={90}>90 jours</option>
        </select>
      </header>

      {error && <p className="b2b-error">{error}</p>}
      {loading && !data && <p className="b2b-admin-loading">Chargement…</p>}

      {data && (
        <>
          <div className="b2b-kpis">
            <div>
              <span>Clics WhatsApp</span>
              <strong>{data.totalClicks.toLocaleString("fr-DZ")}</strong>
            </div>
            <div>
              <span>Dont comptes pro</span>
              <strong>{data.identifiedClicks.toLocaleString("fr-DZ")}</strong>
            </div>
            <div>
              <span>Inscriptions sur la période</span>
              <strong>{data.newProfiles.toLocaleString("fr-DZ")}</strong>
            </div>
            <div>
              <span>Comptes pro au total</span>
              <strong>{data.totalProfiles.toLocaleString("fr-DZ")}</strong>
            </div>
          </div>

          <div className="b2b-admin-card">
            <h2>Clics par jour</h2>
            <Bars series={data.series} />
          </div>

          <div className="b2b-admin-split">
            <div className="b2b-admin-card">
              <h2>Produits les plus demandés en gros</h2>
              {data.topProducts.length ? (
                <ol className="b2b-rank">
                  {data.topProducts.map((p) => (
                    <li key={p.product_id}>
                      <span>{p.name}</span>
                      <code>{p.sku}</code>
                      <strong>{p.count}</strong>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="b2b-muted">Aucune demande sur la période.</p>
              )}
            </div>
            <div className="b2b-admin-card">
              <h2>Répartition par profession</h2>
              <ul className="b2b-hbars">
                {Object.entries(data.byInstitution).map(([key, count]) => (
                  <li key={key}>
                    <span>{key === "ANONYME" ? "Visiteur sans compte" : INSTITUTION_LABELS[key as InstitutionType]}</span>
                    <div>
                      <i style={{ width: `${(count / institutionMax) * 100}%` }} />
                    </div>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="b2b-admin-card">
            <h2>Dernières demandes</h2>
            <div className="b2b-table-wrap">
              <table className="b2b-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Produit</th>
                    <th>Client</th>
                    <th>Profession</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLeads.map((l) => (
                    <tr key={l.id}>
                      <td data-label="Date">{new Date(l.created_at).toLocaleString("fr-DZ", { dateStyle: "short", timeStyle: "short" })}</td>
                      <td data-label="Produit">
                        {l.product_name} <code>{l.product_sku}</code>
                      </td>
                      <td data-label="Client">
                        {l.b2b_profiles
                          ? `${l.b2b_profiles.nom} ${l.b2b_profiles.prenom}${l.b2b_profiles.nom_etablissement ? ` · ${l.b2b_profiles.nom_etablissement}` : ""}`
                          : "Visiteur"}
                      </td>
                      <td data-label="Profession">{l.institution_type ? INSTITUTION_LABELS[l.institution_type] : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
