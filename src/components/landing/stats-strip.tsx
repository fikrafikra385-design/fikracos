"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import type { CatalogStats } from "@/lib/types";
import { useI18n } from "@/components/i18n-provider";

function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView || reduce) {
      setShown(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return <span ref={ref}>{shown.toLocaleString("fr-DZ")}</span>;
}

/** Real figures from the shared catalog. Nothing here is invented. */
export function StatsStrip({ stats }: { stats: CatalogStats }) {
  const { t } = useI18n();
  const items = [
    { value: stats.products, label: t("stats.products"), note: t("stats.productsNote") },
    { value: stats.brands, label: t("stats.brands"), note: t("stats.brandsNote") },
    { value: stats.categories, label: t("stats.categories"), note: t("stats.categoriesNote") },
    { value: 58, label: t("stats.wilayas"), note: t("stats.wilayasNote") },
  ];
  return (
    <section className="b2b-stats" aria-label={t("stats.aria")}>
      {items.map((item) => (
        <div key={item.label}>
          <strong>
            <Counter value={item.value} />
          </strong>
          <span>{item.label}</span>
          <small>{item.note}</small>
        </div>
      ))}
    </section>
  );
}
