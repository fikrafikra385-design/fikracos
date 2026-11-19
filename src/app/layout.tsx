import type { Metadata } from "next";
import { Geist, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/store/language-provider";
import { StorefrontSettingsProvider } from "@/components/store/storefront-settings-provider";
import { MetaPixel } from "@/components/meta-pixel";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  title: "Paracos Pro — Grossiste Parapharmaceutique & Médical en Algérie",
  description:
    "Centrale d'achat et approvisionnement en gros pour pharmacies d'officine, médecins praticiens, chirurgiens-dentistes et parapharmacies en Algérie. Vente par carton et commandes directes via WhatsApp.",
  keywords: [
    "grossiste parapharmacie",
    "parapharmacie gros Algerie",
    "approvisionnement pharmacie",
    "materiel medical gros",
    "dermocosmetique gros Algerie",
    "Paracos Pro",
    "ParaFikra",
  ],
  openGraph: {
    title: "Paracos Pro — Grossiste Parapharmaceutique & Médical",
    description:
      "Catalogue B2B de gros pour professionnels de santé en Algérie. Expédition 58 Wilayas.",
    type: "website",
    locale: "fr_DZ",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/icon.png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${fraunces.variable} antialiased bg-background text-foreground selection:bg-[#073570]/10 selection:text-[#073570]`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LanguageProvider>
            <StorefrontSettingsProvider>
              {children}
            </StorefrontSettingsProvider>
          </LanguageProvider>
          <MetaPixel />
          <Toaster
            position="top-center"
            richColors
            toastOptions={{
              style: {
                borderRadius: "0.75rem",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
