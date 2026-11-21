import type { ProductB2B } from "./types";

export interface CatalogQuery {
  q?: string;
  category?: string | null;
  brand?: string | null;
  onlyNew?: boolean;
  offset?: number;
  limit?: number;
}

export interface CatalogPage {
  items: ProductB2B[];
  total: number;
  offset: number;
}

export const CATALOG_PAGE_SIZE = 24;

export function fold(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** FR-01 filter: category, laboratory, novelty, and every search term in name/brand/SKU/barcode/category. */
export function filterCatalog(products: ProductB2B[], query: CatalogQuery): CatalogPage {
  const terms = fold(query.q?.trim() ?? "").split(/\s+/).filter(Boolean);
  const brand = query.brand?.trim().toUpperCase() || null;
  const matched = products.filter((p) => {
    if (query.category && p.category_slug !== query.category) return false;
    if (brand && p.brand?.trim().toUpperCase() !== brand) return false;
    if (query.onlyNew && !p.is_new) return false;
    if (!terms.length) return true;
    const hay = fold([p.name, p.brand, p.sku, p.barcode, p.category_name].filter(Boolean).join(" "));
    return terms.every((t) => hay.includes(t));
  });
  const offset = Math.max(0, query.offset ?? 0);
  const limit = Math.min(Math.max(1, query.limit ?? CATALOG_PAGE_SIZE), 96);
  return { items: matched.slice(offset, offset + limit), total: matched.length, offset };
}

/** Distinct laboratories with product counts, most stocked first. */
export function brandOptions(products: ProductB2B[]) {
  const counts = new Map<string, { name: string; count: number }>();
  for (const p of products) {
    const name = p.brand?.trim();
    if (!name) continue;
    const key = name.toUpperCase();
    const entry = counts.get(key) ?? { name, count: 0 };
    entry.count += 1;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => a.name.localeCompare(b.name, "fr"));
}
