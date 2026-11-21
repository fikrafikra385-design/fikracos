import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { fetchInsights, getMetaConnection } from "@/lib/meta/ads";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Live campaign performance from the Meta Marketing API, next to the WhatsApp
 * leads Fikracos actually recorded over the same window. No mock data.
 */
export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const days = Math.min(Math.max(Number(new URL(req.url).searchParams.get("days") ?? 14), 1), 90);
  const since = new Date(Date.now() - (days - 1) * 86_400_000);
  since.setUTCHours(0, 0, 0, 0);
  const { count: whatsappLeads } = await createAdminClient()
    .from("whatsapp_click_leads")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since.toISOString());

  const conn = await getMetaConnection();
  if (!conn || !conn.isActive || !conn.adAccountId) {
    return NextResponse.json({ connected: false, days, whatsappLeads: whatsappLeads ?? 0, campaigns: [], daily: [] });
  }
  try {
    const data = await fetchInsights(conn, days);
    return NextResponse.json({ connected: true, days, whatsappLeads: whatsappLeads ?? 0, ...data });
  } catch (e) {
    return NextResponse.json(
      { connected: true, days, whatsappLeads: whatsappLeads ?? 0, campaigns: [], daily: [], error: e instanceof Error ? e.message : "Erreur Meta" },
      { status: 502 },
    );
  }
}
