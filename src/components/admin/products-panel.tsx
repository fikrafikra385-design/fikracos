"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Search } from "lucide-react";
import type { ProductB2B } from "@/lib/types";
import { api, useApi } from "./use-api";

const PAGE = 50;

function fold(v: string) {
  return v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Controls what the B2B storefront exposes. Product content itself is edited in ParaFikra Admin. */
export function ProductsPanel() {
  const { data, error, loading, setData } = useApi<{ products: ProductB2B[] }>("/api/admin/products");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "visible" | "hidden" | "nopack">("all");
  const [page, setPage] = useState(0);

  const rows = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    return (data?.products ?? []).filter((p) => {
      if (filter === "visible" && !p.is_b2b_visible) return false;
      if (filter === "hidden" && p.is_b2b_visible) return false;
      if (filter === "nopack" && p.packaging) return false;
      const hay = fold(`${p.name} ${p.brand ?? ""} ${p.sku}`);
      return terms.every((t) => hay.includes(t));
    });
  }, [data, q, filter]);

  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));

  async function patch(ids: string[], body: { is_b2b_visible?: boolean; packaging?: string | null }) {
    try {
      await api("/api/admin/products", { method: "PATCH", body: JSON.stringify({ ids, ...body }) });
      setData((d) =>
        d
          ? {
              products: d.products.map((p) =>
                ids.includes(p.id)
                  ? {
                      ...p,
                      ...(body.is_b2b_visible !== undefined ? { is_b2b_visible: body.is_b2b_visible } : {}),
                      ...(body.packaging !== undefined ? { packaging: body.packaging || null } : {}),
                    }
                  : p,
              ),
            }
          : d,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  }

  return (
    <section>
      <header className="b2b-admin-head">
        </header>

      <div className="b2b-admin-toolbar">
        <label className="b2b-catalog-search b2b-admin-search">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Nom, marque ou SKU"
          />
        </label>
        <select
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value as typeof filter);
            setPage(0);
          }}
          aria-label="Filtre"
        >
          <option value="all">Tous</option>
          <option value="visible">Visibles</option>
          <option value="hidden">Masqués</option>
          <option value="nopack">Sans conditionnement</option>
        </select>
      </div>

      {error && <p className="b2b-error">{error}</p>}
      {loading && !data && <p className="b2b-admin-loading">Chargement du catalogue…</p>}

      {data && (
        <div className="b2b-admin-card">
          <p className="b2b-muted">
            {rows.length} produits · {data.products.filter((p) => !p.is_b2b_visible).length} masqués
          </p>
          <div className="b2b-table-wrap">
            <table className="b2b-table">
              <thead>
                <tr>
                  <th aria-label="Image" />
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Conditionnement de gros</th>
                  <th>Visible</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((p) => (
                  <tr key={p.id} className={p.is_b2b_visible ? "" : "is-muted"}>
                    <td className="b2b-thumb">
                      {p.images[0] && <Image src={p.images[0]} alt="" width={40} height={40} />}
                    </td>
                    <td data-label="Produit">
                      <strong>{p.name}</strong>
                      <small>
                        {p.brand} · <code>{p.sku}</code>
                      </small>
                    </td>
                    <td data-label="Catégorie">{p.category_name}</td>
                    <td data-label="Conditionnement de gros">
                      <input
                        className="b2b-inline-input"
                        defaultValue={p.packaging ?? ""}
                        placeholder="ex. Carton de 24 flacons"
                        onBlur={(e) => {
                          const value = e.target.value.trim();
                          if (value !== (p.packaging ?? "")) void patch([p.id], { packaging: value || null });
                        }}
                      />
                    </td>
                    <td data-label="Visible">
                      <button
                        type="button"
                        className={`b2b-visibility ${p.is_b2b_visible ? "is-on" : ""}`}
                        onClick={() => void patch([p.id], { is_b2b_visible: !p.is_b2b_visible })}
                        aria-label={p.is_b2b_visible ? "Masquer sur Fikracos" : "Afficher sur Fikracos"}
                      >
                        {p.is_b2b_visible ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="b2b-pager">
              <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Précédent
              </button>
              <span>
                {page + 1} / {pages}
              </span>
              <button type="button" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>
                Suivant
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
