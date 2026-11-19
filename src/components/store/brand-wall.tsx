"use client";

import Image from "next/image";
import type { BrandItem } from "@/lib/types";
import { useUI } from "@/lib/store/ui";

interface BrandWallProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  brands: BrandItem[];
}

export function BrandWall({
  id = "marques",
  eyebrow = "Laboratoires et marques",
  title,
  subtitle,
  brands,
}: BrandWallProps) {
  const { setSearchQuery } = useUI();

  if (!brands || brands.length === 0) return null;

  const handleBrandClick = (brandName: string) => {
    setSearchQuery(brandName);
    const boutique = document.getElementById("boutique");
    if (boutique) {
      boutique.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id={id} className="scroll-mt-24 bg-white">
      <div className="mx-auto max-w-[1440px] px-[5%] py-16 sm:py-20">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="pf-eyebrow"><span />{eyebrow}</div>
            <h2 className="mt-4 text-3xl font-normal tracking-[-1.4px] text-[#132a47] sm:text-4xl">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="max-w-xs text-[11px] leading-[1.8] text-[#71839a]">{subtitle}</p>
          )}
        </header>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-[#e4eaf1] bg-[#e4eaf1] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {brands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => handleBrandClick(brand.name)}
              className="group grid h-24 cursor-pointer place-items-center bg-white p-6 transition-colors hover:bg-[#f8f9fb] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#073570]/30 focus-visible:z-10 sm:h-28"
            >
              {brand.logo && brand.logo.trim().length > 0 ? (
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  width={120}
                  height={48}
                  className="max-h-12 w-auto object-contain opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                />
              ) : (
                <span className="font-display text-lg italic text-[#132a47]/60 transition-colors group-hover:text-[#073570]">
                  {brand.name}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
