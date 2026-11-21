"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { InstitutionGlyph } from "@/components/graphics/institution-glyph";
import { SectionHeading } from "./section-heading";
import type { InstitutionType } from "@/lib/types";

const AUDIENCES: Array<{ type: InstitutionType; title: string; text: string; needs: string[] }> = [
  {
    type: "PHARMACIE",
    title: "Pharmacies d’officine",
    text: "Réassort dermocosmétique et compléments au carton, sans passer par plusieurs dépositaires.",
    needs: ["Dermocosmétique", "Compléments", "Puériculture"],
  },
  {
    type: "MEDECIN",
    title: "Médecins & cabinets",
    text: "Consommables, dispositifs médicaux et produits conseillés à vos patients, livrés au cabinet.",
    needs: ["Dispositifs médicaux", "Hygiène", "Soins"],
  },
  {
    type: "MEDECIN_DENTISTE",
    title: "Chirurgiens-dentistes",
    text: "Hygiène bucco-dentaire, désinfection et petit matériel pour le fauteuil et la revente.",
    needs: ["Bucco-dentaire", "Désinfection", "Matériel"],
  },
  {
    type: "PARAPHARMACIE",
    title: "Parapharmacies",
    text: "Les gammes des grands laboratoires en volume, avec les fiches produits pour vos rayons.",
    needs: ["Grandes marques", "Volumes", "Fiches produits"],
  },
];

export function Audience() {
  const reduce = useReducedMotion();
  return (
    <section id="rayons" className="b2b-section b2b-audience">
      <div className="b2b-container">
        <SectionHeading
          eyebrow="POUR QUI"
          title="Un seul fournisseur pour"
          accent="chaque profession de santé."
          lead="Paracos est réservé aux professionnels. Le compte pro identifie votre établissement : le commercial sait à qui il répond avant même d’ouvrir la conversation."
        />
        <div className="b2b-audience-grid">
          {AUDIENCES.map((a, i) => (
            <motion.article
              key={a.type}
              className="b2b-audience-card"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="b2b-audience-icon">
                <InstitutionGlyph type={a.type} size={44} />
              </div>
              <span className="b2b-audience-index">0{i + 1}</span>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <ul>
                {a.needs.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
        <p className="b2b-audience-other">
          Laboratoires : choisissez « Laboratoire » à l’inscription. Clinique ou centre de soins : « Autre ».{" "}
          <Link href="/auth/register">
            Créer un compte <ArrowUpRight size={13} />
          </Link>
        </p>
      </div>
    </section>
  );
}
