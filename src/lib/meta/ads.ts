import "server-only";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Fikracos Meta Ads integration, modelled on ParaFikra's lib/meta/ads.ts:
 * credentials live in the database (b2b_meta_connection, managed in the
 * admin), are verified live against the Graph API, and drive both the
 * browser pixel id and the Conversions API. No mock data: when Meta is not
 * connected, the admin says so.
 *
 * Bootstrap env vars (used only if no DB connection exists):
 *   META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_PIXEL_ID
 */

export const GRAPH = "https://graph.facebook.com/v21.0";

export interface MetaConnection {
  accessToken: string;
  adAccountId: string;
  pixelId: string;
  accountName: string | null;
  isActive: boolean;
  lastCheck: string | null;
  lastError: string | null;
  source: "db" | "env";
}

export function normalizeAccountId(id: string) {
  const clean = id.trim();
  return clean.startsWith("act_") ? clean : `act_${clean}`;
}

export async function getMetaConnection(): Promise<MetaConnection | null> {
  try {
    const { data } = await createAdminClient().from("b2b_meta_connection").select("*").eq("id", 1).maybeSingle();
    if (data?.access_token && data?.pixel_id) {
      return {
        accessToken: data.access_token,
        adAccountId: data.ad_account_id,
        pixelId: data.pixel_id,
        accountName: data.account_name,
        isActive: data.is_active,
        lastCheck: data.last_check,
        lastError: data.last_error,
        source: "db",
      };
    }
  } catch {
    // Table missing or Supabase unreachable: fall back to env.
  }
  const accessToken = process.env.META_ACCESS_TOKEN ?? process.env.META_CAPI_ACCESS_TOKEN;
  const pixelId = process.env.META_PIXEL_ID;
  if (accessToken && pixelId) {
    return {
      accessToken,
      adAccountId: process.env.META_AD_ACCOUNT_ID ?? "",
      pixelId,
      accountName: null,
      isActive: true,
      lastCheck: null,
      lastError: null,
      source: "env",
    };
  }
  return null;
}

/** Live check, exactly like ParaFikra: ad account readable and pixel reachable with this token. */
export async function verifyMetaConnection(input: { accessToken: string; adAccountId: string; pixelId: string }) {
  try {
    const account = await fetch(
      `${GRAPH}/${normalizeAccountId(input.adAccountId)}?fields=name,account_status,currency&access_token=${encodeURIComponent(input.accessToken)}`,
    ).then((r) => r.json());
    if (account?.error) {
      const raw = account.error.message ?? "Jeton Meta invalide";
      const permission = account.error.code === 200 || /ads_management|ads_read|permission/i.test(raw);
      return {
        ok: false as const,
        error: permission
          ? "Le propriétaire du jeton n’a pas accès à ce compte publicitaire. Dans Meta Business, attribuez-lui le compte puis générez un jeton avec ads_read (ou ads_management)."
          : raw,
      };
    }
    const pixel = await fetch(
      `${GRAPH}/${encodeURIComponent(input.pixelId)}?fields=id,name&access_token=${encodeURIComponent(input.accessToken)}`,
    ).then((r) => r.json());
    if (pixel?.error) {
      return { ok: false as const, error: pixel.error.message ?? "Pixel/Dataset Meta introuvable avec ce jeton." };
    }
    return { ok: true as const, accountName: String(account.name ?? account.id), pixelName: String(pixel.name ?? pixel.id) };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "Échec de connexion à Meta" };
  }
}

const LEAD_ACTIONS = ["lead", "offsite_conversion.fb_pixel_lead", "onsite_conversion.lead_grouped"];

function leadsFrom(actions: Array<{ action_type: string; value: string }> | undefined) {
  if (!actions) return 0;
  // Meta reports the same lead under several action types; take the largest, never the sum.
  return Math.max(0, ...actions.filter((a) => LEAD_ACTIONS.includes(a.action_type)).map((a) => Number(a.value) || 0));
}

export interface CampaignRow {
  campaignId: string;
  campaignName: string;
  impressions: number;
  reach: number;
  clicks: number;
  spend: number;
  leads: number;
  ctr: number;
  cpc: number;
  costPerLead: number | null;
}

export interface DailyRow {
  date: string;
  spend: number;
  leads: number;
  clicks: number;
}

/** Live insights for the connected ad account. Throws with Meta's message on failure. */
export async function fetchInsights(conn: MetaConnection, days: number) {
  const since = new Date(Date.now() - (days - 1) * 86_400_000).toISOString().slice(0, 10);
  const until = new Date().toISOString().slice(0, 10);
  const range = encodeURIComponent(JSON.stringify({ since, until }));
  const base = `${GRAPH}/${normalizeAccountId(conn.adAccountId)}/insights?access_token=${encodeURIComponent(conn.accessToken)}&time_range=${range}`;

  const [byCampaign, byDay, account] = await Promise.all([
    fetch(`${base}&level=campaign&limit=100&fields=campaign_id,campaign_name,impressions,reach,clicks,spend,actions`, {
      cache: "no-store",
    }).then((r) => r.json()),
    fetch(`${base}&level=account&time_increment=1&limit=400&fields=spend,clicks,actions`, { cache: "no-store" }).then((r) =>
      r.json(),
    ),
    fetch(`${GRAPH}/${normalizeAccountId(conn.adAccountId)}?fields=currency&access_token=${encodeURIComponent(conn.accessToken)}`, {
      cache: "no-store",
    }).then((r) => r.json()),
  ]);
  const err = byCampaign?.error ?? byDay?.error;
  if (err) throw new Error(err.message ?? "Erreur Meta Insights");

  const campaigns: CampaignRow[] = (byCampaign.data ?? []).map((d: Record<string, unknown>) => {
    const spend = Number(d.spend ?? 0);
    const clicks = Number(d.clicks ?? 0);
    const impressions = Number(d.impressions ?? 0);
    const leads = leadsFrom(d.actions as Array<{ action_type: string; value: string }>);
    return {
      campaignId: String(d.campaign_id),
      campaignName: String(d.campaign_name),
      impressions,
      reach: Number(d.reach ?? 0),
      clicks,
      spend,
      leads,
      ctr: impressions ? (clicks / impressions) * 100 : 0,
      cpc: clicks ? spend / clicks : 0,
      costPerLead: leads ? spend / leads : null,
    };
  });
  const daily: DailyRow[] = (byDay.data ?? []).map((d: Record<string, unknown>) => ({
    date: String(d.date_start),
    spend: Number(d.spend ?? 0),
    clicks: Number(d.clicks ?? 0),
    leads: leadsFrom(d.actions as Array<{ action_type: string; value: string }>),
  }));
  return { campaigns, daily, currency: String(account?.currency ?? "DZD") };
}
