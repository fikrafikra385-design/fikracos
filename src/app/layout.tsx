import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Geist, Fraunces, Noto_Sans_Arabic } from "next/font/google";
import "./brand.css";
import "./globals.css";
import "./b2b.css";
import { BRAND } from "@/lib/brand";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ParacosProvider } from "@/components/paracos-provider";
import { I18nProvider } from "@/components/i18n-provider";
import { MetaPixel } from "@/components/meta-pixel";
import { FloatingContacts } from "@/components/landing/floating-contacts";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/catalog";
import { dirOf } from "@/lib/i18n/config";
import { getLang } from "@/lib/i18n/server";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});
const notoArabic = Noto_Sans_Arabic({ variable: "--font-arabic", subsets: ["arabic"], display: "swap" });

const META = {
  fr: {
    title: "Fikracos — Grossiste parapharmaceutique & médical en Algérie",
    description:
      "Plateforme réservée aux professionnels de santé : pharmacies, médecins, chirurgiens-dentistes, parapharmacies et laboratoires. Catalogue de gros, devis et commande via WhatsApp, livraison 58 wilayas.",
  },
  ar: {
    title: "فكراكوس — موزّع بالجملة للمواد شبه الصيدلانية والطبية في الجزائر",
    description:
      "منصّة مخصّصة لمهنيي الصحة: الصيدليات والأطباء وجرّاحو الأسنان وشبه الصيدليات والمخابر. كتالوج بالجملة، عروض أسعار وطلبات عبر واتساب، توصيل إلى 58 ولاية.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const meta = META[lang];
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://paracos.vercel.app"),
    title: meta.title,
    description: meta.description,
    openGraph: { title: meta.title, description: meta.description, type: "website", locale: lang === "ar" ? "ar_DZ" : "fr_DZ" },
    icons: { icon: [{ url: "/favicon.ico" }, { url: "/icon.png", type: "image/png" }], apple: [{ url: "/icon.png" }] },
  };
}

export const viewport: Viewport = { themeColor: BRAND, width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [session, settings, lang] = await Promise.all([getSession(), getSettings(), getLang()]);

  return (
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} ${fraunces.variable} ${notoArabic.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange>
          <I18nProvider initialLang={lang}>
            <ParacosProvider session={session} settings={settings}>
              {children}
              <FloatingContacts />
            </ParacosProvider>
          </I18nProvider>
          <Suspense fallback={null}>
            <MetaPixel pixelId={settings.meta_pixel_id} />
          </Suspense>
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
