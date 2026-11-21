"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { InstitutionGlyph } from "@/components/graphics/institution-glyph";
import { SectionHeading } from "./section-heading";
import type { InstitutionType } from "@/lib/types";
import { useI18n } from "@/components/i18n-provider";

const AUDIENCES: Array<{ type: InstitutionType; key: "pharma" | "med" | "dent" | "para" | "labo" }> = [
  { type: "PHARMACIE", key: "pharma" },
  { type: "MEDECIN", key: "med" },
  { type: "MEDECIN_DENTISTE", key: "dent" },
  { type: "PARAPHARMACIE", key: "para" },
  { type: "LABORATOIRE", key: "labo" },
];

/**
 * Ruled specification grid: one column per profession, hairline separators,
 * serif index, line glyph in a drafting frame. Hover inverts the column to
 * ink blue. Each column links to sign-up with that institution preselected.
 */
export function Audience() {
  const reduce = useReducedMotion();
  const { t } = useI18n();
  const total = String(AUDIENCES.length).padStart(2, "0");

  return (
    <section id="rayons" className="b2b-section b2b-audience">
      <div className="b2b-container">
        <SectionHeading eyebrow={t("aud.eyebrow")} title={t("aud.title")} accent={t("aud.accent")} lead={t("aud.lead")} />

        <div className="b2b-aud-grid">
          {AUDIENCES.map((a, i) => {
            const label = t(`inst.${a.type}` as const);
            return (
              <motion.article
                key={a.type}
                className="b2b-aud"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="b2b-aud-top">
                  <span className="b2b-aud-index">
                    {String(i + 1).padStart(2, "0")}
                    <small>/{total}</small>
                  </span>
                  <span className="b2b-aud-frame" aria-hidden="true">
                    <InstitutionGlyph type={a.type} size={46} />
                  </span>
                </div>

                <h3>{t(`aud.${a.key}Title` as const)}</h3>
                <p>{t(`aud.${a.key}Text` as const)}</p>

                <ul>
                  {t(`aud.${a.key}Needs` as const)
                    .split("|")
                    .map((need) => (
                      <li key={need}>{need}</li>
                    ))}
                </ul>

                <Link className="b2b-aud-link" href={`/auth/register?type=${a.type}`}>
                  <span>{t("aud.cta", { type: label.toLowerCase() })}</span>
                  <ArrowUpRight size={15} className="b2b-flip" />
                </Link>
              </motion.article>
            );
          })}
        </div>

        <p className="b2b-audience-other">
          {t("aud.other")}{" "}
          <Link href="/auth/register?type=AUTRE">
            {t("aud.create")} <ArrowUpRight size={13} className="b2b-flip" />
          </Link>
        </p>
      </div>
    </section>
  );
}
