import { dbErrorResponse } from "@/lib/db-errors";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

/** FR-05 dashboard: totals, top requested products, split by profession, recent leads. */
export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const days = Math.min(Math.max(Number(new URL(req.url).searchParams.get("days") ?? 30), 1), 365);
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const supabase = createAdminClient();

  const leads: Array<{
    product_id: string;
    product_name: string;
    product_sku: string;
    institution_type: string | null;
    created_at: string;
  }> = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("whatsapp_click_leads")
      .select("product_id,product_name,product_sku,institution_type,created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .range(from, from + 999);
    if (error) return dbErrorResponse(error);
    leads.push(...(data ?? []));
    if (!data || data.length < 1000 || leads.length >= 20_000) break;
  }

  const byProduct = new Map<string, { product_id: string; name: string; sku: string; count: number }>();
  const byInstitution: Record<string, number> = {
    PHARMACIE: 0,
    MEDECIN: 0,
    MEDECIN_DENTISTE: 0,
    PARAPHARMACIE: 0,
    LABORATOIRE: 0,
    AUTRE: 0,
    ANONYME: 0,
  };
  const byDay = new Map<string, number>();

  for (const lead of leads) {
    const entry = byProduct.get(lead.product_id) ?? {
      product_id: lead.product_id,
      name: lead.product_name,
      sku: lead.product_sku,
      count: 0,
    };
    entry.count += 1;
    byProduct.set(lead.product_id, entry);
    const inst = lead.institution_type ?? "ANONYME";
    byInstitution[inst] = (byInstitution[inst] ?? 0) + 1;
    const day = lead.created_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }

  const series: Array<{ day: string; count: number }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    series.push({ day, count: byDay.get(day) ?? 0 });
  }

  const [{ count: totalProfiles }, { count: newProfiles }, { data: recent }] = await Promise.all([
    supabase.from("b2b_profiles").select("id", { count: "exact", head: true }),
    supabase.from("b2b_profiles").select("id", { count: "exact", head: true }).gte("created_at", since),
    supabase
      .from("whatsapp_click_leads")
      .select("id,product_name,product_sku,institution_type,created_at,b2b_profiles(nom,prenom,nom_etablissement,wilaya)")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return NextResponse.json({
    days,
    totalClicks: leads.length,
    identifiedClicks: leads.length - byInstitution.ANONYME,
    totalProfiles: totalProfiles ?? 0,
    newProfiles: newProfiles ?? 0,
    topProducts: [...byProduct.values()].sort((a, b) => b.count - a.count).slice(0, 10),
    byInstitution,
    series,
    recentLeads: recent ?? [],
  });
}
