"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    title: "Créez votre compte pro",
    text: "Type d’institution, établissement, wilaya. Confirmation par email, activation immédiate.",
    icon: (
      <>
        <rect x="6" y="9" width="28" height="22" rx="3" />
        <circle cx="15" cy="18" r="3.5" />
        <path d="M10 26c1-3 3-4.5 5-4.5s4 1.5 5 4.5M23 16h7M23 21h5" />
      </>
    ),
  },
  {
    title: "Choisissez vos références",
    text: "Recherche par nom, laboratoire ou SKU. Fiches complètes, sans prix public ni numéro de lot.",
    icon: (
      <>
        <rect x="5" y="6" width="11" height="11" rx="2" />
        <rect x="20" y="6" width="11" height="11" rx="2" />
        <rect x="5" y="21" width="11" height="11" rx="2" />
        <circle cx="26" cy="27" r="5" />
        <path d="m30 31 4 4" />
      </>
    ),
  },
  {
    title: "Envoyez la demande WhatsApp",
    text: "Un clic : le message part avec la référence et vos coordonnées professionnelles.",
    icon: (
      <>
        <path d="M8 30l2-6a12 12 0 1 1 5 4.5z" />
        <path d="M15 18h10M15 22h6" />
      </>
    ),
  },
  {
    title: "Recevez devis et livraison",
    text: "Le commercial confirme disponibilité et prix de gros, puis expédie au carton.",
    icon: (
      <>
        <path d="M4 12h20v15H4zM24 17h6l5 5v5H24" />
        <circle cx="11" cy="29" r="3" />
        <circle cx="29" cy="29" r="3" />
        <path d="M9 12V8h10v4" />
      </>
    ),
  },
];

export function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const [active, setActive] = useState(reduce ? STEPS.length - 1 : -1);

  useMotionValueEvent(progress, "change", (v) => {
    if (reduce) return;
    setActive(v < 0.02 ? -1 : Math.min(STEPS.length - 1, Math.floor(v * STEPS.length + 0.15)));
  });

  return (
    <section id="processus" className="b2b-section b2b-process">
      <div className="b2b-container">
        <SectionHeading
          eyebrow="COMMENT COMMANDER"
          title="Pas de panier, pas de paiement en ligne."
          accent="Une conversation."
          lead="Les prix de gros dépendent des volumes et du laboratoire. Paracos vous met en relation directe avec le service commercial, avec toute l’information nécessaire dans le premier message."
          align="center"
        />

        <div ref={ref} className="b2b-process-track">
          <svg className="b2b-process-line is-h" viewBox="0 0 1000 4" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" y1="2" x2="1000" y2="2" stroke="#073570" strokeOpacity=".12" vectorEffect="non-scaling-stroke" />
            <motion.line
              x1="0"
              y1="2"
              x2="1000"
              y2="2"
              stroke="#073570"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              style={reduce ? undefined : { pathLength: progress }}
            />
          </svg>
          <svg className="b2b-process-line is-v" viewBox="0 0 4 1000" preserveAspectRatio="none" aria-hidden="true">
            <line x1="2" y1="0" x2="2" y2="1000" stroke="#073570" strokeOpacity=".12" vectorEffect="non-scaling-stroke" />
            <motion.line
              x1="2"
              y1="0"
              x2="2"
              y2="1000"
              stroke="#073570"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              style={reduce ? undefined : { pathLength: progress }}
            />
          </svg>

          <ol className="b2b-process-steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className={i <= active ? "is-active" : ""}>
                <div className="b2b-process-icon">
                  <svg
                    viewBox="0 0 40 40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {step.icon}
                  </svg>
                </div>
                <span className="b2b-process-num">Étape {i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
