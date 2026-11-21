import { dbErrorResponse } from "@/lib/db-errors";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { normalizePhone, validateProfile, type ProfileInput } from "@/lib/validation";

const PROFILE_FIELDS = [
  "nom",
  "prenom",
  "telephone",
  "institution_type",
  "institution_other_details",
  "nom_etablissement",
  "wilaya",
  "commune",
  "is_active",
] as const;

/**
 * FR-04: the admin can change every attribute, including email and password,
 * and suspend the account. Suspension also bans the auth user so existing
 * sessions stop refreshing.
 */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;

  const body = (await req.json().catch(() => ({}))) as ProfileInput;
  const invalid = validateProfile(body, true);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const supabase = createAdminClient();
  const { data: existing } = await supabase.from("b2b_profiles").select("id,institution_type").eq("id", id).maybeSingle();
  if (!existing) return NextResponse.json({ error: "Client introuvable" }, { status: 404 });

  const type = body.institution_type ?? existing.institution_type;
  if (type === "AUTRE" && body.institution_other_details !== undefined && !body.institution_other_details?.trim()) {
    return NextResponse.json({ error: "Précisez le type d'établissement pour « Autre »." }, { status: 400 });
  }

  const authUpdate: { email?: string; password?: string; email_confirm?: boolean; ban_duration?: string } = {};
  if (body.email) {
    authUpdate.email = body.email.trim().toLowerCase();
    authUpdate.email_confirm = true;
  }
  if (body.password) authUpdate.password = body.password;
  if (body.is_active !== undefined) authUpdate.ban_duration = body.is_active ? "none" : "876000h";

  if (Object.keys(authUpdate).length) {
    const { error } = await supabase.auth.admin.updateUserById(id, authUpdate);
    if (error) {
      const message = error.message.includes("already") ? "Cet email est déjà utilisé." : error.message;
      return NextResponse.json({ error: message }, { status: 400 });
    }
  }

  const update: Record<string, unknown> = {};
  for (const field of PROFILE_FIELDS) {
    if (body[field] !== undefined) update[field] = typeof body[field] === "string" ? (body[field] as string).trim() : body[field];
  }
  if (typeof update.telephone === "string") update.telephone = normalizePhone(update.telephone);
  if (type !== "AUTRE") update.institution_other_details = null;
  if (body.email) {
    update.email = body.email.trim().toLowerCase();
    update.is_email_confirmed = true;
  }

  const { data, error } = await supabase.from("b2b_profiles").update(update).eq("id", id).select().single();
  if (error) return dbErrorResponse(error);
  return NextResponse.json({ user: data });
}
