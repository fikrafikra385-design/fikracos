import "server-only";
import { cache } from "react";
import { createAdminClient, createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { SessionInfo, UserProfile } from "@/lib/types";

/**
 * Resolves the signed-in user once per request (React cache): the layout,
 * pages and route handlers share the result. The token is verified locally
 * with getClaims(). Admin rights come from ParaFikra's own staff table
 * ("Profile".role = 'admin'), so the same admins manage both sites.
 */
export const getSession = cache(async (): Promise<SessionInfo | null> => {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    const userId = typeof claims?.sub === "string" ? claims.sub : null;
    const email = typeof claims?.email === "string" ? claims.email : null;
    if (!userId || !email) return null;

    const admin = createAdminClient();
    const [{ data: profile }, { data: staff }] = await Promise.all([
      admin.from("b2b_profiles").select("*").eq("id", userId).maybeSingle(),
      admin.from("Profile").select("role,isActive,name").eq("id", userId).maybeSingle(),
    ]);

    return {
      userId,
      email,
      profile: (profile as UserProfile | null) ?? null,
      isAdmin: staff?.role === "admin" && staff?.isActive === true,
      staffName: staff?.name ?? null,
    };
  } catch {
    return null;
  }
});

/** Profile used to enrich WhatsApp messages. Suspended accounts are treated as anonymous. */
export function activeProfile(session: SessionInfo | null): UserProfile | null {
  const profile = session?.profile;
  if (!profile || !profile.is_active || !profile.is_email_confirmed) return null;
  return profile;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) return { ok: false as const, status: 401, error: "Non authentifié", session: null };
  if (!session.isAdmin) return { ok: false as const, status: 403, error: "Accès réservé à l'administration", session };
  return { ok: true as const, status: 200, error: null, session };
}

/** Where to send someone right after login when no explicit target was given. */
export function homeFor(session: SessionInfo | null) {
  if (session?.isAdmin) return "/admin";
  return "/";
}
