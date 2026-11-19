import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const rawPayload = await req.json();

    // Verification of shared HMAC / Sync Secret if configured
    const syncSecret = process.env.SYNC_SECRET_KEY;
    if (syncSecret) {
      const authHeader = req.headers.get("x-paracos-sync-secret");
      if (authHeader !== syncSecret) {
        return NextResponse.json({ error: "Unauthorized: Invalid sync secret" }, { status: 401 });
      }
    }

    const record = rawPayload.record || rawPayload;
    if (!record || !record.name) {
      return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
    }

    // STRICT SANITIZATION LAYER:
    // 1. Completely remove all consumer pricing
    // 2. Completely eliminate any lot / expiry arrays
    const sanitizedProduct = {
      id: record.id || `p_${Date.now()}`,
      parafikra_original_id: record.id,
      name: record.name.trim(),
      slug: record.slug || record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      brand: record.brand || null,
      description: record.description || "",
      long_description: record.longDescription || null,
      ingredients: record.ingredients || null,
      usage: record.usage || null,
      sku: record.sku || `SKU-${Date.now().toString().slice(-6)}`,
      barcode: record.barcode || null,
      images: Array.isArray(record.images) 
        ? record.images.map((img: any) => typeof img === "string" ? img : img.url || img.filename)
        : [],
      category_id: record.categoryId || "cat_general",
      is_b2b_visible: record.publicationStatus === "published" || true,
      updated_at: new Date().toISOString(),
      // EXCLUDED EXPLICITLY: price, costPrice, compareAtPrice, lots
    };

    // Store in Supabase if database configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceKey) {
      const supabase = createClient(supabaseUrl, serviceKey);
      
      const { error } = await supabase
        .from("b2b_products")
        .upsert(sanitizedProduct, { onConflict: "parafikra_original_id" });

      if (error) {
        console.error("Supabase upsert error:", error);
      }

      // Log sync
      await supabase.from("sync_logs").insert({
        sync_type: "WEBHOOK_REALTIME",
        status: error ? "FAILED" : "SUCCESS",
        items_processed: 1,
        items_updated: 1,
        error_message: error ? error.message : null,
      });
    }

    return NextResponse.json({
      success: true,
      action: "sanitized_and_synced",
      sku: sanitizedProduct.sku,
      product: sanitizedProduct.name,
    });
  } catch (err: any) {
    console.error("Sync error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
