"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { api, useApi } from "./use-api";

interface SyncLog {
  id: string;
  sync_type: "WEBHOOK_REALTIME" | "MANUAL_FULL";
  status: "SUCCESS" | "FAILED" | "PARTIAL";
  items_processed: number;
  items_created: number;
  items_updated: number;
  items_deactivated: number;
  error_message: string | null;
  created_at: string;
}

export function SyncPanel() {
  const { data, error, reload } = useApi<{ logs: SyncLog[] }>("/api/admin/sync");
  const [running, setRunning] = useState(false);

  async function run() {
    setRunning(true);
    try {
      await api("/api/admin/sync", { method: "POST" });
      toast.success("Catalogue réconcilié avec ParaFikra");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section>
      <header className="b2b-admin-head">
        <button type="button" className="pf-button" onClick={() => void run()} disabled={running}>
          <RefreshCw size={16} className={running ? "animate-spin" : ""} /> {running ? "Réconciliation…" : "Réconcilier maintenant"}
        </button>
      </header>

      {error && <p className="b2b-error">{error}</p>}

      <div className="b2b-admin-card">
        <h2>Journal (sync_logs)</h2>
        <div className="b2b-table-wrap">
          <table className="b2b-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Traités</th>
                <th>Créés</th>
                <th>Mis à jour</th>
                <th>Désactivés</th>
              </tr>
            </thead>
            <tbody>
              {(data?.logs ?? []).map((log) => (
                <tr key={log.id}>
                  <td data-label="Date">{new Date(log.created_at).toLocaleString("fr-DZ", { dateStyle: "short", timeStyle: "medium" })}</td>
                  <td data-label="Type">{log.sync_type === "MANUAL_FULL" ? "Manuelle" : "Webhook"}</td>
                  <td data-label="Statut">
                    <span className={`b2b-pill ${log.status === "SUCCESS" ? "is-green" : log.status === "FAILED" ? "is-red" : "is-amber"}`}>
                      {log.status}
                    </span>
                    {log.error_message && <small>{log.error_message}</small>}
                  </td>
                  <td data-label="Traités">{log.items_processed}</td>
                  <td data-label="Créés">{log.items_created}</td>
                  <td data-label="Mis à jour">{log.items_updated}</td>
                  <td data-label="Désactivés">{log.items_deactivated}</td>
                </tr>
              ))}
              {data && !data.logs.length && (
                <tr>
                  <td colSpan={7} className="b2b-muted">
                    Aucune synchronisation enregistrée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
