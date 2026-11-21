"use client";

import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { useParacos } from "@/components/paracos-provider";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackMetaEvent } from "@/lib/meta/pixel";
import { WhatsAppIcon } from "./whatsapp-icon";
import { useI18n } from "@/components/i18n-provider";

export function Footer() {
  const { settings, session } = useParacos();
  const { t } = useI18n();
  const onContact = () => trackMetaEvent("Contact", { content_name: "WhatsApp commercial", channel: "whatsapp" });
  const general = buildWhatsAppUrl(
    settings.whatsapp_phone_number,
    "Bonjour, je souhaite des informations sur l'approvisionnement en gros Fikracos.",
  );

  return (
    <footer id="contact" className="pf-footer b2b-footer">
      <div className="pf-footer-top">
        <div>
          <span className="pf-eyebrow b2b-eyebrow-light">
            <span /> {t("footer.eyebrow")}
          </span>
          <h2>
            {t("footer.title")}
            <br />
            <em>{t("footer.accent")}</em>
            <a href={general} target="_blank" rel="noopener noreferrer" aria-label={t("footer.writeAria")} onClick={onContact}>
              <ArrowUpRight className="b2b-flip" />
            </a>
          </h2>
        </div>
        <div className="pf-footer-contact">
          <a href={general} target="_blank" rel="noopener noreferrer" onClick={onContact}>
            <WhatsAppIcon className="size-6" /> {t("footer.whatsapp")}
          </a>
          {settings.commercial_phone && (
            <p>
              <Phone size={13} className="inline" /> <a href={`tel:${settings.commercial_phone}`} onClick={() => trackMetaEvent("Contact", { channel: "phone" })} dir="ltr">{settings.commercial_phone}</a>
            </p>
          )}
          {settings.commercial_email && (
            <p>
              <Mail size={13} className="inline" />{" "}
              <a href={`mailto:${settings.commercial_email}`}>{settings.commercial_email}</a>
            </p>
          )}
          {!session && (
            <Link href="/auth/register" className="b2b-footer-register">
              {t("footer.openAccount")} <ArrowUpRight size={15} className="b2b-flip" />
            </Link>
          )}
        </div>
      </div>

      <div className="pf-footer-bottom">
        <img src="/logo.svg" alt="Fikracos" width={143} height={40} className="b2b-logo" />
        <nav className="b2b-footer-links" aria-label={t("footer.legalAria")}>
          <Link href="/mentions-legales">{t("footer.legal")}</Link>
          <Link href="/confidentialite">{t("footer.privacy")}</Link>
          <Link href="/conditions">{t("footer.terms")}</Link>
        </nav>
        <span>{t("footer.synced")}</span>
        <span>© {new Date().getFullYear()} Fikracos Algérie</span>
      </div>
    </footer>
  );
}
