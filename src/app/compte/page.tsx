import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { AccountForm } from "@/components/auth/account-form";
import { RequestHistory, type HistoryItem } from "@/components/auth/request-history";
import { getSession } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { displayStoredWilaya } from "@/lib/data/wilayas";
import { getT } from "@/lib/i18n/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.meta") };
}

/** WhatsApp requests of this client, grouped by product (most recent first). */
async function loadHistory(profileId: string) {
  const { data } = await createAdminClient()
    .from("whatsapp_click_leads")
    .select("product_id,product_name,product_sku,created_at")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(500);
  const rows = data ?? [];

  const grouped = new Map<string, Omit<HistoryItem, "product">>();
  for (const r of rows) {
    const g = grouped.get(r.product_id);
    if (g) g.count += 1;
    else grouped.set(r.product_id, { productId: r.product_id, name: r.product_name, sku: r.product_sku, count: 1, lastAt: r.created_at });
  }

  const catalog = grouped.size ? await getCatalog().catch(() => []) : [];
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const items: HistoryItem[] = [...grouped.values()].slice(0, 60).map((g) => ({ ...g, product: byId.get(g.productId) ?? null }));
  return { items, total: rows.length };
}

export default async function AccountPage() {
  const [session, { t, lang }] = await Promise.all([getSession(), getT()]);
  if (!session) redirect("/auth/login?next=/compte");
  if (!session.profile) redirect(session.isAdmin ? "/admin" : "/auth/register");

  const profile = session.profile;
  const history = await loadHistory(profile.id).catch(() => ({ items: [], total: 0 }));

  return (
    <AuthShell
      eyebrow={t("acc.eyebrow")}
      title={
        <>
          {profile.prenom} {profile.nom}
          <em> · {profile.nom_etablissement || displayStoredWilaya(profile.wilaya, lang)}</em>
        </>
      }
      lead={t("acc.lead")}
    >
      <RequestHistory items={history.items} total={history.total} />
      <h2 id="coordonnees" className="b2b-section-title">
        {t("acc.details")}
      </h2>
      <AccountForm profile={profile} />
    </AuthShell>
  );
}
