export const INSTITUTION_TYPES = [
  "PHARMACIE",
  "MEDECIN",
  "MEDECIN_DENTISTE",
  "PARAPHARMACIE",
  "LABORATOIRE",
  "AUTRE",
] as const;

export type InstitutionType = (typeof INSTITUTION_TYPES)[number];

export const INSTITUTION_LABELS: Record<InstitutionType, string> = {
  PHARMACIE: "Pharmacie",
  MEDECIN: "Médecin",
  MEDECIN_DENTISTE: "Médecin dentiste",
  PARAPHARMACIE: "Parapharmacie",
  LABORATOIRE: "Laboratoire",
  AUTRE: "Autre",
};

export interface UserProfile {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone: string;
  institution_type: InstitutionType;
  institution_other_details: string | null;
  nom_etablissement: string | null;
  wilaya: string;
  commune: string | null;
  is_active: boolean;
  is_email_confirmed: boolean;
  created_at: string;
  updated_at?: string;
}

/** Session as seen by the client. `isAdmin` comes from ParaFikra's "Profile".role. */
export interface SessionInfo {
  userId: string;
  email: string;
  profile: UserProfile | null;
  isAdmin: boolean;
  /** ParaFikra staff display name, when the user is staff. */
  staffName?: string | null;
}

export interface CategoryB2B {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  product_count: number;
}

/** A catalog row from the `b2b_products` view. Deliberately has no price/lot fields. */
export interface ProductB2B {
  id: string;
  parafikra_original_id: string;
  name: string;
  slug: string;
  brand: string | null;
  description: string;
  long_description: string | null;
  ingredients: string | null;
  usage: string | null;
  sku: string;
  barcode: string | null;
  images: string[];
  category_id: string;
  category_name: string;
  category_slug: string;
  packaging: string | null;
  is_new: boolean;
  is_bestseller: boolean;
  prescription_required: boolean;
  is_b2b_visible: boolean;
  created_at: string;
}

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
}

export interface B2BSettings {
  whatsapp_phone_number: string;
  default_message_template: string;
  meta_pixel_id: string;
  commercial_phone: string | null;
  commercial_email: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
}

export interface CatalogStats {
  products: number;
  brands: number;
  categories: number;
}
