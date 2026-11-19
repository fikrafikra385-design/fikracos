"use client";

import type { ProductB2B, UserProfile } from "@/lib/types";
import { ProductCard } from "@/components/store/product-card";

interface BestSellersGridProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string | null;
  products: ProductB2B[];
  profile?: UserProfile | null;
}

export function BestSellersGrid({
  id = "meilleures-ventes",
  eyebrow = "LES PLUS COMMANDÉS EN OFFICINE",
  title = "Références Phares de Gros",
  subtitle = "Les produits à plus forte rotation commandés par nos officines et cliniques partenaires.",
  products,
  profile,
}: BestSellersGridProps) {
  if (!products || products.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-24 border-t border-[#073570]/10 bg-[#f8f9fb] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="pf-eyebrow">
              <span />
              {eyebrow}
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-serif text-[#073570] tracking-tight">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map((product, idx) => (
            <div key={product.id} className="relative">
              <span className="absolute -top-3 -left-2 z-10 size-7 rounded-full bg-[#073570] text-white text-[11px] font-bold flex items-center justify-center shadow-md">
                0{idx + 1}
              </span>
              <ProductCard
                product={product}
                index={idx}
                profile={profile}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
