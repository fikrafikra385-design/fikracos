"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { PalletShowcase, type ShowcaseItem } from "@/components/graphics/pallet-showcase";
import { useParacos } from "@/components/paracos-provider";
import type { CatalogStats } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ stats, showcase }: { stats: CatalogStats; showcase: ShowcaseItem[] }) {
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const { session } = useParacos();

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        };

  return (
    <section id="accueil" className={`pf-hero b2b-hero ${paused ? "motion-paused" : ""}`}>
      <div className="pf-hero-inner">
        <div className="pf-hero-copy">
          <motion.div className="pf-eyebrow" {...rise(0)}>
            <span /> GROSSISTE PARAPHARMACEUTIQUE &amp; MÉDICAL · ALGÉRIE
          </motion.div>
          <motion.h1 {...rise(0.08)}>
            Votre fournisseur et grossiste parapharmaceutique
            <br />
            <span>
              de référence en Algérie.
              <svg viewBox="0 0 460 30" fill="none" aria-hidden="true">
                <path
                  d="M4 20C98 0 292 0 451 13M32 27C164 9 322 10 420 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  pathLength="1"
                />
              </svg>
            </span>
          </motion.h1>
          <motion.p {...rise(0.16)}>
            Distribution directe pour pharmacies, parapharmacies, cabinets médicaux et dentaires. Disponibilité en
            volume garantie. Les tarifs de gros sont communiqués sur demande, par un commercial, directement sur
            WhatsApp.
          </motion.p>
          <motion.div className="pf-hero-actions" {...rise(0.24)}>
            <a className="pf-button" href="#catalogue">
              Parcourir le catalogue <ArrowUpRight size={19} />
            </a>
            {!session && (
              <Link className="pf-text-link" href="/auth/register">
                Ouvrir un compte pro <ArrowUpRight size={14} />
              </Link>
            )}
          </motion.div>
          <motion.dl className="b2b-hero-facts" {...rise(0.32)}>
            <div>
              <dt>Prix</dt>
              <dd>Sur devis, réservés aux pros</dd>
            </div>
            <div>
              <dt>Commande</dt>
              <dd>WhatsApp, message pré-rempli</dd>
            </div>
            <div>
              <dt>Couverture</dt>
              <dd>58 wilayas</dd>
            </div>
          </motion.dl>
        </div>

        <div className="pf-art b2b-hero-art">
          <span className="pf-art-index">01 / CONDITIONNEMENT DE GROS</span>
          <PalletShowcase items={showcase} paused={paused} />
          <div className="pf-art-bottom">
            <span>
              {stats.products.toLocaleString("fr-DZ")} RÉFÉRENCES ACTIVES · {stats.brands.toLocaleString("fr-DZ")} LABORATOIRES
            </span>
            {!reduce && showcase.length > 1 && (
              <button
                type="button"
                onClick={() => setPaused(!paused)}
                aria-label={paused ? "Reprendre l’animation" : "Mettre l’animation en pause"}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </button>
            )}
          </div>
        </div>
      </div>
      <a href="#rayons" className="pf-scroll">
        <ArrowDown size={15} /> DÉCOUVRIR L’OFFRE PRO
      </a>
    </section>
  );
}
