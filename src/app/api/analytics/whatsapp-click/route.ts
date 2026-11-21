import { after, NextResponse, type NextRequest } from "next/server";
import { dbErrorResponse } from "@/lib/db-errors";
import { activeProfile, getSession } from "@/lib/auth";
import { getCatalog, getSettings } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";
import { clientIp, sendCapiEvent, sha256 } from "@/lib/meta/capi";
import { buildWhatsAppMessage } from "@/lib/whatsapp";

/**
 * SRS FR-05: journal one WhatsApp intent. The client only sends the product id;
 * identity and the message are rebuilt here so the log cannot be forged.
 * The same event id is forwarded to the Conversions API (FR-06 dedup).
 */
export async function POST(req: NextRequest) {
  let body: { product_id?: string; meta_event_id?: string; event_source_url?: string; fbp?: string; fbc?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (!body.product_id || typeof body.product_id !== "string") {
    return NextResponse.json({ error: "product_id requis" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const catalog = await getCatalog().catch(() => []);
  const product = catalog.find((p) => p.id === body.product_id);
  if (!product) return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });

  const [session, settings] = await Promise.all([getSession(), getSettings()]);
  const profile = activeProfile(session);
  const message = buildWhatsAppMessage(product, profile, settings.default_message_template);
  const ip = clientIp(req.headers);
  const salt = process.env.LEAD_IP_SALT ?? "paracos";
  const userAgent = req.headers.get("user-agent");
  const eventId = typeof body.meta_event_id === "string" ? body.meta_event_id.slice(0, 120) : null;

  const { data: lead, error } = await supabase
    .from("whatsapp_click_leads")
    .insert({
      product_id: product.id,
      product_name: product.name,
      product_sku: product.sku,
      profile_id: profile?.id ?? null,
      institution_type: profile?.institution_type ?? null,
      meta_event_id: eventId,
      generated_message: message,
      ip_hash: sha256(`${salt}:${ip ?? "unknown"}`),
      user_agent: userAgent,
    })
    .select("id")
    .single();
  if (error) return dbErrorResponse(error);

  // Mirror the Lead to the Conversions API after responding, then record the outcome.
  if (eventId) {
    after(async () => {
      const result = await sendCapiEvent({
        event_name: "Lead",
        event_id: eventId,
        event_source_url: body.event_source_url,
        custom_data: {
          content_name: product.name,
          content_category: product.category_name,
          content_ids: [product.sku],
          content_type: "product",
          status: "whatsapp_opened",
          lead_type: profile ? profile.institution_type : "ANONYME",
        },
        user: {
          ip,
          userAgent,
          fbp: body.fbp,
          fbc: body.fbc,
          email: profile?.email,
          phone: profile?.telephone,
          externalId: profile?.id,
        },
      });
      await supabase
        .from("whatsapp_click_leads")
        .update({ capi_status: result.sent ? "sent" : result.reason.slice(0, 200) })
        .eq("id", lead.id);
    });
  }

  return NextResponse.json({ success: true });
}
