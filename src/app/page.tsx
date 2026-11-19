"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/store/header";
import { Hero } from "@/components/store/hero";
import { NewArrivals } from "@/components/store/new-arrivals";
import { ProductGrid } from "@/components/store/product-grid";
import { BestSellersGrid } from "@/components/store/bestsellers-grid";
import { BrandWall } from "@/components/store/brand-wall";
import { Footer } from "@/components/store/footer";
import { ProductDetailDialog } from "@/components/store/product-detail-dialog";
import { INITIAL_PRODUCTS, CATEGORIES, PARTNER_BRANDS } from "@/lib/data/catalog";
import type { UserProfile, ProductB2B } from "@/lib/types";

export default function HomePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [products, setProducts] = useState<ProductB2B[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("paracos_user_profile");
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch {}
  }, []);

  // Split into featured segments
  const newArrivals = products.slice(0, 4);
  const bestSellers = products.slice(2, 6);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fb]">
      {/* 1. Header with announcement bar, search, language toggle, and pro account */}
      <Header />

      <main className="flex-1">
        {/* 2. Hero with CareSculpture animation, drawn underline and 4-column service strip */}
        <Hero />

        {/* 3. New Arrivals (Nouveautés & rentrées de gros) */}
        <NewArrivals
          id="nouveautes"
          eyebrow="NOUVEAUTÉS & RENTRÉES DE GROS"
          title="Derniers Arrivages Laboratoires"
          subtitle="Lots récents et références certifiées disponibles pour approvisionnement immédiat."
          products={newArrivals}
          profile={profile}
        />

        {/* 4. Main B2B Product Grid with search and category filtering */}
        <ProductGrid
          initialProducts={products}
          categories={CATEGORIES}
          profile={profile}
        />

        {/* 5. Best Sellers (Références Phares de Gros) */}
        <BestSellersGrid
          id="meilleures-ventes"
          eyebrow="LES PLUS COMMANDÉS EN OFFICINE"
          title="Références Phares de Gros"
          subtitle="Les produits à plus forte rotation commandés par nos officines et cliniques partenaires."
          products={bestSellers}
          profile={profile}
        />

        {/* 6. Partner Laboratory Wall */}
        <BrandWall
          id="marques"
          eyebrow="LABORATOIRES & FABRICANTS"
          title="Nos Laboratoires Partenaires"
          subtitle="Les plus grandes marques dermocosmétiques et parapharmaceutiques distribuées en gros."
          brands={PARTNER_BRANDS}
        />
      </main>

      {/* 7. Footer with Wholesale Philosophy, Hotline, Contacts and Links */}
      <Footer />

      {/* 8. Global B2B Product Detail Modal */}
      <ProductDetailDialog products={products} />
    </div>
  );
}
