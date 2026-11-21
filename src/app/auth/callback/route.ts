import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";

/**
 * Landing point of the Supabase confirmation email (FR-03).
 * On success the user is signed in and sent home with ?confirmed=<type>,
 * which fires the CompleteRegistration pixel event.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (url.searchParams.get("error_description")) {
    return NextResponse.redirect(new URL(`/auth/login?error=lien`, url.origin));
  }
  if (!code) return NextResponse.redirect(new URL("/auth/login", url.origin));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  // Opened on another device: the email is confirmed but there is no session here.
  if (error || !data.user) return NextResponse.redirect(new URL("/auth/login?confirmed=1", url.origin));

  const { data: profile } = await createAdminClient()
    .from("b2b_profiles")
    .select("institution_type")
    .eq("id", data.user.id)
    .maybeSingle();

  const target = new URL(safeNext, url.origin);
  if (profile?.institution_type) target.searchParams.set("confirmed", profile.institution_type);
  return NextResponse.redirect(target);
}
