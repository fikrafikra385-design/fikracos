import Image from "next/image";
import type { BrandItem } from "@/lib/types";
import type { Translate } from "@/lib/i18n/dictionary";

/** Partner laboratories from ParaFikra's "Brand" table, as a two-row marquee. */
export function BrandWall({ brands, fallback, t }: { brands: BrandItem[]; fallback: string[]; t: Translate }) {
  const items: BrandItem[] = brands.length
    ? brands
    : fallback.map((name) => ({ id: name, name, slug: name, logo: null }));
  if (!items.length) return null;

  const half = Math.ceil(items.length / 2);
  const rows = items.length > 10 ? [items.slice(0, half), items.slice(half)] : [items];

  return (
    <section id="laboratoires" className="b2b-brands" aria-labelledby="brands-title">
      <div className="b2b-container b2b-brands-head">
        <span className="pf-eyebrow">
          <span /> {t("brands.eyebrow")}
        </span>
        <h2 id="brands-title">
          {t("brands.title")} <em>{t("brands.accent")}</em>
        </h2>
      </div>
      {rows.map((row, r) => (
        <div key={r} className={`b2b-marquee ${r === 1 ? "is-reverse" : ""}`} dir="ltr">
          <div className="b2b-marquee-track">
            {[...row, ...row].map((brand, i) => (
              <span key={`${brand.id}-${i}`} className="b2b-brand" aria-hidden={i >= row.length}>
                {brand.logo ? (
                  <Image src={brand.logo} alt={brand.name} width={120} height={40} />
                ) : (
                  <span>{brand.name}</span>
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
