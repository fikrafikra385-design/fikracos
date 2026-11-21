"use client";

import Image from "next/image";
import { memo } from "react";
import { FileText, PackageCheck } from "lucide-react";
import { useParacos } from "@/components/paracos-provider";
import { useUI } from "@/lib/store/ui";
import type { ProductB2B } from "@/lib/types";
import { WhatsAppIcon } from "./whatsapp-icon";
import { useI18n } from "@/components/i18n-provider";

/** SRS 9.2: HD visual, brand, name, category and the WhatsApp action. No price, no lot. */
export const ProductCard = memo(function ProductCard({ product, priority = false }: { product: ProductB2B; priority?: boolean }) {
  const openProduct = useUI((s) => s.openProduct);
  const { orderOnWhatsApp } = useParacos();
  const { t } = useI18n();
  const image = product.images[0];

  return (
    <article className="b2b-card">
      <button type="button" className="b2b-card-media" onClick={() => openProduct(product.id, product)} aria-label={t("card.sheetOf", { name: product.name })}>
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 760px) 50vw, (max-width: 1200px) 33vw, 22vw"
          />
        ) : (
          <span className="b2b-card-placeholder" aria-hidden="true">
            <PackageCheck size={28} strokeWidth={1.2} />
          </span>
        )}
        {product.is_new && <span className="b2b-card-flag">{t("card.new")}</span>}
      </button>

      <div className="b2b-card-body">
        <div className="b2b-card-meta">
          <span>{product.brand || product.category_name}</span>
          <code dir="ltr">{product.sku}</code>
        </div>
        <h3>
          <button type="button" onClick={() => openProduct(product.id, product)}>
            {product.name}
          </button>
        </h3>
        <p className="b2b-card-category">{product.category_name}</p>
        {product.packaging && (
          <p className="b2b-card-pack">
            <PackageCheck size={13} /> {product.packaging}
          </p>
        )}
        <div className="b2b-card-actions">
          <button type="button" className="b2b-wa" onClick={() => orderOnWhatsApp(product)}>
            <WhatsAppIcon />
            <span>{t("card.order")}</span>
          </button>
          <button
            type="button"
            className="b2b-icon-btn"
            onClick={() => openProduct(product.id, product)}
            aria-label={t("card.sheet")}
            title={t("card.sheet")}
          >
            <FileText size={16} />
          </button>
        </div>
      </div>
    </article>
  );
});
