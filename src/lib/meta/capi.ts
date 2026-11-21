import "server-only";
import { createHash } from "node:crypto";
import { GRAPH, getMetaConnection } from "./ads";

export type CapiEventName = "PageView" | "ViewContent" | "Lead" | "CompleteRegistration" | "Search" | "Contact" | "ViewCategory";

export interface CapiEvent {
  event_name: CapiEventName;
  event_id: string;
  event_source_url?: string;
  custom_data?: Record<string, unknown>;
  user: {
    ip?: string | null;
    userAgent?: string | null;
    fbp?: string | null;
    fbc?: string | null;
    email?: string | null;
    phone?: string | null;
    externalId?: string | null;
  };
}

export type CapiResult = { sent: true } | { sent: false; reason: string };

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("213")) return digits;
  if (digits.startsWith("0")) return `213${digits.slice(1)}`;
  return digits;
}

export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || null;
}

/**
 * Server side of the hybrid tracking, using the token and pixel of the Meta
 * connection saved in the admin. Same event_id as the browser pixel, so Meta
 * deduplicates. Returns why nothing was sent when Meta is not connected.
 */
export async function sendCapiEvent(event: CapiEvent, testEventCode?: string): Promise<CapiResult> {
  const conn = await getMetaConnection();
  if (!conn || !conn.isActive) return { sent: false, reason: "not_connected" };

  const user_data: Record<string, unknown> = {};
  if (event.user.ip) user_data.client_ip_address = event.user.ip;
  if (event.user.userAgent) user_data.client_user_agent = event.user.userAgent;
  if (event.user.fbp) user_data.fbp = event.user.fbp;
  if (event.user.fbc) user_data.fbc = event.user.fbc;
  if (event.user.email) user_data.em = [sha256(event.user.email.trim().toLowerCase())];
  if (event.user.phone) user_data.ph = [sha256(normalizePhone(event.user.phone))];
  if (event.user.externalId) user_data.external_id = [sha256(event.user.externalId)];

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: event.event_name,
        event_time: Math.floor(Date.now() / 1000),
        event_id: event.event_id,
        action_source: "website",
        event_source_url: event.event_source_url,
        user_data,
        custom_data: event.custom_data ?? {},
      },
    ],
    access_token: conn.accessToken,
  };
  const testCode = testEventCode || process.env.META_CAPI_TEST_EVENT_CODE;
  if (testCode) payload.test_event_code = testCode;

  try {
    const res = await fetch(`${GRAPH}/${conn.pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (json?.events_received) return { sent: true };
    const reason = json?.error?.message ?? `http_${res.status}`;
    console.error("[paracos] Meta CAPI refused:", reason);
    return { sent: false, reason };
  } catch (e) {
    return { sent: false, reason: e instanceof Error ? e.message : "network" };
  }
}
