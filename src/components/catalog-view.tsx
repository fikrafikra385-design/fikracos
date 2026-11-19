"use client";

import { useState, useMemo } from "react";
import { ProductB2B, CategoryB2B, UserProfile } from "@/lib/types";
import { ProductCard } from "./product-card";
import { ProductModal } from "./product-modal";
import { Filter, Layers, CheckCircle } from "lucide-react";

interface CatalogViewProps {
  products: ProductB2B[];
  categories: CategoryB2B[];
  searchTerm?: string;
  userProfile?: UserProfile | null;
}

export function CatalogView({
  products,
  categories,
  searchTerm = "",
  userProfile,
}: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("cat_all");
  const [activeProduct, setActiveProduct] = useState<ProductB2B | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Category Filter
      if (selectedCategory !== "cat_all" && p.category_id !== selectedCategory) {
        return false;
      }
      // 2. Search Filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchName = p.name.toLowerCase().includes(term);
        const matchBrand = p.brand?.toLowerCase().includes(term);
        const matchSku = p.sku.toLowerCase().includes(term);
        const matchCat = p.category_name?.toLowerCase().includes(term);
        return matchName || matchBrand || matchSku || matchCat;
      }
      return true;
    });
  }, [products, selectedCategory, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Category Filter Pills */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? "bg-blue-700 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Counter */}
        <div className="text-xs text-slate-500 font-mono">
          {filteredProducts.length} référence{filteredProducts.length > 1 ? "s" : ""} disponible{filteredProducts.length > 1 ? "s" : ""}
        </div>
      </div>

      {/* Grid of Products */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              userProfile={userProfile}
              onOpenDetails={setActiveProduct}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Aucun produit ne correspond à votre sélection.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Essayez d'ajuster vos termes de recherche ou de sélectionner un autre rayon.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      <ProductModal
        product={activeProduct}
        userProfile={userProfile}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
