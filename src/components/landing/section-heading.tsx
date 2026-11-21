"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Section heading in ParaFikra style: eyebrow dot, light title with a serif italic accent. */
export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  align = "left",
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  const reduce = useReducedMotion();
  return (
    <motion.header
      className={`b2b-heading ${align === "center" ? "is-center" : ""} ${tone === "dark" ? "is-dark" : ""}`}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="pf-eyebrow">
        <span /> {eyebrow}
      </span>
      <h2>
        {title} {accent && <em>{accent}</em>}
      </h2>
      {lead && <p>{lead}</p>}
    </motion.header>
  );
}
