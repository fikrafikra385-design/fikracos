"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban, CheckCircle2, FlaskConical, Pencil, Search, UserPlus } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { INSTITUTION_LABELS, INSTITUTION_TYPES, type InstitutionType, type UserProfile } from "@/lib/types";
import { WILAYAS, wilayaLabel } from "@/lib/data/wilayas";
import { formatInstitution } from "@/lib/whatsapp";
import { api, useApi } from "./use-api";

type Draft = {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  telephone: string;
  institution_type: InstitutionType;
  institution_other_details: string;
  nom_etablissement: string;
  wilaya: string;
  commune: string;
  is_active: boolean;
};

const EMPTY: Draft = {
  email: "",
  password: "",
  nom: "",
  prenom: "",
  telephone: "",
  institution_type: "PHARMACIE",
  institution_other_details: "",
  nom_etablissement: "",
  wilaya: "",
  commune: "",
  is_active: true,
};

const TEST_ACCOUNTS: Array<Partial<Draft>> = [
  { institution_type: "PHARMACIE", nom: "Benali", prenom: "Karim", nom_etablissement: "Pharmacie El Amel (test)", wilaya: "16 - Alger", commune: "Bab Ezzouar", telephone: "0550000001" },
  { institution_type: "MEDECIN", nom: "Haddad", prenom: "Samira", nom_etablissement: "Cabinet Dr Haddad (test)", wilaya: "31 - Oran", commune: "Es Senia", telephone: "0550000002" },
  { institution_type: "LABORATOIRE", nom: "Messaoudi", prenom: "Yacine", nom_etablissement: "Laboratoire Atlas (test)", wilaya: "25 - Constantine", commune: "El Khroub", telephone: "0550000003" },
];

function testPreset(): Partial<Draft> {
  const base = TEST_ACCOUNTS[Math.floor(Math.random() * TEST_ACCOUNTS.length)];
  const id = Math.random().toString(36).slice(2, 6);
  const pw = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
  return { ...base, email: `test.${id}@fikracos.dz`, password: `${pw}A1`, is_active: true };
}

function toDraft(u: UserProfile): Draft {
  return {
    email: u.email,
    password: "",
    nom: u.nom,
    prenom: u.prenom,
    telephone: u.telephone,
    institution_type: u.institution_type,
    institution_other_details: u.institution_other_details ?? "",
    nom_etablissement: u.nom_etablissement ?? "",
    wilaya: u.wilaya,
    commune: u.commune ?? "",
    is_active: u.is_active,
  };
}

