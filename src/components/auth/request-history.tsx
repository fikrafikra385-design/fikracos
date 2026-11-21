"use client";

import Image from "next/image";
import Link from "next/link";
import { PackageCheck, RotateCcw } from "lucide-react";
import { useParacos } from "@/components/paracos-provider";
import { useI18n } from "@/components/i18n-provider";
import { localeOf } from "@/lib/i18n/config";
import type { ProductB2B } from "@/lib/types";
import { WhatsAppIcon } from "@/components/landing/whatsapp-icon";

export interface HistoryItem {
  productId: string;
  name: string;
  sku: string;
  count: number;
  lastAt: string;
  /** Current catalog row, or null when the product is no longer offered. */
  product: ProductB2B | null;
}

/** Products the client requested on WhatsApp, newest first, with a one-click re-request. */
export function RequestHistory({ items, total }: { items: HistoryItem[]; total: number }) {
  const { orderOnWhatsApp } = useParacos();
  const { t, lang } = useI18n();
  const fmt = (iso: string) =>
    new Date(iso).toLocaleDateString(localeOf(lang), { day: "numeric", month: "long", year: "numeric" });

  return (
    <section id="demandes" className="b2b-history">
      <header>
        <h2>{t("hist.title")}</h2>
        {total > 0 && <span>{total === 1 ? t("hist.countOne") : t("hist.count", { n: total })}</span>}
      </header>

      {items.length === 0 ? (
        <div className="b2b-history-empty">
          <p>{t("hist.empty")}</p>
          <Link className="pf-text-link" href="/#catalogue">
            {t("hist.browse")}
          </Link>
        </div>
      ) : (
        <ul>
          {items.map((item) => {
            const image = item.product?.images[0];
            return (
              <li key={item.productId}>
                <div className="b2b-history-img">
                  {image ? <Image src={image} alt="" fill sizes="56px" /> : <PackageCheck size={20} strokeWidth={1.3} />}
                </div>
                <div className="b2b-history-body">
                  <strong>{item.name}</strong>
                  <code dir="ltr">{item.sku}</code>
                  <small>
                    {t("hist.last", { date: fmt(item.lastAt) })}
                    {item.count > 1 ? ` · ${t("hist.times", { n: item.count })}` : ""}
                  </small>
                </div>
                {item.product ? (
                  <button type="button" className="b2b-wa b2b-history-btn" onClick={() => orderOnWhatsApp(item.product!)}>
                    <WhatsAppIcon />
                    <span>{t("hist.reorder")}</span>
                    <RotateCcw size={13} aria-hidden="true" />
                  </button>
                ) : (
                  <span className="b2b-pill is-amber">{t("hist.unavailable")}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
