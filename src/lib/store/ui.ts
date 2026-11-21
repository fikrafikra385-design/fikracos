"use client";

import { create } from "zustand";
import type { ProductB2B } from "@/lib/types";

/** Storefront UI state: open product sheet, catalog filters, header search. */
interface UIState {
  activeProductId: string | null;
  /** List row of the opened product, shown while the full sheet loads. */
  activePreview: ProductB2B | null;
  openProduct: (id: string | null, preview?: ProductB2B | null) => void;

  activeCategory: string | null;
  setActiveCategory: (slug: string | null) => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const useUI = create<UIState>((set) => ({
  activeProductId: null,
  activePreview: null,
  openProduct: (id, preview = null) => set({ activeProductId: id, activePreview: id ? preview : null }),

  activeCategory: null,
  setActiveCategory: (slug) => set({ activeCategory: slug }),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
