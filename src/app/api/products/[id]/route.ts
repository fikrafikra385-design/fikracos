import { NextResponse } from "next/server";
import { getProductDetail } from "@/lib/catalog";

/** Full product sheet. The landing page only ships slim rows to keep the first load light. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductDetail(id).catch(() => null);
  if (!product) return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
  return NextResponse.json(
    { product },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } },
  );
}
