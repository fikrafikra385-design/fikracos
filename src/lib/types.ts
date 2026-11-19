export type InstitutionType = 
  | "PHARMACIE" 
  | "MEDECIN" 
  | "MEDECIN_DENTISTE" 
  | "PARAPHARMACIE" 
  | "AUTRE";

export interface UserProfile {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  telephone: string;
  institution_type: InstitutionType;
  institution_other_details?: string | null;
  nom_etablissement?: string | null;
  wilaya: string;
  commune?: string | null;
  is_active: boolean;
  is_email_confirmed: boolean;
  role?: "admin" | "client";
  created_at: string;
}

export interface CategoryB2B {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sort_order: number;
}

export interface ProductB2B {
  id: string;
  parafikra_original_id: string;
  name: string;
  slug: string;
  brand?: string;
  description: string;
  long_description?: string;
  ingredients?: string;
  usage?: string;
  sku: string;
  barcode?: string;
  images: string[];
  category_id: string;
  category_name?: string;
  packaging?: string;
  is_b2b_visible: boolean;
  created_at?: string;
}

export interface WhatsAppLeadEvent {
  id?: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  profile_id?: string;
  client_name?: string;
  institution_type?: string;
  generated_message: string;
  meta_event_id?: string;
  ip_hash?: string;
  user_agent?: string;
  created_at?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  website?: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: { products: number };
}
