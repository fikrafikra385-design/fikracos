import { dbErrorResponse } from "@/lib/db-errors";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { reconcileCatalog } from "@/lib/sync";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { data, error } = await createAdminClient()
    .from("sync_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);
  if (error) return dbErrorResponse(error);
  return NextResponse.json({ logs: data });
}

/** FR-07 manual reconciliation button. */
export async function POST() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const result = await reconcileCatalog({ type: "MANUAL_FULL", triggeredBy: auth.session.userId });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ log: result.log });
}
