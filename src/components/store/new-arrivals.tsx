"use client";

import type { ProductB2B, UserProfile } from "@/lib/types";
import { ProductCard } from "@/components/store/product-card";

interface NewArrivalsProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string | null;
  products: ProductB2B[];
  profile?: UserProfile | null;
}

export function NewArrivals({
  id = "nouveautes",
  eyebrow = "NOUVEAUTÉS & RENTRÉES DE GROS",
  title = "Derniers Arrivages Laboratoires",
  subtitle = "Lots récents et références certifiées disponibles pour approvisionnement immédiat.",
  products,
  profile,
}: NewArrivalsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-24 border-b border-[#073570]/10 bg-white py-16 sm:py-20">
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
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              profile={profile}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
