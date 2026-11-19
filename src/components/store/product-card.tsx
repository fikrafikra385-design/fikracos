"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText, CheckCircle2, PackageCheck } from "lucide-react";
import type { ProductB2B, UserProfile } from "@/lib/types";
import { trackAndOpenWhatsApp } from "@/lib/whatsapp";
import { useUI } from "@/lib/store/ui";

interface ProductCardProps {
  product: ProductB2B;
  index?: number;
  profile?: UserProfile | null;
}

export function ProductCard({ product, index = 0, profile }: ProductCardProps) {
  const openProduct = useUI((s) => s.openProduct);
  const image = product.images?.[0] || "/product-placeholder.svg";

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackAndOpenWhatsApp(product, profile);
  };

  const handleOpenDetail = (e: React.MouseEvent) => {
    e.preventDefault();
    openProduct(product.id);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24) }}
      whileHover={{ y: -4 }}
      className="pf-product-card group relative flex flex-col overflow-hidden rounded-xl border border-[#073570]/10 bg-card transition-all hover:border-[#073570]/30 hover:shadow-md cursor-pointer"
      onClick={handleOpenDetail}
    >
      {/* Top Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#f4f7fb]/60 p-4 flex items-center justify-center">
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />

        {/* B2B Packaging Badge */}
        {product.packaging && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-[#073570]/90 px-2 py-0.5 text-[10.5px] font-medium text-white shadow-xs backdrop-blur-xs">
            <PackageCheck className="size-3" />
            <span className="truncate max-w-[170px]">{product.packaging}</span>
          </span>
        )}

        {/* Certified Laboratory Tag */}
        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#073570] border border-[#073570]/10 shadow-xs">
          <CheckCircle2 className="size-3 text-emerald-600" />
          <span>Homologué</span>
        </span>
      </div>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-4 justify-between gap-3">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-[11px] text-muted-foreground uppercase tracking-wider mb-1">
            <span className="font-semibold text-[#073570]/80 truncate">
              {product.brand || "Laboratoire Agréé"}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground/80">
              {product.sku}
            </span>
          </div>

          {/* Product Title */}
          <h3 className="text-sm font-semibold text-foreground line-clamp-2 leading-snug group-hover:text-[#073570] transition-colors">
            {product.name}
          </h3>

          {/* Short Clinical Description */}
          <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Wholesale Action Footer */}
        <div className="pt-2 border-t border-border/50 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-medium text-[#073570]">Conditionnement gros :</span>
            <span className="font-semibold text-foreground truncate max-w-[150px] text-right">
              {product.packaging || "Au carton"}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {/* Direct WhatsApp Order CTA (Primary B2B Action) */}
            <button
              type="button"
              onClick={handleWhatsApp}
              className="col-span-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white py-2 px-3 text-xs font-semibold shadow-xs transition-colors active:scale-[0.98]"
              title="Commander en gros via WhatsApp"
            >
              {/* WhatsApp Icon */}
              <svg className="size-4 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.109.005.253-.042.396.301.144.347.491 1.2.534 1.287.043.087.072.188.014.303-.058.116-.087.188-.173.289l-.26.303c-.087.087-.179.182-.077.357.101.174.451.745.969 1.205.666.592 1.228.776 1.401.863.174.087.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.087s1.011.477 1.184.564.289.13.332.202c.044.072.044.419-.1.824z" />
              </svg>
              <span>Commander en gros</span>
              <ArrowUpRight className="size-3.5" />
            </button>

            {/* Fiche Technique (Detail Modal) */}
            <button
              type="button"
              onClick={handleOpenDetail}
              className="col-span-1 inline-flex items-center justify-center rounded-lg border border-border/80 bg-background hover:bg-muted text-foreground/80 py-2 transition-colors"
              title="Fiche technique & détails"
              aria-label="Fiche technique"
            >
              <FileText className="size-4 text-[#073570]" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
