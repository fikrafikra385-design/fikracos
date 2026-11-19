import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// In-memory fallback buffer for analytics when running standalone or dev
declare global {
  var __paracosClickStats: Array<{
    id: string;
    product_id: string;
    product_name: string;
    product_sku: string;
    profile_id?: string | null;
    client_name?: string | null;
    institution_type?: string | null;
    generated_message: string;
    meta_event_id?: string;
    ip_hash: string;
    created_at: string;
  }> | undefined;
}

global.__paracosClickStats = global.__paracosClickStats || [];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      product_id,
      product_name,
      product_sku,
      profile_id,
      client_name,
      institution_type,
      generated_message,
      meta_event_id,
    } = body;

    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    // Simple hash for privacy
    const ip_hash = Buffer.from(ip).toString("base64").substring(0, 12);
    const now = new Date().toISOString();

    const record = {
      id: crypto.randomUUID(),
      product_id: product_id || "unknown",
      product_name: product_name || "Produit",
      product_sku: product_sku || "SKU-N/A",
      profile_id: profile_id || null,
      client_name: client_name || null,
      institution_type: institution_type || null,
      generated_message: generated_message || "",
      meta_event_id: meta_event_id || "",
      ip_hash,
      created_at: now,
    };

    // Store in global memory buffer
    global.__paracosClickStats.unshift(record);
    if (global.__paracosClickStats.length > 500) {
      global.__paracosClickStats.pop();
    }

    // Attempt Supabase insert if configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceKey) {
      const supabase = createClient(supabaseUrl, serviceKey);
      await supabase.from("whatsapp_click_leads").insert({
        product_id: record.product_id,
        profile_id: record.profile_id,
        meta_event_id: record.meta_event_id,
        generated_message: record.generated_message,
        ip_hash: record.ip_hash,
        user_agent: req.headers.get("user-agent") || null,
      });
    }

    return NextResponse.json({ success: true, loggedAt: now });
  } catch (err: any) {
    console.error("Error logging whatsapp click:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function GET() {
  // Returns stats summary for admin
  const stats = global.__paracosClickStats || [];
  const totalClicks = stats.length;

  const productCounts: Record<string, { count: number; name: string; sku: string }> = {};
  const institutionCounts: Record<string, number> = {
    PHARMACIE: 0,
    MEDECIN: 0,
    MEDECIN_DENTISTE: 0,
    PARAPHARMACIE: 0,
    AUTRE: 0,
    ANONYME: 0,
  };

  for (const s of stats) {
    if (!productCounts[s.product_id]) {
      productCounts[s.product_id] = { count: 0, name: s.product_name, sku: s.product_sku };
    }
    productCounts[s.product_id].count += 1;

    const inst = s.institution_type || "ANONYME";
    institutionCounts[inst] = (institutionCounts[inst] || 0) + 1;
  }

  const topProducts = Object.values(productCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return NextResponse.json({
    totalClicks,
    topProducts,
    institutionCounts,
    recentLeads: stats.slice(0, 15),
  });
}
