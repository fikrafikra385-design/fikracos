"use client";

import { useState, useMemo } from "react";
import { Search, PackageSearch, Filter, X } from "lucide-react";
import type { ProductB2B, CategoryB2B, UserProfile } from "@/lib/types";
import { ProductCard } from "@/components/store/product-card";
import { useUI } from "@/lib/store/ui";

interface ProductGridProps {
  initialProducts: ProductB2B[];
  categories: CategoryB2B[];
  profile?: UserProfile | null;
}

export function ProductGrid({ initialProducts, categories, profile }: ProductGridProps) {
  const { searchQuery, setSearchQuery, activeCategory, setActiveCategory } = useUI();
  const [selectedPackaging, setSelectedPackaging] = useState<string>("all");

  // Filter products based on search, category, and packaging
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      // 1. Category filter
      if (activeCategory && activeCategory !== "tous" && activeCategory !== "cat_all") {
        if (product.category_id !== activeCategory && product.category_name?.toLowerCase() !== activeCategory.toLowerCase()) {
          return false;
        }
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = product.name.toLowerCase().includes(q);
        const matchSku = product.sku.toLowerCase().includes(q);
        const matchBrand = (product.brand || "").toLowerCase().includes(q);
        const matchDesc = product.description.toLowerCase().includes(q);
        if (!matchName && !matchSku && !matchBrand && !matchDesc) {
          return false;
        }
      }

      return true;
    });
  }, [initialProducts, activeCategory, searchQuery]);

  return (
    <section id="boutique" className="scroll-mt-24 py-16 bg-[#f8f9fb]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        
        {/* Catalog Heading */}
        <div className="pf-catalog-heading">
          <div>
            <span className="pf-eyebrow">
              <span /> CATALOGUE B2B RÉSERVÉ AUX PROFESSIONNELS
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-[#073570] tracking-tight mt-2">
              À chaque officine, ses références.
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Consultez le catalogue parapharmaceutique de gros sans prix public. 
            Commandes et cotations directes par carton via WhatsApp.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-6 border-b border-[#073570]/10">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive =
                (!activeCategory && (cat.slug === "tous" || cat.id === "cat_all")) ||
                activeCategory === cat.id ||
                activeCategory === cat.slug;

              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug === "tous" ? null : cat.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#073570] text-white shadow-xs"
                      : "bg-white text-muted-foreground border border-border/80 hover:border-[#073570]/30 hover:text-foreground"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer par nom, marque, SKU…"
              className="h-9 w-full rounded-full border border-border/80 bg-white pl-9 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none focus:ring-1 focus:ring-[#073570]/20 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Active Filters & Counter */}
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Affichage de <strong className="text-foreground">{filteredProducts.length}</strong> référence{filteredProducts.length > 1 ? "s" : ""} de gros
          </span>

          {(activeCategory || searchQuery) && (
            <button
              onClick={() => {
                setActiveCategory(null);
                setSearchQuery("");
              }}
              className="text-[#073570] hover:underline flex items-center gap-1 font-medium"
            >
              <X className="size-3" /> Réinitialiser les filtres
            </button>
          )}
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                profile={profile}
              />
            ))}
          </div>
        ) : (
          <div className="my-16 flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-dashed border-[#073570]/20 max-w-lg mx-auto">
            <div className="p-3 bg-[#073570]/5 rounded-full text-[#073570] mb-3">
              <PackageSearch className="size-8" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              Aucune référence trouvée
            </h3>
            <p className="mt-1 text-xs text-muted-foreground max-w-xs">
              Aucun produit de gros ne correspond à votre recherche &laquo; {searchQuery} &raquo;.
            </p>
            <button
              onClick={() => {
                setActiveCategory(null);
                setSearchQuery("");
              }}
              className="mt-4 rounded-lg bg-[#073570] px-4 py-2 text-xs font-semibold text-white hover:bg-[#154687] transition-colors"
            >
              Voir tout le catalogue
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
