"use client";

import { Facebook, Instagram } from "lucide-react";
import { usePathname } from "next/navigation";
import { useParacos } from "@/components/paracos-provider";
import { trackMetaEvent } from "@/lib/meta/pixel";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./whatsapp-icon";
import { useI18n } from "@/components/i18n-provider";

const HIDDEN = ["/admin", "/auth", "/compte"];

/**
 * Same floating contacts as ParaFikra: Instagram and Facebook only when set
 * in Admin > Paramètres, WhatsApp commercial always last.
 */
export function FloatingContacts() {
  const pathname = usePathname();
  const { settings } = useParacos();
  const { t } = useI18n();
  const hidden = HIDDEN.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const phone = settings.whatsapp_phone_number;
  if (hidden || (!phone && !settings.instagram_url && !settings.facebook_url)) return null;

  return (
    <aside className="pf-floating-social" aria-label={t("float.aria")}>
      {settings.instagram_url && (
        <a
          href={settings.instagram_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("float.instagram")}
          className="pf-social-small"
          onClick={() => trackMetaEvent("Contact", { channel: "instagram" })}
        >
          <Instagram className="size-5" />
        </a>
      )}
      {settings.facebook_url && (
        <a
          href={settings.facebook_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("float.facebook")}
          className="pf-social-small"
          onClick={() => trackMetaEvent("Contact", { channel: "facebook" })}
        >
          <Facebook className="size-5" />
        </a>
      )}
      {phone && (
        <a
          href={buildWhatsAppUrl(phone, "Bonjour, je souhaite des informations sur l'approvisionnement en gros Fikracos.")}
          target="_blank"
          rel="noopener noreferrer"
          className="pf-whatsapp"
          aria-label={t("float.whatsapp")}
          onClick={() => trackMetaEvent("Contact", { channel: "whatsapp", content_name: "Bouton flottant" })}
        >
          <WhatsAppIcon className="size-5" />
        </a>
      )}
    </aside>
  );
}
