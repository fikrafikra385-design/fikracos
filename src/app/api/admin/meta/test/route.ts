import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sendCapiEvent } from "@/lib/meta/capi";

/**
 * Sends a server event carrying a Test Event Code so it appears live in
 * Meta Events Manager > Test events. Proves token, pixel and CAPI end to end.
 */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { testEventCode } = (await req.json().catch(() => ({}))) as { testEventCode?: string };
  const code = testEventCode?.trim();
  if (!code || !/^TEST\w+$/i.test(code)) {
    return NextResponse.json({ error: "Code de test Meta requis (ex. TEST12345), visible dans Events Manager > Tester les événements." }, { status: 400 });
  }
  const result = await sendCapiEvent(
    {
      event_name: "Lead",
      event_id: `paracos-test-${Date.now()}`,
      event_source_url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://paracos.dz",
      custom_data: { content_name: "Événement de test Fikracos", status: "test" },
      user: { externalId: auth.session.userId, email: auth.session.email, userAgent: req.headers.get("user-agent") },
    },
    code,
  );
  if (!result.sent) return NextResponse.json({ error: result.reason === "not_connected" ? "Meta n’est pas connecté." : result.reason }, { status: 422 });
  return NextResponse.json({ ok: true });
}
