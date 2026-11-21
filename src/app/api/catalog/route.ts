import { NextResponse, type NextRequest } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { filterCatalog } from "@/lib/catalog-query";

/** Server-side search and pagination over the cached catalog (FR-01). */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  try {
    const page = filterCatalog(await getCatalog(), {
      q: p.get("q")?.slice(0, 120) ?? "",
      category: p.get("category"),
      brand: p.get("brand"),
      onlyNew: p.get("new") === "1",
      offset: Number(p.get("offset") ?? 0) || 0,
      limit: Number(p.get("limit") ?? 24) || 24,
    });
    return NextResponse.json(page, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" },
    });
  } catch (err) {
    return NextResponse.json(
      { items: [], total: 0, offset: 0, error: err instanceof Error ? err.message : "Catalogue indisponible" },
      { status: 503 },
    );
  }
}
