"use client";

import { createContext, useContext, useEffect, useState } from "react";

export interface StorefrontSettings {
  phone: string;
  whatsappNumber: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  affiliateEmail: string | null;
}

const defaults: StorefrontSettings = {
  phone: "044354435",
  whatsappNumber: null,
  instagramUrl: null,
  facebookUrl: null,
  affiliateEmail: null,
};

const StorefrontSettingsContext = createContext(defaults);

export function StorefrontSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState(defaults);
  useEffect(() => {
    let active = true;
    fetch("/api/storefront/settings", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { settings?: StorefrontSettings }) => {
        if (active && data.settings) setSettings(data.settings);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return <StorefrontSettingsContext.Provider value={settings}>{children}</StorefrontSettingsContext.Provider>;
}

export function useStorefrontSettings() {
  return useContext(StorefrontSettingsContext);
}
