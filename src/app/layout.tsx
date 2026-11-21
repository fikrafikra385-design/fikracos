import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Fraunces } from "next/font/google";
import "./globals.css";
import "./b2b.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ParacosProvider } from "@/components/paracos-provider";
import { MetaPixel } from "@/components/meta-pixel";
import { FloatingContacts } from "@/components/landing/floating-contacts";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://paracos.dz"),
  title: "Paracos — Grossiste parapharmaceutique & médical en Algérie",
  description:
    "Plateforme réservée aux professionnels de santé : pharmacies, médecins, chirurgiens-dentistes et parapharmacies. Catalogue de gros sans prix publics, devis et commande via WhatsApp, livraison 58 wilayas.",
  openGraph: {
    title: "Paracos — Grossiste parapharmaceutique & médical",
    description: "Catalogue B2B pour professionnels de santé en Algérie. Devis de gros sur WhatsApp.",
    type: "website",
    locale: "fr_DZ",
  },
  icons: { icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }], apple: [{ url: "/icon.png" }] },
};

export const viewport: Viewport = { themeColor: "#073570", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [session, settings] = await Promise.all([getSession(), getSettings()]);

  return (
    <html lang="fr" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} ${fraunces.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange>
          <ParacosProvider session={session} settings={settings}>
            {children}
            <FloatingContacts />
          </ParacosProvider>
          <Suspense fallback={null}>
            <MetaPixel pixelId={settings.meta_pixel_id} />
          </Suspense>
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
