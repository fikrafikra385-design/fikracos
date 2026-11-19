"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone, Mail, ShieldCheck, MapPin } from "lucide-react";
import { CareRitual } from "./care-ritual";
import { useLanguage } from "@/components/store/language-provider";
import { useStorefrontSettings } from "@/components/store/storefront-settings-provider";

export function Footer() {
  const { t } = useLanguage();
  const settings = useStorefrontSettings();

  return (
    <>
      {/* Wholesale Philosophy Section */}
      <section id="philosophie" className="pf-philosophy">
        <CareRitual />
        <div>
          <span className="pf-eyebrow">
            <span /> L’ENGAGEMENT DE GROS PARACOS
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-[#073570] tracking-tight mt-3">
            La sérénité d’un approvisionnement sans faille.
          </h2>
          <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#697c94]">
            Paracos a été conçu pour répondre aux exigences réglementaires et logistiques
            des pharmaciens d’officine, chirurgiens-dentistes et professionnels de santé en Algérie.
            Tous nos lots sont issus de circuits officiels contrôlés, stockés aux normes et
            expédiés sous emballage scellé avec bordereau de livraison conforme.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a className="pf-button" href="/#boutique">
              Explorer les références de gros <ArrowUpRight size={17} />
            </a>
            <Link className="pf-text-link" href="/auth/register">
              Ouvrir un compte professionnel
            </Link>
          </div>
        </div>
      </section>

      {/* Main B2B Footer */}
      <footer id="contact" className="pf-footer bg-[#073570] text-white">
        <div className="pf-footer-top">
          <div>
            <span className="pf-eyebrow text-blue-200">
              <span className="bg-blue-400" /> CONTACT COMMERCIAL & DÉPARTEMENT GROS
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif mt-2">
              Une commande en volume ? Parlons-en directement.
              <a href={`tel:${settings.phone}`} aria-label="Appeler la centrale Paracos">
                <ArrowUpRight className="inline-block ml-2 text-blue-300" />
              </a>
            </h2>
          </div>

          <div className="pf-footer-contact">
            <a href={`tel:${settings.phone}`} className="flex items-center gap-2 hover:text-blue-200 transition-colors">
              <Phone size={19} />
              <span>{settings.phone} (Ligne Commandes Gros)</span>
            </a>
            <a href="mailto:contact@paracos.dz" className="mt-2 text-sm flex items-center gap-2 hover:text-blue-200 transition-colors">
              <Mail size={16} />
              <span>contact@paracos.dz</span>
            </a>
            <p className="mt-3 text-xs text-blue-200/80 leading-relaxed">
              Expédition quotidienne vers les 58 Wilayas d’Algérie depuis notre hub central.
            </p>
          </div>
        </div>

        <div className="pf-footer-bottom border-t border-white/10 pt-6 mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-200/70">
          <Link href="/#accueil" className="shrink-0">
            <Image
              src="/paracos-logo.svg"
              width={140}
              height={44}
              alt="Paracos Pro"
              className="brightness-0 invert opacity-90 h-8 w-auto"
            />
          </Link>
          <span>
            © {new Date().getFullYear()} Paracos Pro — Centrale de Gros Parapharmaceutique & Médicale. Tous droits réservés.
          </span>
          <div className="flex items-center gap-4 text-white">
            <a href="/#boutique" className="hover:underline">Catalogue Gros ↗</a>
            <Link href="/auth/register" className="hover:underline">Inscription B2B ↗</Link>
            <Link href="/admin" className="hover:underline">Espace Admin ↗</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
