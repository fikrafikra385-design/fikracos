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
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState<"name" | "brand" | "category" | "recent">("name");
  const [bulkPack, setBulkPack] = useState("");
  const [page, setPage] = useState(0);

  const all = useMemo(() => data?.products ?? [], [data]);

  const categories = useMemo(() => {
    const map = new Map<string, { name: string; n: number }>();
    for (const p of all) {
      const cur = map.get(p.category_id);
      if (cur) cur.n += 1;
      else map.set(p.category_id, { name: p.category_name || "Sans catégorie", n: 1 });
    }
    return [...map.entries()].sort((a, b) => a[1].name.localeCompare(b[1].name, "fr"));
  }, [all]);

  const brands = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of all) {
      if (category && p.category_id !== category) continue;
      if (p.brand) map.set(p.brand, (map.get(p.brand) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], "fr"));
  }, [all, category]);

  const rows = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    const list = all.filter((p) => {
      if (filter === "visible" && !p.is_b2b_visible) return false;
      if (filter === "hidden" && p.is_b2b_visible) return false;
      if (filter === "nopack" && p.packaging) return false;
      if (category && p.category_id !== category) return false;
      if (brand && p.brand !== brand) return false;
      const hay = fold(`${p.name} ${p.brand ?? ""} ${p.sku} ${p.category_name ?? ""}`);
      return terms.every((t) => hay.includes(t));
    });
    const by = (get: (p: ProductB2B) => string) => (x: ProductB2B, y: ProductB2B) => get(x).localeCompare(get(y), "fr");
    if (sort === "name") list.sort(by((p) => p.name));
    if (sort === "brand") list.sort(by((p) => `${p.brand ?? ""} ${p.name}`));
    if (sort === "category") list.sort(by((p) => `${p.category_name ?? ""} ${p.name}`));
    return list;
  }, [all, q, filter, category, brand, sort]);

  const dirty = !!(q || category || brand || filter !== "all");
  const reset = () => {
    setQ("");
    setCategory("");
    setBrand("");
    setFilter("all");
    setPage(0);
  };
  const resetPage = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(0);
  };

  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));

  async function patch(ids: string[], body: { is_b2b_visible?: boolean; packaging?: string | null }) {
    try {
      for (let i = 0; i < ids.length; i += 500) {
        await api("/api/admin/products", { method: "PATCH", body: JSON.stringify({ ids: ids.slice(i, i + 500), ...body }) });
      }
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

      <div className="b2b-admin-toolbar is-wrap">
        <label className="b2b-catalog-search b2b-admin-search">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Nom, marque, SKU ou catégorie"
          />
        </label>
        <select
          value={category}
          onChange={(e) => {
            resetPage(setCategory)(e.target.value);
            setBrand("");
          }}
          aria-label="Catégorie"
        >
          <option value="">Toutes les catégories</option>
          {categories.map(([id, c]) => (
            <option key={id} value={id}>
              {c.name} ({c.n})
            </option>
          ))}
        </select>
        <select value={brand} onChange={(e) => resetPage(setBrand)(e.target.value)} aria-label="Marque">
          <option value="">Toutes les marques</option>
          {brands.map(([name, n]) => (
            <option key={name} value={name}>
              {name} ({n})
            </option>
          ))}
        </select>
        <select value={filter} onChange={(e) => resetPage(setFilter)(e.target.value as typeof filter)} aria-label="Visibilité">
          <option value="all">Tous les statuts</option>
          <option value="visible">Visibles</option>
          <option value="hidden">Masqués</option>
          <option value="nopack">Sans conditionnement</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Tri">
          <option value="name">Tri : nom</option>
          <option value="brand">Tri : marque</option>
          <option value="category">Tri : catégorie</option>
        </select>
        {dirty && (
          <button type="button" className="b2b-link-button" onClick={reset}>
            Réinitialiser
          </button>
        )}
      </div>

      {error && <p className="b2b-error">{error}</p>}
      {loading && !data && <p className="b2b-admin-loading">Chargement du catalogue…</p>}

      {data && (
        <div className="b2b-admin-card">
          <div className="b2b-bulk">
            <p className="b2b-muted">
              {rows.length} produit{rows.length > 1 ? "s" : ""} · {all.filter((p) => !p.is_b2b_visible).length} masqués au total
            </p>
            {rows.length > 0 && rows.length < all.length && (
              <div className="b2b-bulk-actions" role="group" aria-label={`Actions sur les ${rows.length} produits filtrés`}>
                <button type="button" onClick={() => void patch(rows.map((p) => p.id), { is_b2b_visible: true })}>
                  Afficher les {rows.length}
                </button>
                <button type="button" onClick={() => void patch(rows.map((p) => p.id), { is_b2b_visible: false })}>
                  Masquer les {rows.length}
                </button>
                <input
                  className="b2b-inline-input"
                  value={bulkPack}
                  onChange={(e) => setBulkPack(e.target.value)}
                  placeholder="Conditionnement pour tous"
                />
                <button
                  type="button"
                  disabled={!bulkPack.trim()}
                  onClick={() => {
                    void patch(rows.map((p) => p.id), { packaging: bulkPack.trim() });
                    setBulkPack("");
                  }}
                >
                  Appliquer
                </button>
              </div>
            )}
          </div>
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
