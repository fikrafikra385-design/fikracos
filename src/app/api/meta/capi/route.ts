import { NextResponse, type NextRequest } from "next/server";
import { activeProfile, getSession } from "@/lib/auth";
import { clientIp, sendCapiEvent, type CapiEventName } from "@/lib/meta/capi";

// Lead is mirrored by the WhatsApp lead route, which also journals it.
const ALLOWED = new Set<CapiEventName>(["PageView", "ViewContent", "CompleteRegistration", "Search", "Contact", "ViewCategory"]);

/** Server mirror of browser pixel events (Lead is mirrored by the lead route). */
export async function POST(req: NextRequest) {
  let body: {
    event_name?: CapiEventName;
    event_id?: string;
    event_source_url?: string;
    custom_data?: Record<string, unknown>;
    fbp?: string;
    fbc?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }
  if (!body.event_name || !ALLOWED.has(body.event_name) || typeof body.event_id !== "string") {
    return NextResponse.json({ error: "Événement refusé" }, { status: 400 });
  }

  const session = await getSession();
  const profile = activeProfile(session);
  const result = await sendCapiEvent({
    event_name: body.event_name,
    event_id: body.event_id.slice(0, 120),
    event_source_url: body.event_source_url,
    custom_data: body.custom_data,
    user: {
      ip: clientIp(req.headers),
      userAgent: req.headers.get("user-agent"),
      fbp: body.fbp,
      fbc: body.fbc,
      email: profile?.email ?? session?.email,
      phone: profile?.telephone,
      externalId: session?.userId,
    },
  });
  return NextResponse.json(result);
}