function UserEditor({
  user,
  preset,
  open,
  onClose,
  onSaved,
}: {
  user: UserProfile | null;
  preset?: Partial<Draft>;
  open: boolean;
  onClose: () => void;
  onSaved: (u: UserProfile) => void;
}) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(user ? toDraft(user) : { ...EMPTY, ...preset });
    setError(null);
  }, [user, preset, open]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<Draft> = { ...draft };
      if (!payload.password) delete payload.password;
      if (user && payload.email === user.email) delete payload.email;
      const res = user
        ? await api<{ user: UserProfile }>(`/api/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify(payload) })
        : await api<{ user: UserProfile }>("/api/admin/users", { method: "POST", body: JSON.stringify(payload) });
      if (user) toast.success("Client mis à jour");
      else toast.success("Compte client créé", { description: `${draft.email} · mot de passe : ${draft.password}`, duration: 20000 });
      onSaved(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogTitle>{user ? `Modifier ${user.prenom} ${user.nom}` : "Nouveau compte professionnel"}</DialogTitle>
        <form onSubmit={save} className="b2b-form" noValidate>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Type d’institution</span>
              <select value={draft.institution_type} onChange={(e) => set("institution_type", e.target.value as InstitutionType)}>
                {INSTITUTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {INSTITUTION_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
            {draft.institution_type === "AUTRE" ? (
              <label className="b2b-field">
                <span>Précision *</span>
                <input value={draft.institution_other_details} onChange={(e) => set("institution_other_details", e.target.value)} />
              </label>
            ) : (
              <label className="b2b-field">
                <span>Établissement</span>
                <input value={draft.nom_etablissement} onChange={(e) => set("nom_etablissement", e.target.value)} />
              </label>
            )}
          </div>
          {draft.institution_type === "AUTRE" && (
            <label className="b2b-field">
              <span>Établissement</span>
              <input value={draft.nom_etablissement} onChange={(e) => set("nom_etablissement", e.target.value)} />
            </label>
          )}
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Nom</span>
              <input value={draft.nom} onChange={(e) => set("nom", e.target.value)} />
            </label>
            <label className="b2b-field">
              <span>Prénom</span>
              <input value={draft.prenom} onChange={(e) => set("prenom", e.target.value)} />
            </label>
          </div>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Email</span>
              <input type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} />
            </label>
            <label className="b2b-field">
              <span>Téléphone</span>
              <input type="tel" value={draft.telephone} onChange={(e) => set("telephone", e.target.value)} />
            </label>
          </div>
          <div className="b2b-grid-2">
            <label className="b2b-field">
              <span>Wilaya</span>
              <select value={draft.wilaya} onChange={(e) => set("wilaya", e.target.value)}>
                <option value="">Choisir…</option>
                {draft.wilaya && !WILAYAS.some((w) => wilayaLabel(w) === draft.wilaya) && (
                  <option value={draft.wilaya}>{draft.wilaya}</option>
                )}
                {WILAYAS.map((w) => (
                  <option key={w.code} value={wilayaLabel(w)}>
                    {wilayaLabel(w)}
                  </option>
                ))}
              </select>
            </label>
            <label className="b2b-field">
              <span>{user ? "Réinitialiser le mot de passe" : "Mot de passe initial *"}</span>
              <input
                type="text"
                autoComplete="off"
                value={draft.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder={user ? "Laisser vide pour conserver" : "8 caractères minimum"}
              />
            </label>
          </div>
          <label className="b2b-toggle">
            <input type="checkbox" checked={draft.is_active} onChange={(e) => set("is_active", e.target.checked)} />
            <span aria-hidden="true" />
            Compte actif
          </label>
          {error && <p className="b2b-error">{error}</p>}
          <button type="submit" className="pf-button b2b-submit" disabled={saving}>
            {saving ? "Enregistrement…" : user ? "Enregistrer les modifications" : "Créer le compte"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function UsersPanel() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const { data, error, loading, setData } = useApi<{ users: UserProfile[] }>(
    `/api/admin/users${search ? `?q=${encodeURIComponent(search)}` : ""}`,
  );
  const [editing, setEditing] = useState<UserProfile | null>(null);
  const [creating, setCreating] = useState(false);
  const [preset, setPreset] = useState<Partial<Draft> | undefined>();
  const [type, setType] = useState("");
  const [status, setStatus] = useState<"" | "active" | "suspended" | "unconfirmed">("");
  const [wilaya, setWilaya] = useState("");

  const all = data?.users ?? [];
  const wilayas = [...new Set(all.map((u) => u.wilaya).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const users = all.filter((u) => {
    if (type && u.institution_type !== type) return false;
    if (wilaya && u.wilaya !== wilaya) return false;
    if (status === "suspended") return !u.is_active;
    if (status === "active") return u.is_active && u.is_email_confirmed;
    if (status === "unconfirmed") return u.is_active && !u.is_email_confirmed;
    return true;
  });
  const dirty = !!(type || status || wilaya || q);

  useEffect(() => {
    const id = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(id);
  }, [q]);

  function upsert(u: UserProfile) {
    setData((d) => {
      const users = d?.users ?? [];
      const exists = users.some((x) => x.id === u.id);
      return { users: exists ? users.map((x) => (x.id === u.id ? u : x)) : [u, ...users] };
    });
  }

  async function toggleActive(u: UserProfile) {
    try {
      const res = await api<{ user: UserProfile }>(`/api/admin/users/${u.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      upsert(res.user);
      toast.success(res.user.is_active ? "Compte réactivé" : "Compte suspendu");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  }

  return (
    <section>
      <header className="b2b-admin-head">
        <button
          type="button"
          className="b2b-ghost-button"
          onClick={() => {
            setPreset(testPreset());
            setCreating(true);
          }}
        >
          <FlaskConical size={16} /> Compte de test
        </button>
        <button
          type="button"
          className="pf-button"
          onClick={() => {
            setPreset(undefined);
            setCreating(true);
          }}
        >
          <UserPlus size={16} /> Nouveau client
        </button>
      </header>

      <div className="b2b-admin-toolbar is-wrap">
        <label className="b2b-catalog-search b2b-admin-search">
          <Search size={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, email, téléphone, établissement, wilaya" />
        </label>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type d’institution">
          <option value="">Toutes les institutions</option>
          {INSTITUTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {INSTITUTION_LABELS[t]} ({all.filter((u) => u.institution_type === t).length})
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Statut">
          <option value="">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="suspended">Suspendus ({all.filter((u) => !u.is_active).length})</option>
          <option value="unconfirmed">Email non confirmé</option>
        </select>
        <select value={wilaya} onChange={(e) => setWilaya(e.target.value)} aria-label="Wilaya">
          <option value="">Toutes les wilayas</option>
          {wilayas.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
        {dirty && (
          <button
            type="button"
            className="b2b-link-button"
            onClick={() => {
              setQ("");
              setType("");
              setStatus("");
              setWilaya("");
            }}
          >
            Réinitialiser
          </button>
        )}
      </div>

      {error && <p className="b2b-error">{error}</p>}
      {loading && !data && <p className="b2b-admin-loading">Chargement…</p>}

      {data && (
        <div className="b2b-admin-card">
          <p className="b2b-muted">
            {users.length} client{users.length > 1 ? "s" : ""}
            {users.length !== all.length ? ` sur ${all.length}` : ""}
          </p>
          <div className="b2b-table-wrap">
            <table className="b2b-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Institution</th>
                  <th>Contact</th>
                  <th>Wilaya</th>
                  <th>Statut</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className={u.is_active ? "" : "is-muted"}>
                    <td data-label="Client">
                      <strong>
                        {u.nom} {u.prenom}
                      </strong>
                      <small>{u.nom_etablissement}</small>
                    </td>
                    <td data-label="Institution">{formatInstitution(u)}</td>
                    <td data-label="Contact">
                      {u.email}
                      <small>{u.telephone}</small>
                    </td>
                    <td data-label="Wilaya">{u.wilaya}</td>
                    <td data-label="Statut">
                      {!u.is_active ? (
                        <span className="b2b-pill is-red">Suspendu</span>
                      ) : u.is_email_confirmed ? (
                        <span className="b2b-pill is-green">Actif</span>
                      ) : (
                        <span className="b2b-pill is-amber">Email non confirmé</span>
                      )}
                    </td>
                    <td className="b2b-row-actions">
                      <button type="button" onClick={() => setEditing(u)} aria-label="Modifier">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleActive(u)}
                        aria-label={u.is_active ? "Suspendre" : "Réactiver"}
                        title={u.is_active ? "Suspendre" : "Réactiver"}
                      >
                        {u.is_active ? <Ban size={15} /> : <CheckCircle2 size={15} />}
                      </button>
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr>
                    <td colSpan={6} className="b2b-muted">
                      Aucun client.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UserEditor
        user={editing}
        preset={preset}
        open={creating || !!editing}
        onClose={() => {
          setEditing(null);
          setCreating(false);
        }}
        onSaved={upsert}
      />
    </section>
  );
}
