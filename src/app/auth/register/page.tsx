"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Mail, Lock, User, Phone, MapPin, CheckCircle2, AlertCircle, ArrowLeft, ArrowUpRight } from "lucide-react";
import { InstitutionType } from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const ALGERIA_WILAYAS = [
  "01 - Adrar", "02 - Chlef", "03 - Laghouat", "04 - Oum El Bouaghi", "05 - Batna",
  "06 - Béjaïa", "07 - Biskra", "08 - Béchar", "09 - Blida", "10 - Bouira",
  "11 - Tamanrasset", "12 - Tébessa", "13 - Tlemcen", "14 - Tiaret", "15 - Tizi Ouzou",
  "16 - Alger", "17 - Djelfa", "18 - Jijel", "19 - Sétif", "20 - Saïda",
  "21 - Skikda", "22 - Sidi Bel Abbès", "23 - Annaba", "24 - Guelma", "25 - Constantine",
  "26 - Médéa", "27 - Mostaganem", "28 - M'Sila", "29 - Mascara", "30 - Ouargla",
  "31 - Oran", "32 - El Bayadh", "33 - Illizi", "34 - Bordj Bou Arreridj", "35 - Boumerdès",
  "36 - El Tarf", "37 - Tindouf", "38 - Tissemsilt", "39 - El Oued", "40 - Khenchela",
  "41 - Souk Ahras", "42 - Tipaza", "43 - Mila", "44 - Aïn Defla", "45 - Naâma",
  "46 - Aïn Témouchent", "47 - Ghardaïa", "48 - Relizane", "49 - Timimoun", "50 - Bordj Badji Mokhtar",
  "51 - Ouled Djellal", "52 - Béni Abbès", "53 - In Salah", "54 - In Guezzam", "55 - Touggourt",
  "56 - Djanet", "57 - El M'Ghair", "58 - El Meniaa"
];

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    telephone: "",
    institution_type: "PHARMACIE" as InstitutionType,
    institution_other_details: "",
    nom_etablissement: "",
    wilaya: "16 - Alger",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (formData.institution_type === "AUTRE" && !formData.institution_other_details.trim()) {
      setError("Veuillez préciser la nature de votre institution médicale ou établissement.");
      setLoading(false);
      return;
    }

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              nom: formData.nom,
              prenom: formData.prenom,
              telephone: formData.telephone,
              institution_type: formData.institution_type,
              institution_other_details: formData.institution_other_details,
              nom_etablissement: formData.nom_etablissement,
              wilaya: formData.wilaya,
            },
          },
        });
        if (authError) throw authError;
      }

      // Store local profile
      const newProfile = {
        id: `usr_${Date.now()}`,
        email: formData.email,
        nom: formData.nom,
        prenom: formData.prenom,
        telephone: formData.telephone,
        institution_type: formData.institution_type,
        institution_other_details: formData.institution_other_details,
        nom_etablissement: formData.nom_etablissement,
        wilaya: formData.wilaya,
        is_active: true,
        is_email_confirmed: true,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem("paracos_user_profile", JSON.stringify(newProfile));

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Erreur lors de la création du compte.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link href="/" className="inline-block">
          <Image
            src="/paracos-logo.svg"
            width={180}
            height={50}
            alt="Paracos Pro"
            priority
            className="h-10 w-auto mx-auto"
          />
        </Link>
        <h2 className="mt-6 text-2xl font-serif text-[#073570] font-semibold">
          Inscription Professionnelle B2B
        </h2>
        <p className="mt-1.5 text-xs text-muted-foreground max-w-sm mx-auto">
          Réservé aux officines, médecins, chirurgiens-dentistes et parapharmacies en Algérie.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="rounded-2xl border border-[#073570]/10 bg-card p-6 sm:p-8 shadow-sm">
          {success ? (
            <div className="space-y-4 text-center py-6">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="size-8" />
              </div>
              <h3 className="text-lg font-serif text-[#073570] font-semibold">
                Compte Professionnel Créé avec Succès !
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Votre profil a été enregistré. Un email de confirmation a été envoyé à <strong>{formData.email}</strong>.
                Vos coordonnées seront automatiquement incluses dans vos demandes de gros WhatsApp.
              </p>
              <div className="pt-4">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#073570] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#154687] transition-all"
                >
                  <span>Accéder au catalogue de gros</span>
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Institution Type (Critical Requirement) */}
              <div className="rounded-xl bg-[#073570]/5 p-3.5 border border-[#073570]/10 space-y-2">
                <label className="block font-semibold text-[#073570]">
                  Type d’établissement / Profession de santé *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "PHARMACIE", label: "Pharmacie d'officine" },
                    { value: "MEDECIN", label: "Médecin praticien" },
                    { value: "MEDECIN_DENTISTE", label: "Chirurgien-dentiste" },
                    { value: "PARAPHARMACIE", label: "Parapharmacie" },
                    { value: "AUTRE", label: "Autre établissement" },
                  ].map((item) => (
                    <label
                      key={item.value}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        formData.institution_type === item.value
                          ? "bg-white border-[#073570] text-[#073570] font-semibold shadow-xs"
                          : "bg-white/60 border-border/80 text-muted-foreground hover:bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="institution_type"
                        value={item.value}
                        checked={formData.institution_type === item.value}
                        onChange={(e) =>
                          setFormData({ ...formData, institution_type: e.target.value as InstitutionType })
                        }
                        className="accent-[#073570]"
                      />
                      <span className="truncate">{item.label}</span>
                    </label>
                  ))}
                </div>

                {formData.institution_type === "AUTRE" && (
                  <div className="pt-2">
                    <label className="block text-[11px] font-medium text-foreground mb-1">
                      Précision obligatoire pour votre établissement *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.institution_other_details}
                      onChange={(e) =>
                        setFormData({ ...formData, institution_other_details: e.target.value })
                      }
                      placeholder="Ex: Clinique privée, Centre de soins, Grossiste répartiteur..."
                      className="w-full rounded-md border border-border bg-white px-3 py-1.5 text-xs text-foreground focus:border-[#073570] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Establishment Name */}
              <div>
                <label className="block font-medium text-foreground mb-1">
                  Nom de l’officine, cabinet ou établissement
                </label>
                <input
                  type="text"
                  value={formData.nom_etablissement}
                  onChange={(e) => setFormData({ ...formData, nom_etablissement: e.target.value })}
                  placeholder="Ex: Pharmacie de l’Espoir, Cabinet Dr. Benali..."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                />
              </div>

              {/* Nom & Prénom */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    placeholder="Benali"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={formData.prenom}
                    onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                    placeholder="Karim"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                  />
                </div>
              </div>

              {/* Phone & Wilaya */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Téléphone mobile (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    value={formData.telephone}
                    onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                    placeholder="0550 12 34 56"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Wilaya d’exercice *</label>
                  <select
                    value={formData.wilaya}
                    onChange={(e) => setFormData({ ...formData, wilaya: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-[#073570] focus:outline-none"
                  >
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Email & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-foreground mb-1">Email professionnel *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="docteur@domaine.dz"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-foreground mb-1">Mot de passe *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-[#073570] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#073570] py-3 text-xs font-semibold text-white shadow-xs hover:bg-[#154687] transition-all disabled:opacity-50 active:scale-[0.99] cursor-pointer"
              >
                <span>{loading ? "Création en cours..." : "Valider mon inscription professionnelle"}</span>
                <ArrowUpRight className="size-4" />
              </button>
            </form>
          )}

          <div className="border-t border-border mt-6 pt-4 text-center">
            <span className="text-xs text-muted-foreground">Vous avez déjà un compte ? </span>
            <Link href="/auth/login" className="text-xs font-semibold text-[#073570] hover:underline">
              Se connecter
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Retour au catalogue de gros</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
