"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useUI } from "@/lib/store/ui";
import { trackMetaEvent } from "@/lib/meta/pixel";
import { CATALOG_PAGE_SIZE, type CatalogPage } from "@/lib/catalog-query";
import type { CategoryB2B, ProductB2B } from "@/lib/types";
import { ProductCard } from "./product-card";
import { SectionHeading } from "./section-heading";
import { useI18n } from "@/components/i18n-provider";

/**
 * FR-01: instant filter by category and text (name, laboratory, SKU). Filtering runs on the server over the cached catalog; the browser
 * only ever holds the pages it has displayed.
 */
export function Catalog({
  initial,
  totalProducts,
  categories,
}: {
  initial: CatalogPage;
  totalProducts: number;
  categories: CategoryB2B[];
}) {
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const query = useUI((s) => s.searchQuery);
  const setQuery = useUI((s) => s.setSearchQuery);
  const category = useUI((s) => s.activeCategory);
  const setCategory = useUI((s) => s.setActiveCategory);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [items, setItems] = useState<ProductB2B[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstRun = useRef(true);
  const lastTracked = useRef("");
  const request = useRef<AbortController | null>(null);

  const params = (offset: number) => {
    const p = new URLSearchParams({ offset: String(offset), limit: String(CATALOG_PAGE_SIZE) });
    if (query.trim()) p.set("q", query.trim());
    if (category) p.set("category", category);
    if (onlyNew) p.set("new", "1");
    return p.toString();
  };

  async function load(offset: number) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/catalog?${params(offset)}`, { signal: controller.signal });
      const page = (await res.json()) as CatalogPage & { error?: string };
      if (!res.ok) throw new Error(t("cat.unavailable"));
      setItems((prev) => (offset === 0 ? page.items : [...prev, ...page.items]));
      setTotal(page.total);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError((err as Error).message);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }

  // Refetch from the first page whenever a filter changes (debounced for typing).
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const id = setTimeout(() => void load(0), 220);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, category, onlyNew]);

  // FR-06 Search event, debounced so typing produces one event.
  useEffect(() => {
    const term = query.trim();
    if (term.length < 3 || term === lastTracked.current) return;
    const id = setTimeout(() => {
      lastTracked.current = term;
      trackMetaEvent("Search", { search_string: term });
    }, 1200);
    return () => clearTimeout(id);
  }, [query]);

  // Custom ViewCategory event (as on ParaFikra) when a professional opens a category.
  useEffect(() => {
    if (!category) return;
    const c = categories.find((x) => x.slug === category);
    if (c) trackMetaEvent("ViewCategory", { category_id: c.id, content_name: c.name, content_category: c.name, content_type: "product_group" });
  }, [category, categories]);

  const activeCount = Number(Boolean(category)) + Number(onlyNew);
  const filtersActive = Boolean(query || category || onlyNew);

  return (
    <section id="catalogue" className="b2b-section b2b-catalog">
      <div className="b2b-container">
        <div className="b2b-catalog-head">
          <SectionHeading
            eyebrow={t("cat.eyebrow")}
            title={t("cat.title")}
            accent={t("cat.accent")}
            lead={t("cat.lead")}
          />
          <label className="b2b-catalog-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("cat.searchPlaceholder")}
              aria-label={t("cat.searchAria")}
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label={t("cat.clear")}>
                <X size={15} />
              </button>
            )}
          </label>
        </div>

        <div className="b2b-filters" role="toolbar" aria-label={t("cat.filtersAria")}>
          <div className="b2b-chips is-desktop">
            <button type="button" className={!category ? "is-active" : ""} onClick={() => setCategory(null)}>
              {t("cat.all")} <span>{totalProducts.toLocaleString("fr-DZ")}</span>
            </button>
            {categories.map((c) => (
              <button
                type="button"
                key={c.id}
                className={category === c.slug ? "is-active" : ""}
                onClick={() => setCategory(category === c.slug ? null : c.slug)}
              >
                {c.name} <span>{c.product_count.toLocaleString("fr-DZ")}</span>
              </button>
            ))}
          </div>
          <div className="b2b-filter-side is-desktop">
            <label className="b2b-toggle">
              <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
              <span aria-hidden="true" />
              {t("cat.new")}
            </label>
          </div>
          <button
            type="button"
            className={`b2b-filter-button ${activeCount ? "is-on" : ""}`}
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <SlidersHorizontal size={14} />
            {t("cat.filters")}
            {activeCount ? ` (${activeCount})` : ""}
          </button>
        </div>

        {filtersOpen && (
          <div className="b2b-filter-panel">
            <div className="b2b-filter-panel-head">
              <div>
                <h3>{t("cat.refine")}</h3>
              </div>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory(null);
                    setOnlyNew(false);
                  }}
                >
                  <X size={13} /> {t("cat.clearFilters")}
                </button>
              )}
            </div>
            <h4>{t("cat.categories")}</h4>
            <div className="b2b-filter-wrap">
              <button type="button" className={!category ? "is-active" : ""} onClick={() => setCategory(null)}>
                {t("cat.all")}
              </button>
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={category === c.slug ? "is-active" : ""}
                  onClick={() => setCategory(category === c.slug ? null : c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <label className="b2b-toggle">
              <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
              <span aria-hidden="true" />
              {t("cat.new")}
            </label>
          </div>
        )}

        <p className={`b2b-results ${loading ? "is-loading" : ""}`} aria-live="polite">
          {t(total > 1 ? "cat.resultMany" : "cat.resultOne", { n: total.toLocaleString("fr-DZ") })}
          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory(null);
                setOnlyNew(false);
              }}
            >
              {t("cat.reset")}
            </button>
          )}
        </p>

        {error && <p className="b2b-error">{error}</p>}

        {items.length ? (
          <div className={`b2b-grid ${loading ? "is-loading" : ""}`}>
            <AnimatePresence initial={false}>
              {items.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: reduce ? 0 : Math.min((i % CATALOG_PAGE_SIZE) * 0.02, 0.2) }}
                >
                  <ProductCard product={p} priority={i < 4} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          !loading && (
            <div className="b2b-empty">
              <svg viewBox="0 0 120 90" fill="none" stroke="var(--brand)" strokeWidth="1.3" aria-hidden="true">
                <path d="M60 14 98 32 60 50 22 32Z" strokeOpacity=".6" />
                <path d="M22 32v30l38 18V50M98 32v30L60 80" strokeOpacity=".6" />
                <path d="M44 24l38 18" strokeOpacity=".3" />
              </svg>
              <h3>{t("cat.emptyTitle")}</h3>
              <p>{t("cat.emptyText")}</p>
            </div>
          )
        )}

        {items.length < total && (
          <div className="b2b-more">
            <button type="button" className="pf-text-link" disabled={loading} onClick={() => void load(items.length)}>
              {loading ? t("cat.loading") : t("cat.more", { n: Math.min(CATALOG_PAGE_SIZE, total - items.length) })}
            </button>
            <span>
              {items.length.toLocaleString("fr-DZ")} / {total.toLocaleString("fr-DZ")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
