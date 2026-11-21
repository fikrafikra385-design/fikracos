"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { initializeMetaPixel, trackMetaEvent } from "@/lib/meta/pixel";

/** Same rule as ParaFikra: no tracking inside the back office or account flows. */
const UNTRACKED = ["/admin", "/auth/login", "/auth/callback", "/auth/continue", "/compte"];

/**
 * Pixel id comes from the verified Meta connection (admin > Meta Ads).
 * Tracks PageView on every storefront navigation and CompleteRegistration
 * when /auth/callback lands here with ?confirmed=<institution>.
 */
export function MetaPixel({ pixelId }: { pixelId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const lastPageView = useRef<string | null>(null);
  const query = searchParams.toString();
  const tracked = !UNTRACKED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  useEffect(() => {
    if (!pixelId || !tracked) return;
    if (!initializeMetaPixel(pixelId)) return;
    const current = query ? `${pathname}?${query}` : pathname;
    if (lastPageView.current === current) return;
    lastPageView.current = current;
    trackMetaEvent("PageView", { page_path: pathname });
  }, [pixelId, tracked, pathname, query]);

  useEffect(() => {
    const institution = searchParams.get("confirmed");
    if (!institution) return;
    if (pixelId) {
      initializeMetaPixel(pixelId);
      trackMetaEvent("CompleteRegistration", { status: "verified", institution_type: institution });
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("confirmed");
    router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
  }, [pixelId, searchParams, router]);

  return null;
}
