"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { useI18n } from "@/components/i18n-provider";

const QUESTIONS = ["1", "2", "3", "4", "5"] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const { t } = useI18n();

  return (
    <section id="questions" className="b2b-section b2b-faq">
      <div className="b2b-container b2b-faq-grid">
        <SectionHeading
          eyebrow={t("faq.eyebrow")}
          title={t("faq.title")}
          accent={t("faq.accent")}
        />
        <div className="b2b-faq-list">
          {QUESTIONS.map((n, i) => {
            const isOpen = open === i;
            return (
              <div key={n} className={`b2b-faq-item ${isOpen ? "is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {t(`faq.q${n}` as const)}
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
                      <p>{t(`faq.a${n}` as const)}</p>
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
