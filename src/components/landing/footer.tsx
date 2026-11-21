"use client";

import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { useParacos } from "@/components/paracos-provider";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackMetaEvent } from "@/lib/meta/pixel";
import { WhatsAppIcon } from "./whatsapp-icon";

export function Footer() {
  const { settings, session } = useParacos();
  const onContact = () => trackMetaEvent("Contact", { content_name: "WhatsApp commercial", channel: "whatsapp" });
  const general = buildWhatsAppUrl(
    settings.whatsapp_phone_number,
    "Bonjour, je souhaite des informations sur l'approvisionnement en gros Paracos.",
  );

  return (
    <footer id="contact" className="pf-footer b2b-footer">
      <div className="pf-footer-top">
        <div>
          <span className="pf-eyebrow b2b-eyebrow-light">
            <span /> SERVICE COMMERCIAL DE GROS
          </span>
          <h2>
            Une référence à chiffrer ?
            <br />
            <em>Écrivez-nous.</em>
            <a href={general} target="_blank" rel="noopener noreferrer" aria-label="Écrire sur WhatsApp" onClick={onContact}>
              <ArrowUpRight />
            </a>
          </h2>
        </div>
        <div className="pf-footer-contact">
          <a href={general} target="_blank" rel="noopener noreferrer" onClick={onContact}>
            <WhatsAppIcon className="size-6" /> WhatsApp commercial
          </a>
          {settings.commercial_phone && (
            <p>
              <Phone size={13} className="inline" /> <a href={`tel:${settings.commercial_phone}`} onClick={() => trackMetaEvent("Contact", { channel: "phone" })}>{settings.commercial_phone}</a>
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
              Ouvrir un compte professionnel <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>

      <div className="pf-footer-bottom">
        <img src="/logo.svg" alt="Paracos" width={126} height={40} className="b2b-logo" />
        <nav className="b2b-footer-links" aria-label="Liens légaux">
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          <Link href="/conditions">Conditions professionnelles</Link>
        </nav>
        <span>Catalogue synchronisé avec ParaFikra</span>
        <span>© {new Date().getFullYear()} Paracos Algérie</span>
      </div>
    </footer>
  );
}
