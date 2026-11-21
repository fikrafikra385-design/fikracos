import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getT } from "@/lib/i18n/server";

/**
 * Shell for legal pages. Legal texts stay in French (they need a lawyer's
 * translation); Arabic visitors get a notice. Bracketed values are
 * placeholders the business must fill in.
 */
export async function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const { t, lang } = await getT();
  return (
    <main className="b2b-legal">
      <Link href="/" className="b2b-back">
        <ArrowLeft size={15} className="b2b-flip" /> {t("auth.back")}
      </Link>
      {lang === "ar" && <p className="b2b-notice b2b-legal-note">{t("legal.frOnly")}</p>}
      <h1 lang="fr" dir="ltr">{title}</h1>
      <div className="b2b-legal-body" lang="fr" dir="ltr">
        {children}
      </div>
    </main>
  );
}
