"use client";

import { create } from "zustand";

/**
 * UI store for the storefront — controls which product modal is open,
 * whether the checkout dialog is open, and which category is active.
 * Cart state lives separately in `@/lib/store/cart.ts`.
 */
interface UIState {
  activeProductId: string | null;
  openProduct: (id: string | null) => void;

  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;

  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;

  /** Active category slug for the product grid filter */
  activeCategory: string | null;
  setActiveCategory: (slug: string | null) => void;

  /** Search query synced with the header search */
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const useUI = create<UIState>((set) => ({
  activeProductId: null,
  openProduct: (id) => set({ activeProductId: id }),

  checkoutOpen: false,
  setCheckoutOpen: (open) => set({ checkoutOpen: open }),

  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

  activeCategory: null,
  setActiveCategory: (slug) => set({ activeCategory: slug }),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
