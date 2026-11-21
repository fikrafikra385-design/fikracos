"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { SectionHeading } from "./section-heading";

const QUESTIONS = [
  {
    q: "Pourquoi les prix ne sont-ils pas affichés ?",
    a: "Les tarifs de gros varient selon les volumes, le laboratoire et votre type d’établissement. Ils sont réservés aux professionnels et communiqués par le service commercial en réponse à votre demande WhatsApp.",
  },
  {
    q: "Qui peut ouvrir un compte ?",
    a: "Les pharmacies d’officine, médecins, chirurgiens-dentistes, parapharmacies et laboratoires. Les autres structures de santé choisissent « Autre » et précisent leur activité. L’administration peut vérifier et requalifier chaque compte.",
  },
  {
    q: "Le compte est-il obligatoire pour commander ?",
    a: "Non. Sans compte, la demande WhatsApp contient le produit et sa référence. Avec un compte confirmé, elle inclut aussi vos coordonnées professionnelles, ce qui évite les échanges préalables.",
  },
  {
    q: "Les produits sont-ils les mêmes que sur ParaFikra ?",
    a: "Oui. Paracos lit directement le catalogue ParaFikra. Une fiche ajoutée ou modifiée côté ParaFikra apparaît ici sans intervention.",
  },
  {
    q: "Comment se passe la livraison ?",
    a: "Après confirmation du devis, la marchandise est expédiée au carton vers votre officine ou votre cabinet, dans les 58 wilayas. Les délais sont précisés par le commercial.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();

  return (
    <section id="questions" className="b2b-section b2b-faq">
      <div className="b2b-container b2b-faq-grid">
        <SectionHeading
          eyebrow="QUESTIONS FRÉQUENTES"
          title="Ce que les professionnels"
          accent="nous demandent."
        />
        <div className="b2b-faq-list">
          {QUESTIONS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className={`b2b-faq-item ${isOpen ? "is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {item.q}
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${i}`}
                      key="content"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p>{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
