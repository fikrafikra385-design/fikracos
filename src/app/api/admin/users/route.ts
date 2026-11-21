import { dbErrorResponse } from "@/lib/db-errors";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { normalizePhone, validateProfile, type ProfileInput } from "@/lib/validation";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const params = new URL(req.url).searchParams;
  const q = params.get("q")?.trim();
  const type = params.get("type");
  const status = params.get("status");
  const wilaya = params.get("wilaya");
  let query = createAdminClient()
    .from("b2b_profiles")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(500);
  if (type) query = query.eq("institution_type", type);
  if (wilaya) query = query.eq("wilaya", wilaya);
  if (status === "suspended") query = query.eq("is_active", false);
  if (status === "active") query = query.eq("is_active", true).eq("is_email_confirmed", true);
  if (status === "unconfirmed") query = query.eq("is_active", true).eq("is_email_confirmed", false);
  if (q) {
    const term = q.replace(/[%,()]/g, " ");
    query = query.or(
      `nom.ilike.%${term}%,prenom.ilike.%${term}%,email.ilike.%${term}%,telephone.ilike.%${term}%,nom_etablissement.ilike.%${term}%,wilaya.ilike.%${term}%`,
    );
  }
  const { data, error, count } = await query;
  if (error) return dbErrorResponse(error);
  return NextResponse.json({ users: data, total: count ?? data?.length ?? 0 });
}

/** FR-04: admin creates a client directly. The account is confirmed and active immediately. */
export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = (await req.json().catch(() => ({}))) as ProfileInput;
  const invalid = validateProfile(body) ?? (!body.password ? "Mot de passe initial obligatoire." : null);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const supabase = createAdminClient();
  const email = body.email!.trim().toLowerCase();
  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: body.password!,
    email_confirm: true,
    // The signup trigger builds the b2b_profiles row from this metadata.
    user_metadata: {
      app: "paracos",
      nom: body.nom!.trim(),
      prenom: body.prenom!.trim(),
      telephone: normalizePhone(body.telephone!),
      institution_type: body.institution_type,
      institution_other_details: body.institution_type === "AUTRE" ? body.institution_other_details?.trim() : "",
      nom_etablissement: body.nom_etablissement?.trim() ?? "",
      wilaya: body.wilaya!.trim(),
      commune: body.commune?.trim() ?? "",
    },
  });
  if (authError || !created.user) {
    const message = authError?.message?.includes("already") ? "Cet email est déjà utilisé." : authError?.message;
    return NextResponse.json({ error: message ?? "Création impossible" }, { status: 400 });
  }

  const { data: profile, error } = await supabase
    .from("b2b_profiles")
    .update({ is_email_confirmed: true, is_active: body.is_active ?? true })
    .eq("id", created.user.id)
    .select()
    .single();
  if (error) return dbErrorResponse(error);
  return NextResponse.json({ user: profile }, { status: 201 });
}
