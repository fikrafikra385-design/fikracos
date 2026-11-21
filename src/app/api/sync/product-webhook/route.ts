import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { reconcileCatalog } from "@/lib/sync";

function secretMatches(given: string | null, expected: string) {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Target of a Supabase Database Webhook on public."Product" (INSERT/UPDATE/DELETE).
 * Header required: x-paracos-sync-secret: <SYNC_SECRET_KEY>.
 * The payload is never stored: prices and lots in it are simply ignored.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SYNC_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "SYNC_SECRET_KEY non configuré" }, { status: 503 });
  if (!secretMatches(req.headers.get("x-paracos-sync-secret"), secret)) {
    return NextResponse.json({ error: "Secret de synchronisation invalide" }, { status: 401 });
  }

  let payload: { type?: string; table?: string; record?: { id?: string; publicationStatus?: string } | null; old_record?: { id?: string } | null };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const result = await reconcileCatalog({
    type: "WEBHOOK_REALTIME",
    record: payload.record ?? payload.old_record ?? null,
    eventType: payload.type ?? null,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ success: true, product: payload.record?.id ?? payload.old_record?.id ?? null });
}
