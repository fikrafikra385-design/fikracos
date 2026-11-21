import { INSTITUTION_TYPES, type InstitutionType } from "./types";
import type { Lang } from "./i18n/config";
import { translator } from "./i18n/dictionary";

export interface ProfileInput {
  email?: string;
  nom?: string;
  prenom?: string;
  telephone?: string;
  institution_type?: string;
  institution_other_details?: string | null;
  nom_etablissement?: string | null;
  wilaya?: string;
  commune?: string | null;
  is_active?: boolean;
  password?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^(?:\+?213|0)[5-7]\d{8}$|^(?:\+?213|0)[2-4]\d{7,8}$/;

export function normalizePhone(value: string) {
  return value.replace(/[\s.-]/g, "");
}

/**
 * Shared by the register form, the account form and the admin API. `partial`
 * allows updates that only touch a few fields. Returns the first error in the
 * requested language (French for the admin API), or null.
 */
export function validateProfile(input: ProfileInput, partial = false, lang: Lang = "fr"): string | null {
  const t = translator(lang);
  const need = (v: unknown) => !partial || v !== undefined;
  if (need(input.nom) && !input.nom?.trim()) return t("val.nom");
  if (need(input.prenom) && !input.prenom?.trim()) return t("val.prenom");
  if (need(input.email) && !EMAIL.test(input.email?.trim() ?? "")) return t("val.email");
  if (need(input.telephone) && !PHONE.test(normalizePhone(input.telephone ?? ""))) return t("val.phone");
  if (need(input.wilaya) && !input.wilaya?.trim()) return t("val.wilaya");
  if (need(input.institution_type) && !INSTITUTION_TYPES.includes(input.institution_type as InstitutionType))
    return t("val.institution");
  if (input.institution_type === "AUTRE" && !input.institution_other_details?.trim()) return t("val.autre");
  if (input.password !== undefined && input.password !== "" && input.password.length < 8) return t("val.password");
  return null;
}
