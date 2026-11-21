import { NextResponse } from "next/server";

export const MIGRATION_HINT =
  "Tables Fikracos absentes : exécutez supabase/migrations/20261121000000_paracos_b2b.sql dans l'éditeur SQL de Supabase.";

export function isMissingRelation(error: { code?: string; message?: string } | null | undefined) {
  if (!error) return false;
  return error.code === "PGRST205" || error.code === "42P01" || /schema cache|does not exist/i.test(error.message ?? "");
}

/** 503 with an actionable message when the migration has not been run, 500 otherwise. */
export function dbErrorResponse(error: { code?: string; message?: string }) {
  if (isMissingRelation(error)) {
    return NextResponse.json({ error: MIGRATION_HINT, code: "MIGRATION_MISSING" }, { status: 503 });
  }
  return NextResponse.json({ error: error.message ?? "Erreur base de données" }, { status: 500 });
}
