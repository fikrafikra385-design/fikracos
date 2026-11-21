"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, CheckCheck } from "lucide-react";
import { useParacos } from "@/components/paracos-provider";
import type { ProductB2B, UserProfile } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { useI18n } from "@/components/i18n-provider";

/** Illustration only: clearly labelled as an example in the UI. */
const EXAMPLE_PROFILE: UserProfile = {
  id: "example",
  email: "exemple@pharmacie.dz",
  nom: "BENALI",
  prenom: "Amina",
  telephone: "0550 00 00 00",
  institution_type: "PHARMACIE",
  institution_other_details: null,
  nom_etablissement: "Pharmacie (exemple)",
  wilaya: "16 - Alger",
  commune: null,
  is_active: true,
  is_email_confirmed: true,
  created_at: "",
};

export function WhatsAppDemo({ product }: { product: Pick<ProductB2B, "name" | "sku"> | null }) {
  const { messageFor, profile, session } = useParacos();
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const [mode, setMode] = useState<"visitor" | "pro">("pro");
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, margin: "-120px" });
  const sample = product ?? { name: "BIODERMA SENSIBIO H2O 500ML", sku: "REF-0001" };

  const message = useMemo(
    () => messageFor(sample, mode === "pro" ? (profile ?? EXAMPLE_PROFILE) : null),
    [messageFor, sample, mode, profile],
  );
  const [typed, setTyped] = useState(reduce ? message.length : 0);

  useEffect(() => {
    if (reduce || !inView) {
      setTyped(message.length);
      return;
    }
    setTyped(0);
    const controls = animate(0, message.length, {
      duration: Math.min(2.6, message.length / 70),
      ease: "linear",
      onUpdate: (v) => setTyped(Math.round(v)),
    });
    return () => controls.stop();
  }, [message, inView, reduce]);

  const done = typed >= message.length;

  return (
    <section className="b2b-section b2b-demo">
      <div className="b2b-container b2b-demo-grid">
        <div>
          <SectionHeading
            eyebrow={t("demo.eyebrow")}
            title={t("demo.title")}
            accent={t("demo.accent")}
            lead={t("demo.lead")}
          />
          <div className="b2b-demo-switch" role="tablist" aria-label={t("demo.tabs")}>
            <button type="button" role="tab" aria-selected={mode === "visitor"} onClick={() => setMode("visitor")}>
              {t("demo.visitor")}
            </button>
            <button type="button" role="tab" aria-selected={mode === "pro"} onClick={() => setMode("pro")}>
              {t("demo.pro")}
            </button>
            <motion.span
              className="b2b-demo-thumb"
              animate={{ x: mode === "visitor" ? 0 : lang === "ar" ? "-100%" : "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
            />
          </div>
          {!session && (
            <Link className="pf-button b2b-demo-cta" href="/auth/register">
              {t("demo.cta")} <ArrowUpRight size={18} className="b2b-flip" />
            </Link>
          )}
        </div>

        <div ref={ref} className="b2b-phone" aria-label={t("demo.phoneAria")}>
          <div className="b2b-phone-top">
            <span className="b2b-phone-avatar">P</span>
            <div>
              <strong>{t("demo.service")}</strong>
              <small>{done ? t("demo.online") : t("demo.typing")}</small>
            </div>
          </div>
          <div className="b2b-phone-chat">
            <span className="b2b-phone-day">{t("demo.today")}</span>
            <div className="b2b-bubble" dir="ltr" lang="fr">
              <pre>
                {message.slice(0, typed)}
                {!done && <span className="b2b-caret" aria-hidden="true" />}
              </pre>
              <span className="b2b-bubble-meta">
                {done ? <CheckCheck size={14} /> : <Check size={14} />}
              </span>
            </div>
            {mode === "pro" && !profile && <p className="b2b-phone-note">{t("demo.example")}</p>}
          </div>
          <div className="b2b-phone-input">
            <span>{t("demo.input")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
