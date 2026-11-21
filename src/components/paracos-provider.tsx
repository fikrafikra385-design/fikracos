"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { createEventId, metaBrowserIds, trackLeadPixel } from "@/lib/meta/pixel";
import type { B2BSettings, ProductB2B, SessionInfo, UserProfile } from "@/lib/types";

interface ParacosContextValue {
  session: SessionInfo | null;
  /** Confirmed and active profile, used to enrich WhatsApp messages. */
  profile: UserProfile | null;
  settings: B2BSettings;
  orderOnWhatsApp: (product: ProductB2B) => void;
  messageFor: (product: Pick<ProductB2B, "name" | "sku">, asProfile?: UserProfile | null) => string;
  signOut: () => Promise<void>;
}

const ParacosContext = createContext<ParacosContextValue | null>(null);

export function ParacosProvider({
  session,
  settings,
  children,
}: {
  session: SessionInfo | null;
  settings: B2BSettings;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState(session);

  useEffect(() => setCurrent(session), [session]);

  // Re-render server data when the user signs in/out in another tab.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") router.refresh();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  const profile = useMemo(() => {
    const p = current?.profile;
    return p && p.is_active && p.is_email_confirmed ? p : null;
  }, [current]);

  const messageFor = useCallback(
    (product: Pick<ProductB2B, "name" | "sku">, asProfile: UserProfile | null = profile) =>
      buildWhatsAppMessage(product, asProfile, settings.default_message_template),
    [profile, settings.default_message_template],
  );

  const orderOnWhatsApp = useCallback(
    (product: ProductB2B) => {
      const message = messageFor(product);
      const eventId = createEventId("lead");

      // Open first, synchronously inside the click, so popup blockers allow it (NFR-02).
      window.open(buildWhatsAppUrl(settings.whatsapp_phone_number, message), "_blank", "noopener,noreferrer");

      trackLeadPixel(
        {
          content_name: product.name,
          content_category: product.category_name,
          content_ids: [product.sku],
          content_type: "product",
          status: "whatsapp_opened",
          currency: "DZD",
        },
        eventId,
      );

      const body = JSON.stringify({
        product_id: product.id,
        meta_event_id: eventId,
        event_source_url: window.location.href,
        ...metaBrowserIds(),
      });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/analytics/whatsapp-click", new Blob([body], { type: "application/json" }));
        } else {
          void fetch("/api/analytics/whatsapp-click", {
            method: "POST",
            body,
            headers: { "Content-Type": "application/json" },
            keepalive: true,
          });
        }
      } catch {
        // Logging is best-effort.
      }
    },
    [messageFor, settings.whatsapp_phone_number],
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured()) await createClient().auth.signOut();
    setCurrent(null);
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ session: current, profile, settings, orderOnWhatsApp, messageFor, signOut }),
    [current, profile, settings, orderOnWhatsApp, messageFor, signOut],
  );

  return <ParacosContext.Provider value={value}>{children}</ParacosContext.Provider>;
}

export function useParacos() {
  const ctx = useContext(ParacosContext);
  if (!ctx) throw new Error("useParacos must be used inside <ParacosProvider>");
  return ctx;
}
