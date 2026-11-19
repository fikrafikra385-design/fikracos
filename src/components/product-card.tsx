"use client";

import Image from "next/image";
import { MessageSquare, FileText, CheckCircle2 } from "lucide-react";
import { ProductB2B, UserProfile } from "@/lib/types";
import { trackAndOpenWhatsApp } from "@/lib/whatsapp";

interface ProductCardProps {
  product: ProductB2B;
  userProfile?: UserProfile | null;
  onOpenDetails: (product: ProductB2B) => void;
}

export function ProductCard({ product, userProfile, onOpenDetails }: ProductCardProps) {
  const imageUrl = product.images?.[0] || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80";

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    trackAndOpenWhatsApp(product, userProfile);
  };

  return (
    <div 
      onClick={() => onOpenDetails(product)}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md cursor-pointer"
    >
      {/* Visual & Badges */}
      <div>
        <div className="relative aspect-square w-full overflow-hidden bg-slate-50 p-4">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          <div className="absolute left-3 top-3 flex flex-col gap-1">
            {product.brand && (
              <span className="rounded bg-slate-900/80 px-2 py-0.5 text-[11px] font-medium tracking-wide text-white backdrop-blur-sm">
                {product.brand}
              </span>
            )}
            <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800 border border-blue-200/60">
              {product.category_name}
            </span>
          </div>

          <div className="absolute right-3 bottom-3">
            <span className="font-mono text-[11px] text-slate-500 bg-white/90 border border-slate-200 px-1.5 py-0.5 rounded shadow-2xs">
              {product.sku}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-700 transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2">
            {product.description || "Formulation pharmaceutique certifiée pour distribution officinale."}
          </p>

          {/* Wholesale Packaging Notice */}
          <div className="rounded-md bg-slate-50 border border-slate-100 p-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-700">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-700 shrink-0" />
              <span className="font-medium">Conditionnement gros :</span>
            </div>
            <p className="text-slate-600 pl-5 text-[11px] mt-0.5">
              {product.packaging || "Carton de distribution officinale standard"}
            </p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="border-t border-slate-100 p-4 pt-3 flex flex-col gap-2">
        <button
          onClick={handleWhatsAppClick}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.99] transition-all"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Commander en gros via WhatsApp</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenDetails(product);
          }}
          className="flex w-full items-center justify-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 py-1 transition-colors"
        >
          <FileText className="h-3.5 w-3.5 text-slate-400" />
          <span>Consulter la fiche technique</span>
        </button>
      </div>
    </div>
  );
}
