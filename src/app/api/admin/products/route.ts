import { dbErrorResponse } from "@/lib/db-errors";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { CATALOG_TAG, getCatalogForAdmin } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    return NextResponse.json({ products: await getCatalogForAdmin() });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Erreur" }, { status: 500 });
  }
}

/** Toggle B2B visibility and set the wholesale packaging for one or many products. */
export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => ({}))) as {
    ids?: string[];
    is_b2b_visible?: boolean;
    packaging?: string | null;
  };
  const ids = Array.isArray(body.ids) ? body.ids.filter((id) => typeof id === "string").slice(0, 500) : [];
  if (!ids.length) return NextResponse.json({ error: "Aucun produit sélectionné" }, { status: 400 });

  const supabase = createAdminClient();
  const { data: current } = await supabase.from("b2b_product_overrides").select("*").in("product_id", ids);
  type Override = { product_id: string; is_b2b_visible: boolean; packaging: string | null };
  const byId = new Map<string, Override>(((current ?? []) as Override[]).map((row) => [row.product_id, row]));

  const rows = ids.map((id) => {
    const prev = byId.get(id);
    return {
      product_id: id,
      is_b2b_visible: body.is_b2b_visible ?? prev?.is_b2b_visible ?? true,
      packaging: body.packaging !== undefined ? body.packaging?.trim() || null : prev?.packaging ?? null,
      updated_at: new Date().toISOString(),
    };
  });

  const { error } = await supabase.from("b2b_product_overrides").upsert(rows, { onConflict: "product_id" });
  if (error) return dbErrorResponse(error);
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return NextResponse.json({ updated: rows.length });
}
