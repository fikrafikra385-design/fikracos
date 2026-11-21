import { INSTITUTION_TYPES, type InstitutionType } from "./types";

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
 * Shared by the register form and the admin API. `partial` allows updates that
 * only touch a few fields. Returns the first error in French, or null.
 */
export function validateProfile(input: ProfileInput, partial = false): string | null {
  const need = (v: unknown) => !partial || v !== undefined;
  if (need(input.nom) && !input.nom?.trim()) return "Le nom est obligatoire.";
  if (need(input.prenom) && !input.prenom?.trim()) return "Le prénom est obligatoire.";
  if (need(input.email) && !EMAIL.test(input.email?.trim() ?? "")) return "Adresse email invalide.";
  if (need(input.telephone) && !PHONE.test(normalizePhone(input.telephone ?? "")))
    return "Numéro de téléphone algérien invalide (ex. 0550 12 34 56).";
  if (need(input.wilaya) && !input.wilaya?.trim()) return "La wilaya d'exercice est obligatoire.";
  if (need(input.institution_type) && !INSTITUTION_TYPES.includes(input.institution_type as InstitutionType))
    return "Type d'institution invalide.";
  if (input.institution_type === "AUTRE" && !input.institution_other_details?.trim())
    return "Précisez le type d'établissement pour « Autre ».";
  if (input.password !== undefined && input.password !== "" && input.password.length < 8)
    return "Le mot de passe doit contenir au moins 8 caractères.";
  return null;
}
