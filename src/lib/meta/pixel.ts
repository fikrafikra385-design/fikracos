"use client";

/**
 * Browser side of the hybrid tracking (SRS FR-06). Every event that matters
 * also goes to the Conversions API with the same `eventID`, so Meta counts it once.
 */

export type MetaEventName = "PageView" | "ViewContent" | "Lead" | "CompleteRegistration" | "Search" | "Contact" | "ViewCategory";

/** Not part of Meta's standard list: sent with trackCustom, as ParaFikra does. */
const CUSTOM_EVENTS = new Set<MetaEventName>(["ViewCategory"]);
export type MetaParams = Record<string, string | number | boolean | string[] | null | undefined>;

type FbqFunction = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  push: FbqFunction;
};

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
    __paracosPixelId?: string;
  }
}

export function initializeMetaPixel(pixelId: string) {
  if (typeof window === "undefined" || !pixelId) return false;
  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as FbqFunction;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = fbq;
    window._fbq = fbq;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }
  if (window.__paracosPixelId !== pixelId) {
    window.fbq("init", pixelId);
    window.__paracosPixelId = pixelId;
  }
  return true;
}

export function createEventId(prefix: string) {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `paracos-${prefix}-${random}`;
}

function readCookie(name: string) {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** Browser IDs Meta uses to match server events to this visitor. */
export function metaBrowserIds() {
  return { fbp: readCookie("_fbp"), fbc: readCookie("_fbc") };
}

function sendPixel(name: MetaEventName, params: MetaParams, eventId: string) {
  if (typeof window === "undefined" || !window.fbq || !window.__paracosPixelId) return;
  window.fbq(CUSTOM_EVENTS.has(name) ? "trackCustom" : "track", name, params, { eventID: eventId });
}

/**
 * Fire the pixel and mirror the event to /api/meta/capi. Never throws and never
 * blocks the caller (NFR-02). Lead events are mirrored by the lead route instead.
 */
export function trackMetaEvent(name: MetaEventName, params: MetaParams = {}, eventId = createEventId(name.toLowerCase())) {
  sendPixel(name, params, eventId);
  if (name === "Lead") return eventId;
  try {
    const body = JSON.stringify({
      event_name: name,
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: params,
      ...metaBrowserIds(),
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/meta/capi", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/meta/capi", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    }
  } catch {
    // Tracking must never break the page.
  }
  return eventId;
}

export function trackLeadPixel(params: MetaParams, eventId: string) {
  sendPixel("Lead", params, eventId);
}
