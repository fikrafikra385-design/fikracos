import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Shell for legal pages. Bracketed values are placeholders the business must
 * fill in (company registration data is not in the SRS).
 */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="b2b-legal">
      <Link href="/" className="b2b-back">
        <ArrowLeft size={15} /> Retour au catalogue
      </Link>
      <h1>{title}</h1>
      <div className="b2b-legal-body">{children}</div>
    </main>
  );
}
