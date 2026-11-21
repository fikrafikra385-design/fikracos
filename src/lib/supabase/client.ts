"use client";

import { createBrowserClient } from "@supabase/ssr";

let cachedClient: ReturnType<typeof createBrowserClient> | null = null;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(url && key);
}

export function createClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase non configuré : lancez `vercel env pull .env.local`.");
  }
  cachedClient ??= createBrowserClient(url, key);
  return cachedClient;
}
