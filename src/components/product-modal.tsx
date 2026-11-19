"use client";

import Image from "next/image";
import { X, MessageSquare, Shield, CheckCircle, Package, FlaskConical, Clock } from "lucide-react";
import { ProductB2B, UserProfile } from "@/lib/types";
import { trackAndOpenWhatsApp, buildWhatsAppMessage } from "@/lib/whatsapp";

interface ProductModalProps {
  product: ProductB2B | null;
  userProfile?: UserProfile | null;
  onClose: () => void;
}

export function ProductModal({ product, userProfile, onClose }: ProductModalProps) {
  if (!product) return null;

  const imageUrl = product.images?.[0] || "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80";
  const previewMessage = buildWhatsAppMessage(product, userProfile);

  const handleOrder = () => {
    trackAndOpenWhatsApp(product, userProfile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="relative flex flex-col md:flex-row w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Image */}
        <div className="relative w-full md:w-5/12 bg-slate-50 flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-slate-200">
          <div className="relative aspect-square w-full max-w-[280px]">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-contain"
            />
          </div>
        </div>

        {/* Right: Technical Specs & WhatsApp CTA */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                {product.brand && (
                  <span className="rounded bg-blue-700 px-2 py-0.5 text-xs font-semibold text-white">
                    {product.brand}
                  </span>
                )}
                <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  Réf: {product.sku}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 leading-snug">
                {product.name}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Catégorie : {product.category_name}
              </p>
            </div>

            {/* Wholesale Packaging Card */}
            <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-blue-900">
                <Package className="h-4 w-4 text-blue-700" />
                <span>Conditionnement Grossiste :</span>
              </div>
              <p className="text-blue-800 pl-5">
                {product.packaging || "Carton de distribution officinale standard. Quantités ajustables selon commande."}
              </p>
            </div>

            {/* Description */}
            <div className="space-y-1 text-xs">
              <h4 className="font-semibold text-slate-800">Description & Indications</h4>
              <p className="text-slate-600 leading-relaxed">
                {product.long_description || product.description || "Produit certifié conforme aux normes pharmaceutiques en vigueur."}
              </p>
            </div>

            {/* Ingredients / Usage if available */}
            {product.ingredients && (
              <div className="space-y-1 text-xs border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1 font-semibold text-slate-800">
                  <FlaskConical className="h-3.5 w-3.5 text-slate-500" />
                  <span>Composition active</span>
                </div>
                <p className="text-slate-600 font-mono text-[11px] pl-4">
                  {product.ingredients}
                </p>
              </div>
            )}

            {/* Predefined message preview */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
              <p className="font-medium text-slate-700">Message envoyé à l'équipe commerciale :</p>
              <pre className="font-sans text-[11px] text-slate-600 bg-white p-2.5 rounded border border-slate-200/80 whitespace-pre-wrap">
                {previewMessage}
              </pre>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={handleOrder}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-emerald-700 active:scale-[0.99] transition-all"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Envoyer la demande de gros via WhatsApp</span>
            </button>
            <p className="text-center text-[11px] text-slate-400 mt-2">
              Réponse instantanée par notre service de distribution officinale.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
