import "server-only";
import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/server";
import type { B2BSettings, BrandItem, CatalogStats, CategoryB2B, ProductB2B } from "@/lib/types";

export const CATALOG_TAG = "paracos-catalog";
export const SETTINGS_TAG = "paracos-settings";

/**
 * Columns read from the `b2b_products` view. The view itself has no price,
 * cost, stock or lot column, so nothing here can leak them even by mistake.
 */
const PRODUCT_COLUMNS =
  "id,parafikra_original_id,name,slug,brand,description,long_description,ingredients,usage,sku,barcode,images,category_id,category_name,category_slug,packaging,is_new,is_bestseller,prescription_required,is_b2b_visible,created_at";

function publicClient(): SupabaseClient | null {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function adminOrNull(): SupabaseClient | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

function normalizeImages(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((url): url is string => typeof url === "string" && url.startsWith("http"));
}

function toProduct(row: Record<string, unknown>): ProductB2B {
  return {
    id: String(row.id),
    parafikra_original_id: String(row.parafikra_original_id),
    name: String(row.name ?? "").trim(),
    slug: String(row.slug ?? ""),
    brand: (row.brand as string | null) ?? null,
    description: String(row.description ?? ""),
    long_description: (row.long_description as string | null) ?? null,
    ingredients: (row.ingredients as string | null) ?? null,
    usage: (row.usage as string | null) ?? null,
    sku: String(row.sku ?? ""),
    barcode: (row.barcode as string | null) ?? null,
    images: normalizeImages(row.images),
    category_id: String(row.category_id ?? ""),
    category_name: String(row.category_name ?? ""),
    category_slug: String(row.category_slug ?? ""),
    packaging: (row.packaging as string | null) ?? null,
    is_new: Boolean(row.is_new),
    is_bestseller: Boolean(row.is_bestseller),
    prescription_required: Boolean(row.prescription_required),
    is_b2b_visible: Boolean(row.is_b2b_visible),
    created_at: String(row.created_at ?? ""),
  };
}

/** Rows per cache entry: several thousand products would exceed Next's 2 MB cache limit as one entry. */
const CACHE_PAGE = 500;

type Range = { from: number; to: number };

async function viewPage(client: SupabaseClient, onlyVisible: boolean, { from, to }: Range) {
  let query = client.from("b2b_products").select(PRODUCT_COLUMNS).order("created_at", { ascending: false }).order("id").range(from, to);
  if (onlyVisible) query = query.eq("is_b2b_visible", true);
  const { data, error } = await query;
  if (error) throw Object.assign(new Error(`b2b_products: ${error.message}`), { code: error.code });
  return ((data ?? []) as Record<string, unknown>[]).map(toProduct);
}

/**
 * Fallback used until the migration has created the `b2b_products` view:
 * reads ParaFikra's tables directly, selecting the same safe columns only.
 * Price, cost, stock and lots are never requested.
 */
async function tablesPage(client: SupabaseClient, onlyVisible: boolean, { from, to }: Range) {
  const { data, error } = await client
    .from("Product")
    .select(
      "id,name,slug,brand,description,longDescription,ingredients,usage,sku,barcode,categoryId,isNew,isBestseller,prescriptionRequired,createdAt,ProductImage(url,position),Category(name,slug)",
    )
    .eq("publicationStatus", "published")
    .order("createdAt", { ascending: false })
    .order("id")
    .range(from, to);
  if (error) throw new Error(`Product: ${error.message}`);
  const rows = (data ?? []) as Record<string, unknown>[];

  // Overrides table only exists after the migration; ignore if missing.
  const overrides = new Map<string, { is_b2b_visible: boolean; packaging: string | null }>();
  if (rows.length) {
    const { data: ov } = await client
      .from("b2b_product_overrides")
      .select("product_id,is_b2b_visible,packaging")
      .in("product_id", rows.map((r) => String(r.id)));
    for (const o of (ov ?? []) as Array<{ product_id: string; is_b2b_visible: boolean; packaging: string | null }>) {
      overrides.set(o.product_id, o);
    }
  }

  return rows
    .map((r) => {
      const images = ((r.ProductImage as Array<{ url: string; position: number }> | null) ?? [])
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((i) => i.url);
      const category = (r.Category as { name: string; slug: string } | null) ?? { name: "", slug: "" };
      const o = overrides.get(String(r.id));
      return toProduct({
        id: r.id,
        parafikra_original_id: r.id,
        name: r.name,
        slug: r.slug,
        brand: r.brand,
        description: r.description,
        long_description: r.longDescription,
        ingredients: r.ingredients,
        usage: r.usage,
        sku: r.sku,
        barcode: r.barcode,
        images,
        category_id: r.categoryId,
        category_name: category.name,
        category_slug: category.slug,
        packaging: o?.packaging ?? null,
        is_new: r.isNew,
        is_bestseller: r.isBestseller,
        prescription_required: r.prescriptionRequired,
        is_b2b_visible: o?.is_b2b_visible ?? true,
        created_at: r.createdAt,
      });
    })
    .filter((p) => !onlyVisible || p.is_b2b_visible);
}

let viewMissingLogged = false;

/** One page of products, from the view or, if it is missing, from ParaFikra's tables. */
async function fetchPage(client: SupabaseClient, onlyVisible: boolean, range: Range) {
  try {
    return await viewPage(client, onlyVisible, range);
  } catch (err) {
    if (!viewMissingLogged) {
      viewMissingLogged = true;
      console.warn(
        "[paracos] b2b_products view unavailable, reading ParaFikra tables directly. Run supabase/migrations/*_paracos_b2b.sql.",
        err instanceof Error ? err.message : err,
      );
    }
    return tablesPage(adminOrNull() ?? client, onlyVisible, range);
  }
}

/**
 * List row: only what search, filters, cards and the hero need. Long texts
 * and extra images are fetched per product by getProductDetail().
 */
export function slim(p: ProductB2B): ProductB2B {
  return {
    ...p,
    slug: "",
    parafikra_original_id: p.id,
    description: "",
    long_description: null,
    ingredients: null,
    usage: null,
    images: p.images.slice(0, 1),
  };
}

/** One cached chunk of the public catalog (each far below the 2 MB cache limit). */
function getCatalogChunk(index: number, scope: "public" | "admin" = "public") {
  return unstable_cache(
    async (): Promise<ProductB2B[]> => {
      // Admin scope includes products hidden from Fikracos, so it needs the secret key.
      const client = scope === "admin" ? adminOrNull() : publicClient();
      if (!client) throw new Error("Supabase non configuré (NEXT_PUBLIC_SUPABASE_URL / clés Supabase)");
      const from = index * CACHE_PAGE;
      const rows = await fetchPage(client, scope === "public", { from, to: from + CACHE_PAGE - 1 });
      return rows.map(slim);
    },
    ["paracos-catalog-chunk-v4", scope, String(index)],
    { tags: [CATALOG_TAG], revalidate: 600 },
  )();
}

/**
 * Public catalog, server side only: assembled from cached chunks, tagged so
 * the ParaFikra webhook can invalidate it. Never sent whole to the browser;
 * /api/catalog filters it and returns one page at a time.
 */
export async function getCatalog(scope: "public" | "admin" = "public"): Promise<ProductB2B[]> {
  const all: ProductB2B[] = [];
  for (let i = 0; ; i++) {
    const chunk = await getCatalogChunk(i, scope);
    all.push(...chunk);
    if (chunk.length < CACHE_PAGE) break;
  }
  if (!all.length) throw new Error("Catalogue vide : aucun produit publié lisible");
  return all;
}

async function fetchProductById(id: string): Promise<ProductB2B | null> {
  const client = publicClient();
  if (!client) return null;
  const { data, error } = await client
    .from("b2b_products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .eq("is_b2b_visible", true)
    .maybeSingle();
  if (!error) return data ? toProduct(data as Record<string, unknown>) : null;

  // View missing: read the ParaFikra row directly, safe columns only.
  const admin = adminOrNull() ?? client;
  const { data: row } = await admin
    .from("Product")
    .select(
      "id,name,slug,brand,description,longDescription,ingredients,usage,sku,barcode,categoryId,isNew,isBestseller,prescriptionRequired,createdAt,ProductImage(url,position),Category(name,slug)",
    )
    .eq("id", id)
    .eq("publicationStatus", "published")
    .maybeSingle();
  if (!row) return null;
  const r = row as Record<string, unknown>;
  const images = ((r.ProductImage as Array<{ url: string; position: number }> | null) ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map((i) => i.url);
  const category = (r.Category as { name: string; slug: string } | null) ?? { name: "", slug: "" };
  const { data: ov } = await admin
    .from("b2b_product_overrides")
    .select("is_b2b_visible,packaging")
    .eq("product_id", id)
    .maybeSingle();
  if (ov && ov.is_b2b_visible === false) return null;
  return toProduct({
    id: r.id,
    parafikra_original_id: r.id,
    name: r.name,
    slug: r.slug,
    brand: r.brand,
    description: r.description,
    long_description: r.longDescription,
    ingredients: r.ingredients,
    usage: r.usage,
    sku: r.sku,
    barcode: r.barcode,
    images,
    category_id: r.categoryId,
    category_name: category.name,
    category_slug: category.slug,
    packaging: ov?.packaging ?? null,
    is_new: r.isNew,
    is_bestseller: r.isBestseller,
    prescription_required: r.prescriptionRequired,
    is_b2b_visible: true,
    created_at: r.createdAt,
  });
}

/** Full product sheet, cached per product. */
export function getProductDetail(id: string) {
  return unstable_cache(() => fetchProductById(id), ["paracos-product-v1", id], {
    tags: [CATALOG_TAG],
    revalidate: 600,
  })();
}

/** Admin view of the catalog, hidden products included. Never cached. */
/** Admin list (hidden products included), slim rows from cached chunks. */
export async function getCatalogForAdmin() {
  return getCatalog("admin");
}

export function deriveCategories(products: ProductB2B[]): CategoryB2B[] {
  const map = new Map<string, CategoryB2B>();
  for (const p of products) {
    const existing = map.get(p.category_id);
    if (existing) existing.product_count += 1;
    else
      map.set(p.category_id, {
        id: p.category_id,
        name: p.category_name,
        slug: p.category_slug,
        description: null,
        sort_order: 0,
        product_count: 1,
      });
  }
  return [...map.values()].sort((a, b) => b.product_count - a.product_count);
}

export const getBrands = unstable_cache(
  async (): Promise<BrandItem[]> => {
    const client = adminOrNull() ?? publicClient();
    if (!client) return [];
    const { data, error } = await client
      .from("Brand")
      .select("id,name,slug,logo")
      .eq("isActive", true)
      .order("order", { ascending: true });
    if (error) return [];
    return (data ?? []) as BrandItem[];
  },
  ["paracos-brands-v1"],
  { tags: [CATALOG_TAG], revalidate: 3600 },
);

export function catalogStats(products: ProductB2B[], brands: BrandItem[]): CatalogStats {
  const brandNames = new Set(products.map((p) => p.brand?.trim().toUpperCase()).filter(Boolean));
  return {
    products: products.length,
    brands: Math.max(brandNames.size, brands.length),
    categories: new Set(products.map((p) => p.category_id)).size,
  };
}

const DEFAULT_SETTINGS: B2BSettings = {
  whatsapp_phone_number: process.env.NEXT_PUBLIC_WHATSAPP_PHONE ?? "213555000000",
  default_message_template:
    "Bonjour, je veux savoir si ce produit {product_name} (Réf: {sku}) est disponible en gros et pour quel prix ?",
  meta_pixel_id: process.env.META_PIXEL_ID ?? process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
  commercial_phone: null,
  commercial_email: null,
  instagram_url: null,
  facebook_url: null,
};

export const getSettings = unstable_cache(
  async (): Promise<B2BSettings> => {
    const client = adminOrNull() ?? publicClient();
    if (!client) return DEFAULT_SETTINGS;

    const [{ data: b2b }, { data: storefront }, { data: meta }] = await Promise.all([
      client
        .from("b2b_settings")
        .select("whatsapp_phone_number,default_message_template,meta_pixel_id,commercial_phone,commercial_email,instagram_url,facebook_url")
        .eq("id", 1)
        .maybeSingle(),
      client.from("StorefrontSetting").select("phone").limit(1).maybeSingle(),
      // Pixel id of the verified Meta connection (the token itself never leaves the server).
      client.from("b2b_meta_connection").select("pixel_id,is_active").eq("id", 1).maybeSingle(),
    ]);

    return {
      whatsapp_phone_number: b2b?.whatsapp_phone_number || DEFAULT_SETTINGS.whatsapp_phone_number,
      default_message_template: b2b?.default_message_template || DEFAULT_SETTINGS.default_message_template,
      meta_pixel_id: (meta?.is_active && meta.pixel_id) || b2b?.meta_pixel_id || DEFAULT_SETTINGS.meta_pixel_id,
      commercial_phone: b2b?.commercial_phone || storefront?.phone || null,
      commercial_email: b2b?.commercial_email || null,
      // Fikracos' own accounts only: ParaFikra's links are not inherited.
      instagram_url: b2b?.instagram_url || null,
      facebook_url: b2b?.facebook_url || null,
    };
  },
  ["paracos-settings-v1"],
  { tags: [SETTINGS_TAG], revalidate: 600 },
);
