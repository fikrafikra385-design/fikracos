import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SupplyMark } from "@/components/graphics/supply-mark";
import { getT } from "@/lib/i18n/server";

/** Split layout shared by login and register: brand panel left, form right. */
export async function AuthShell({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: string;
  children: React.ReactNode;
}) {
  const { t } = await getT();
  return (
    <div className="b2b-auth">
      <aside className="b2b-auth-aside" aria-hidden="true">
        <Link href="/" className="b2b-auth-logo">
          <img src="/logo.svg" alt="" width={142} height={44} className="b2b-logo brightness-0 invert" />
        </Link>
        <div className="b2b-auth-art">
          <SupplyMark />
        </div>
        <ul className="b2b-auth-points">
          <li>{t("auth.point1")}</li>
          <li>{t("auth.point2")}</li>
          <li>{t("auth.point3")}</li>
        </ul>
      </aside>

      <main className="b2b-auth-main">
        <Link href="/" className="b2b-back">
          <ArrowLeft size={15} className="b2b-flip" /> {t("auth.back")}
        </Link>
        <div className="b2b-auth-card">
          <span className="pf-eyebrow">
            <span /> {eyebrow}
          </span>
          <h1 className="b2b-auth-title">{title}</h1>
          <p className="b2b-auth-lead">{lead}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
