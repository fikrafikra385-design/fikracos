import { dbErrorResponse } from "@/lib/db-errors";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { SETTINGS_TAG } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { data, error } = await createAdminClient().from("b2b_settings").select("*").eq("id", 1).maybeSingle();
  if (error) return dbErrorResponse(error);
  return NextResponse.json({ settings: data });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const update: Record<string, string | null> = {};

  if (typeof body.whatsapp_phone_number === "string") {
    const phone = body.whatsapp_phone_number.replace(/\D/g, "");
    if (!/^213\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "Numéro WhatsApp au format international : 2135XXXXXXXX" }, { status: 400 });
    }
    update.whatsapp_phone_number = phone;
  }
  if (typeof body.default_message_template === "string") {
    const template = body.default_message_template.trim();
    if (!template.includes("{product_name}") || !template.includes("{sku}")) {
      return NextResponse.json({ error: "Le modèle doit contenir {product_name} et {sku}." }, { status: 400 });
    }
    update.default_message_template = template;
  }
  if (typeof body.meta_pixel_id === "string") {
    const pixel = body.meta_pixel_id.trim();
    if (pixel && !/^\d{10,20}$/.test(pixel)) return NextResponse.json({ error: "Identifiant Pixel invalide." }, { status: 400 });
    update.meta_pixel_id = pixel;
  }
  const social = { instagram_url: /^https:\/\/(www\.)?instagram\.com\/[\w.\-/?=&]+$/i, facebook_url: /^https:\/\/((www|m|web)\.)?(facebook|fb)\.com\/[\w.\-/?=&%]+$/i };
  for (const key of ["instagram_url", "facebook_url"] as const) {
    if (typeof body[key] !== "string") continue;
    const url = (body[key] as string).trim();
    if (url && !social[key].test(url)) {
      return NextResponse.json(
        { error: key === "instagram_url" ? "Lien Instagram invalide (https://instagram.com/…)." : "Lien Facebook invalide (https://facebook.com/…)." },
        { status: 400 },
      );
    }
    update[key] = url || null;
  }
  for (const key of ["commercial_phone", "commercial_email"] as const) {
    if (typeof body[key] === "string") update[key] = (body[key] as string).trim() || null;
  }
  if (!Object.keys(update).length) return NextResponse.json({ error: "Aucune modification" }, { status: 400 });

  const { data, error } = await createAdminClient()
    .from("b2b_settings")
    .update({ ...update, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select()
    .single();
  if (error) return dbErrorResponse(error);
  revalidateTag(SETTINGS_TAG, { expire: 0 });
  return NextResponse.json({ settings: data });
}
