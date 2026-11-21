"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, PackageCheck, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useParacos } from "@/components/paracos-provider";
import { trackMetaEvent } from "@/lib/meta/pixel";
import { useUI } from "@/lib/store/ui";
import type { ProductB2B } from "@/lib/types";
import { WhatsAppIcon } from "./whatsapp-icon";

export function ProductDialog() {
  const activeId = useUI((s) => s.activeProductId);
  const summary = useUI((s) => s.activePreview);
  const openProduct = useUI((s) => s.openProduct);
  const { orderOnWhatsApp, messageFor, profile, session } = useParacos();
  const [details, setDetails] = useState<ProductB2B | null>(null);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setDetails(null);
    setImageIndex(0);
    if (!activeId) return;
    const controller = new AbortController();
    fetch(`/api/products/${encodeURIComponent(activeId)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { product?: ProductB2B } | null) => {
        if (!data?.product) return;
        setDetails(data.product);
        trackMetaEvent("ViewContent", {
          content_name: data.product.name,
          content_ids: [data.product.sku],
          content_category: data.product.category_name,
          content_type: "product",
        });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [activeId]);

  const product = details ?? summary;

  return (
    <Dialog open={!!activeId} onOpenChange={(open) => !open && openProduct(null)}>
      <DialogContent className="b2b-dialog sm:max-w-4xl">
        {product && (
          <div className="b2b-dialog-grid">
            <div className="b2b-dialog-media">
              <div className="b2b-dialog-image">
                {product.images[imageIndex] ? (
                  <Image src={product.images[imageIndex]} alt={product.name} fill sizes="(max-width: 760px) 100vw, 420px" />
                ) : (
                  <PackageCheck size={40} strokeWidth={1.1} />
                )}
              </div>
              {product.images.length > 1 && (
                <div className="b2b-dialog-thumbs">
                  {product.images.slice(0, 5).map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      className={i === imageIndex ? "is-active" : ""}
                      onClick={() => setImageIndex(i)}
                      aria-label={`Image ${i + 1}`}
                    >
                      <Image src={src} alt="" fill sizes="64px" />
                    </button>
                  ))}
                </div>
              )}
              <ul className="b2b-dialog-assurances">
                <li>
                  <ShieldCheck size={15} /> Produit issu de circuits officiels
                </li>
                <li>
                  <PackageCheck size={15} /> {product.packaging || "Conditionnement de gros confirmé sur devis"}
                </li>
              </ul>
            </div>

            <div className="b2b-dialog-body">
              <div className="b2b-card-meta">
                <span>{product.brand || "Laboratoire"}</span>
                <code>Réf. {product.sku}</code>
              </div>
              <DialogTitle className="b2b-dialog-title">{product.name}</DialogTitle>
              <DialogDescription className="b2b-dialog-cat">{product.category_name}</DialogDescription>

              <div className="b2b-dialog-text">
                {product.description && <p>{product.description}</p>}
                {details === null && <p className="b2b-skeleton" aria-hidden="true" />}
                {product.long_description && <p className="is-muted">{product.long_description}</p>}
                {product.ingredients && (
                  <p>
                    <strong>Composition</strong>
                    {product.ingredients}
                  </p>
                )}
                {product.usage && (
                  <p>
                    <strong>Conseils d’utilisation</strong>
                    {product.usage}
                  </p>
                )}
                {product.barcode && (
                  <p className="is-muted">
                    <strong>Code-barres</strong>
                    {product.barcode}
                  </p>
                )}
              </div>

              <div className="b2b-dialog-preview">
                <span>
                  {profile ? (
                    <>
                      <BadgeCheck size={14} /> Message envoyé avec vos coordonnées pro
                    </>
                  ) : (
                    "Message envoyé"
                  )}
                </span>
                <pre>{messageFor(product)}</pre>
              </div>

              <button type="button" className="b2b-wa is-large" onClick={() => orderOnWhatsApp(product)}>
                <WhatsAppIcon className="size-5" />
                Commander en gros via WhatsApp
              </button>
              {!session && (
                <p className="b2b-dialog-hint">
                  <Link href="/auth/register">Créez un compte pro</Link> pour joindre automatiquement votre établissement à la
                  demande.
                </p>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
