"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { PalletShowcase, type ShowcaseItem } from "@/components/graphics/pallet-showcase";
import { useParacos } from "@/components/paracos-provider";
import { useI18n } from "@/components/i18n-provider";
import type { CatalogStats } from "@/lib/types";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ stats, showcase }: { stats: CatalogStats; showcase: ShowcaseItem[] }) {
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const { session } = useParacos();
  const { t } = useI18n();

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
            <span /> {t("hero.eyebrow")}
          </motion.div>
          <motion.h1 {...rise(0.08)}>
            {t("hero.title1")}
            <br />
            <span>
              {t("hero.title2")}
              <svg viewBox="0 0 460 30" fill="none" aria-hidden="true">
                <path d="M4 20C98 0 292 0 451 13M32 27C164 9 322 10 420 18" stroke="currentColor" strokeWidth="2" pathLength="1" />
              </svg>
            </span>
          </motion.h1>
          <motion.p {...rise(0.16)}>{t("hero.lead")}</motion.p>
          <motion.div className="pf-hero-actions" {...rise(0.24)}>
            <a className="pf-button" href="#catalogue">
              {t("hero.cta")} <ArrowUpRight size={19} className="b2b-flip" />
            </a>
            {!session && (
              <Link className="pf-text-link" href="/auth/register">
                {t("hero.openAccount")} <ArrowUpRight size={14} className="b2b-flip" />
              </Link>
            )}
          </motion.div>
          <motion.dl className="b2b-hero-facts" {...rise(0.32)}>
            <div>
              <dt>{t("hero.factPriceT")}</dt>
              <dd>{t("hero.factPrice")}</dd>
            </div>
            <div>
              <dt>{t("hero.factOrderT")}</dt>
              <dd>{t("hero.factOrder")}</dd>
            </div>
            <div>
              <dt>{t("hero.factCoverT")}</dt>
              <dd>{t("hero.factCover")}</dd>
            </div>
          </motion.dl>
        </div>

        <div className="pf-art b2b-hero-art">
          <span className="pf-art-index">{t("hero.artIndex")}</span>
          <PalletShowcase items={showcase} paused={paused} />
          <div className="pf-art-bottom">
            <span>
              {t("hero.artStats", {
                products: stats.products.toLocaleString("fr-DZ"),
                brands: stats.brands.toLocaleString("fr-DZ"),
              })}
            </span>
            {!reduce && showcase.length > 1 && (
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? t("hero.resume") : t("hero.pause")}>
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </button>
            )}
          </div>
        </div>
      </div>
      <a href="#rayons" className="pf-scroll">
        <ArrowDown size={15} /> {t("hero.scroll")}
      </a>
    </section>
  );
}
