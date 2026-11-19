"use client";

import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useUI } from "@/lib/store/ui";
import type { ProductB2B, UserProfile } from "@/lib/types";
import { trackAndOpenWhatsApp, buildWhatsAppMessage } from "@/lib/whatsapp";
import { CheckCircle2, PackageCheck, FileText, ArrowUpRight, ShieldAlert, Sparkles, Building2 } from "lucide-react";
import { useState, useEffect } from "react";

interface ProductDetailDialogProps {
  products: ProductB2B[];
}

export function ProductDetailDialog({ products }: ProductDetailDialogProps) {
  const { activeProductId, openProduct } = useUI();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("paracos_user_profile");
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const product = products.find((p) => p.id === activeProductId);
  if (!product) return null;

  const image = product.images?.[0] || "/product-placeholder.svg";

  const handleWhatsApp = () => {
    trackAndOpenWhatsApp(product, profile);
  };

  const sampleMessage = buildWhatsAppMessage(product, profile);

  return (
    <Dialog open={!!activeProductId} onOpenChange={(open) => !open && openProduct(null)}>
      <DialogContent className="max-w-3xl overflow-hidden p-0 border-[#073570]/20 bg-card shadow-2xl rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          
          {/* Left Column: Product Visual */}
          <div className="md:col-span-5 bg-[#f5f8fc] p-6 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[#073570]/10">
            <div className="relative aspect-square w-full max-w-[280px]">
              <Image
                src={image}
                alt={product.name}
                fill
                className="object-contain p-2"
                sizes="(max-width: 768px) 100vw, 320px"
              />
            </div>

            <div className="w-full mt-4 space-y-2 pt-4 border-t border-[#073570]/10">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>Laboratoire certifié & homologué</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <PackageCheck className="size-4 text-[#073570] shrink-0" />
                <span>Livraison par carton scellé</span>
              </div>
            </div>
          </div>

          {/* Right Column: Wholesale Specifications */}
          <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-4">
            <div>
              {/* Brand & SKU */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-semibold uppercase tracking-wider text-[#073570]">
                  {product.brand || "Laboratoire Agréé"}
                </span>
                <span className="font-mono bg-muted px-2 py-0.5 rounded text-[11px]">
                  SKU: {product.sku}
                </span>
              </div>

              {/* Title */}
              <DialogTitle className="mt-2 text-xl sm:text-2xl font-serif text-[#073570] leading-snug">
                {product.name}
              </DialogTitle>

              {/* Packaging Specification Notice (No retail prices!) */}
              <div className="mt-3 rounded-lg border border-[#073570]/15 bg-[#073570]/5 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#073570]">
                  <PackageCheck className="size-4" />
                  <span>Conditionnement de gros :</span>
                </div>
                <p className="mt-0.5 text-xs text-foreground font-medium pl-6">
                  {product.packaging || "Carton d'officine standard"}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground pl-6">
                  Tarification grossiste réservée aux pharmaciens et praticiens agréés sur devis instantané.
                </p>
              </div>

              {/* Clinical Description */}
              <div className="mt-4 space-y-2 text-xs text-foreground/80 leading-relaxed max-h-48 overflow-y-auto pr-1">
                <p className="font-medium text-foreground">{product.description}</p>
                {product.long_description && (
                  <p className="text-muted-foreground">{product.long_description}</p>
                )}
                {product.ingredients && (
                  <div className="pt-2">
                    <strong className="text-foreground">Composition active : </strong>
                    <span className="text-muted-foreground">{product.ingredients}</span>
                  </div>
                )}
                {product.usage && (
                  <div>
                    <strong className="text-foreground">Posologie / Utilisation : </strong>
                    <span className="text-muted-foreground">{product.usage}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Direct WhatsApp Action Box */}
            <div className="pt-3 border-t border-border space-y-3">
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/60 p-2.5 text-[11px] text-emerald-900 flex items-start gap-2">
                <span className="size-2 rounded-full bg-emerald-600 mt-1 shrink-0" />
                <div className="font-mono text-[10.5px] leading-tight">
                  <span className="font-semibold block text-emerald-950 font-sans mb-0.5">
                    Message pré-rempli généré pour WhatsApp :
                  </span>
                  &laquo; Bonjour, je veux savoir si ce produit {product.name} (Réf: {product.sku}) est disponible en gros et pour quel prix ? &raquo;
                </div>
              </div>

              <button
                type="button"
                onClick={handleWhatsApp}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white py-3 px-4 text-sm font-semibold shadow-md transition-all active:scale-[0.99]"
              >
                <svg className="size-5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.109.005.253-.042.396.301.144.347.491 1.2.534 1.287.043.087.072.188.014.303-.058.116-.087.188-.173.289l-.26.303c-.087.087-.179.182-.077.357.101.174.451.745.969 1.205.666.592 1.228.776 1.401.863.174.087.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.087s1.011.477 1.184.564.289.13.332.202c.044.072.044.419-.1.824z" />
                </svg>
                <span>Commander en gros via WhatsApp</span>
                <ArrowUpRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
