import { ProductB2B, UserProfile } from "./types";

export const DEFAULT_WHATSAPP_NUMBER = 
  process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "213550000000";

export function formatInstitutionLabel(type?: string, precision?: string | null): string {
  switch (type) {
    case "PHARMACIE":
      return "Pharmacie d'officine";
    case "MEDECIN":
      return "Médecin praticien";
    case "MEDECIN_DENTISTE":
      return "Chirurgien-dentiste";
    case "PARAPHARMACIE":
      return "Parapharmacie";
    case "AUTRE":
      return precision ? `Autre (${precision})` : "Autre établissement";
    default:
      return "Professionnel de santé";
  }
}

export function buildWhatsAppMessage(
  product: ProductB2B,
  profile?: UserProfile | null
): string {
  const baseMessage = `Bonjour, je veux savoir si ce produit ${product.name} (Réf: ${product.sku}) est disponible en gros et pour quel prix ?`;

  if (!profile) {
    return baseMessage;
  }

  const institution = formatInstitutionLabel(
    profile.institution_type,
    profile.institution_other_details
  );
  const etablissement = profile.nom_etablissement ? ` - ${profile.nom_etablissement}` : "";

  return `${baseMessage}

--- Coordonnées Professionnelles ---
Client : ${profile.nom.toUpperCase()} ${profile.prenom}
Établissement : ${institution}${etablissement}
Téléphone : ${profile.telephone}
Wilaya : ${profile.wilaya}`;
}

export function buildWhatsAppUrl(
  product: ProductB2B,
  profile?: UserProfile | null,
  phoneNumber = DEFAULT_WHATSAPP_NUMBER
): string {
  const cleanedPhone = phoneNumber.replace(/[^0-9]/g, "");
  const message = buildWhatsAppMessage(product, profile);
  return `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Triggers Meta Pixel Lead event and posts to internal analytics
 */
export async function trackAndOpenWhatsApp(
  product: ProductB2B,
  profile?: UserProfile | null
) {
  const eventId = typeof crypto !== "undefined" && crypto.randomUUID 
    ? crypto.randomUUID() 
    : `lead_${Date.now()}`;

  const message = buildWhatsAppMessage(product, profile);

  // 1. Meta Pixel event if available on window
  if (typeof window !== "undefined" && (window as any).fbq) {
    (window as any).fbq(
      "track",
      "Lead",
      {
        content_name: product.name,
        content_category: product.category_name,
        content_ids: [product.sku],
        status: "whatsapp_opened",
        currency: "DZD",
      },
      { eventID: eventId }
    );
  }

  // 2. Asynchronous internal Supabase analytics call
  try {
    fetch("/api/analytics/whatsapp-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        profile_id: profile?.id || null,
        client_name: profile ? `${profile.nom} ${profile.prenom}` : null,
        institution_type: profile?.institution_type || null,
        generated_message: message,
        meta_event_id: eventId,
      }),
    }).catch(() => {});
  } catch (err) {
    // Non-blocking
  }

  // 3. Open WhatsApp link
  const url = buildWhatsAppUrl(product, profile);
  window.open(url, "_blank", "noopener,noreferrer");
}
