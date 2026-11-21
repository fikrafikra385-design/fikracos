"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import type { CatalogStats } from "@/lib/types";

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
  const items = [
    { value: stats.products, label: "Références disponibles", note: "Même catalogue que ParaFikra" },
    { value: stats.brands, label: "Laboratoires & marques", note: "Circuits officiels" },
    { value: stats.categories, label: "Rayons spécialisés", note: "Dermo, compléments, matériel" },
    { value: 58, label: "Wilayas desservies", note: "Livraison au carton" },
  ];
  return (
    <section className="b2b-stats" aria-label="Le catalogue en chiffres">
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
