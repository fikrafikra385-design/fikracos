import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { StatsStrip } from "@/components/landing/stats-strip";
import { Audience } from "@/components/landing/audience";
import { Process } from "@/components/landing/process";
import { Catalog } from "@/components/landing/catalog";
import { WhatsAppDemo } from "@/components/landing/whatsapp-demo";
import { BrandWall } from "@/components/landing/brand-wall";
import { Faq } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { ProductDialog } from "@/components/landing/product-dialog";
import { catalogStats, deriveCategories, getBrands, getCatalog } from "@/lib/catalog";
import { brandOptions, filterCatalog } from "@/lib/catalog-query";
import { getT } from "@/lib/i18n/server";
import type { BrandItem, ProductB2B } from "@/lib/types";

export default async function HomePage() {
  const { t } = await getT();
  const [products, brands]: [ProductB2B[], BrandItem[]] = await Promise.all([
    getCatalog().catch((err): ProductB2B[] => {
      console.error("[paracos] catalogue indisponible :", err instanceof Error ? err.message : err);
      return [];
    }),
    getBrands().catch((): BrandItem[] => []),
  ]);

  // Only small derived data goes to the browser; the full list stays on the server.
  const categories = deriveCategories(products);
  const stats = catalogStats(products, brands);
  const firstPage = filterCatalog(products, {});
  const labs = brandOptions(products);

  // Hero label cycles through real references that have a photo, one per brand.
  const seenBrands = new Set<string>();
  const showcase = products
    .filter((p) => p.images.length && p.sku)
    .filter((p) => {
      const key = (p.brand ?? p.category_name).toUpperCase();
      if (seenBrands.has(key)) return false;
      seenBrands.add(key);
      return true;
    })
    .slice(0, 8)
    .map((p) => ({ id: p.id, name: p.name, sku: p.sku, brand: p.brand, category: p.category_name, image: p.images[0] }));
  const demoProduct = showcase[0] ?? products[0] ?? null;
  const fallbackBrands = labs
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 24)
    .map((b) => b.name);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Hero stats={stats} showcase={showcase} />
        <StatsStrip stats={stats} />
        <Audience />
        <Catalog initial={firstPage} totalProducts={products.length} categories={categories} brands={labs} />
        <Process />
        <WhatsAppDemo product={demoProduct ? { name: demoProduct.name, sku: demoProduct.sku } : null} />
        <BrandWall brands={brands} fallback={fallbackBrands} t={t} />
        <Faq />
      </main>
      <Footer />
      <ProductDialog />
    </div>
  );
}
