import { INSTITUTION_LABELS, type ProductB2B, type UserProfile } from "./types";

export const DEFAULT_TEMPLATE =
  "Bonjour, je veux savoir si ce produit {product_name} (Réf: {sku}) est disponible en gros et pour quel prix ?";

export function formatInstitution(profile: Pick<UserProfile, "institution_type" | "institution_other_details">) {
  if (profile.institution_type === "AUTRE") {
    return profile.institution_other_details ? `Autre (${profile.institution_other_details})` : "Autre";
  }
  return INSTITUTION_LABELS[profile.institution_type] ?? "Professionnel de santé";
}

/** SRS FR-02: standard message for visitors, enriched block for confirmed pro accounts. */
export function buildWhatsAppMessage(
  product: Pick<ProductB2B, "name" | "sku">,
  profile?: UserProfile | null,
  template = DEFAULT_TEMPLATE,
) {
  const base = (template || DEFAULT_TEMPLATE)
    .replaceAll("{product_name}", product.name)
    .replaceAll("{sku}", product.sku);

  if (!profile) return base;

  const etablissement = profile.nom_etablissement ? ` - ${profile.nom_etablissement}` : "";
  return [
    base,
    "--- Coordonnées Client ---",
    `Client : ${profile.nom} ${profile.prenom} | Établissement : ${formatInstitution(profile)}${etablissement}`,
    `Téléphone : ${profile.telephone} | Wilaya : ${profile.wilaya}`,
  ].join("\n");
}

export function cleanPhone(phone: string) {
  return phone.replace(/[^0-9]/g, "");
}

export function buildWhatsAppUrl(phone: string, message: string) {
  return `https://wa.me/${cleanPhone(phone)}?text=${encodeURIComponent(message)}`;
}
