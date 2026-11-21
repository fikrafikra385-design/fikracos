import "server-only";
import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Fikracos reads ParaFikra's tables live through the `b2b_products` view, so a
 * "sync" never copies rows. It invalidates the cached catalog, records what
 * the view currently exposes, and journals the run in sync_logs (FR-07).
 */
export async function reconcileCatalog(options: {
  type: "WEBHOOK_REALTIME" | "MANUAL_FULL";
  triggeredBy?: string | null;
  record?: { id?: string; publicationStatus?: string } | null;
  eventType?: string | null;
}) {
  const supabase = createAdminClient();
  try {
    let processed = 0;
    let created = 0;
    let updated = 0;
    let deactivated = 0;

    if (options.type === "MANUAL_FULL") {
      const [{ count: published }, { count: total }, { count: hidden }] = await Promise.all([
        supabase.from("b2b_products").select("id", { count: "exact", head: true }),
        supabase.from("Product").select("id", { count: "exact", head: true }),
        supabase.from("b2b_product_overrides").select("product_id", { count: "exact", head: true }).eq("is_b2b_visible", false),
      ]);
      processed = total ?? 0;
      updated = published ?? 0;
      deactivated = (total ?? 0) - (published ?? 0) + (hidden ?? 0);
    } else {
      processed = 1;
      const unpublished = options.record?.publicationStatus && options.record.publicationStatus !== "published";
      if (options.eventType === "DELETE" || unpublished) deactivated = 1;
      else if (options.eventType === "INSERT") created = 1;
      else updated = 1;
    }

    revalidateTag(CATALOG_TAG, { expire: 0 });

    const { data } = await supabase
      .from("sync_logs")
      .insert({
        sync_type: options.type,
        status: "SUCCESS",
        items_processed: processed,
        items_created: created,
        items_updated: updated,
        items_deactivated: deactivated,
        triggered_by: options.triggeredBy ?? null,
      })
      .select()
      .single();
    return { ok: true as const, log: data };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await supabase.from("sync_logs").insert({
      sync_type: options.type,
      status: "FAILED",
      error_message: message,
      triggered_by: options.triggeredBy ?? null,
    });
    return { ok: false as const, error: message };
  }
}
