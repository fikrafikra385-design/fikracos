import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { SETTINGS_TAG } from "@/lib/catalog";
import { dbErrorResponse } from "@/lib/db-errors";
import { getMetaConnection, verifyMetaConnection } from "@/lib/meta/ads";
import { createAdminClient } from "@/lib/supabase/server";

function mask(token: string) {
  return token.length > 10 ? `${token.slice(0, 4)}…${token.slice(-4)}` : "••••";
}

/** Connection status + CAPI delivery over the last 30 days. Never returns the token itself. */
export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const conn = await getMetaConnection();
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const supabase = createAdminClient();
  const [total, sent, failed] = await Promise.all([
    supabase.from("whatsapp_click_leads").select("id", { count: "exact", head: true }).gte("created_at", since),
    supabase.from("whatsapp_click_leads").select("id", { count: "exact", head: true }).gte("created_at", since).eq("capi_status", "sent"),
    supabase
      .from("whatsapp_click_leads")
      .select("capi_status,created_at")
      .gte("created_at", since)
      .not("capi_status", "is", null)
      .neq("capi_status", "sent")
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (total.error) return dbErrorResponse(total.error);

  return NextResponse.json({
    connection: conn
      ? {
          source: conn.source,
          adAccountId: conn.adAccountId,
          pixelId: conn.pixelId,
          accountName: conn.accountName,
          isActive: conn.isActive,
          lastCheck: conn.lastCheck,
          lastError: conn.lastError,
          tokenPreview: mask(conn.accessToken),
        }
      : null,
    capi: {
      leads30d: total.count ?? 0,
      delivered30d: sent.count ?? 0,
      lastFailure: failed.data?.[0] ?? null,
    },
  });
}

/**
 * Save + verify (live Graph API call before persisting, like ParaFikra).
 * Body: { accessToken?, adAccountId, pixelId }. An empty token keeps the stored one.
 */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => ({}))) as { accessToken?: string; adAccountId?: string; pixelId?: string };
  const supabase = createAdminClient();
  const { data: existing, error: readError } = await supabase.from("b2b_meta_connection").select("access_token").eq("id", 1).maybeSingle();
  if (readError) return dbErrorResponse(readError);

  const accessToken = body.accessToken?.trim() || existing?.access_token || "";
  const adAccountId = body.adAccountId?.trim().replace(/^act_/, "") ?? "";
  const pixelId = body.pixelId?.trim() ?? "";
  if (!accessToken || !adAccountId || !pixelId) {
    return NextResponse.json({ error: "Jeton d’accès, ID du compte publicitaire et ID du Pixel requis." }, { status: 400 });
  }
  if (!/^\d{5,25}$/.test(adAccountId) || !/^\d{5,25}$/.test(pixelId)) {
    return NextResponse.json({ error: "Les identifiants Meta sont numériques (ex. 1234567890)." }, { status: 400 });
  }

  const check = await verifyMetaConnection({ accessToken, adAccountId, pixelId });
  const { error } = await supabase.from("b2b_meta_connection").upsert({
    id: 1,
    access_token: accessToken,
    ad_account_id: adAccountId,
    pixel_id: pixelId,
    account_name: check.ok ? check.accountName : null,
    is_active: check.ok,
    last_check: new Date().toISOString(),
    last_error: check.ok ? null : check.error,
    updated_at: new Date().toISOString(),
  });
  if (error) return dbErrorResponse(error);
  revalidateTag(SETTINGS_TAG, { expire: 0 });

  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 422 });
  return NextResponse.json({ ok: true, accountName: check.accountName, pixelName: check.pixelName });
}

export async function DELETE() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { error } = await createAdminClient().from("b2b_meta_connection").delete().eq("id", 1);
  if (error) return dbErrorResponse(error);
  revalidateTag(SETTINGS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true });
}
