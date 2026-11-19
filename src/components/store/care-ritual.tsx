"use client";

import { useLanguage } from "@/components/store/language-provider";

/** A labelled wholesale sequence; illustrations are decorative, never controls. */
export function CareRitual() {
  const { language } = useLanguage();
  const copy =
    language === "ar"
      ? {
          eyebrow: "بروتوكول التوزيع بالجملة",
          title: "ثلاث خطوات. لتزويد صيدليتكم أو عيادتكم.",
          step1: "اختيار المنتجات",
          step1Body: "الطلب بالصندوق وبدون أسعار تجزئة معلنة.",
          step2: "طلب السعر عبر واتساب",
          step2Body: "رسالة آلية مع كود SKU وتأكيد فوري من فريقنا.",
          step3: "شحن 58 ولاية",
          step3Body: "فواتير نظامية مع تسليم سريع حتى باب المؤسسة.",
        }
      : {
          eyebrow: "PROTOCOLE D’APPROVISIONNEMENT B2B",
          title: "Trois étapes. Pour approvisionner votre établissement.",
          step1: "Sélection des cartons",
          step1Body: "Choix de vos références homologuées sans prix public.",
          step2: "Devis WhatsApp direct",
          step2Body: "Message pré-rempli avec référence SKU & cotation instantanée.",
          step3: "Expédition 58 Wilayas",
          step3Body: "Facturation réglementaire & livraison sécurisée en officine.",
        };

  return (
    <div className="pf-ritual" aria-labelledby="ritual-title">
      <div className="pf-ritual-heading">
        <span>{copy.eyebrow}</span>
        <h3 id="ritual-title">{copy.title}</h3>
      </div>
      <ol className="pf-ritual-steps">
        <li>
          <div className="pf-ritual-picture">
            <svg viewBox="0 0 120 150" fill="none" aria-hidden="true">
              <ellipse cx="60" cy="135" rx="30" ry="5" fill="#073570" opacity=".07" />
              <rect x="36" y="57" width="48" height="74" rx="12" fill="white" stroke="#073570" strokeWidth="1.5" />
              <path d="M51 57V43H68V57M59 43V31H83V38H65" stroke="#073570" strokeWidth="3" strokeLinejoin="round" />
              <rect x="42" y="82" width="36" height="32" rx="3" fill="#e7eff9" />
              <path d="M60 88C60 88 52 97 52 101A8 8 0 0 0 68 101C68 97 60 88 60 88Z" stroke="#073570" strokeWidth="1.4" />
              <g className="pf-ritual-bubbles" stroke="#6f94c0">
                <circle cx="88" cy="52" r="5" />
                <circle cx="96" cy="38" r="3" />
                <circle cx="83" cy="26" r="2" />
              </g>
            </svg>
          </div>
          <span className="pf-ritual-number">01</span>
          <h4>{copy.step1}</h4>
          <p>{copy.step1Body}</p>
        </li>
        <li>
          <div className="pf-ritual-picture">
            <svg viewBox="0 0 120 150" fill="none" aria-hidden="true">
              <ellipse cx="60" cy="135" rx="34" ry="5" fill="#073570" opacity=".07" />
              <path d="M29 88H91V117Q91 130 78 130H42Q29 130 29 117Z" fill="white" stroke="#073570" strokeWidth="1.5" />
              <rect x="26" y="78" width="68" height="14" rx="4" fill="#073570" />
              <path d="M44 109Q60 96 76 109Q60 122 44 109Z" stroke="#6f94c0" strokeWidth="1.5" />
              <path className="pf-ritual-drop" d="M60 28C60 28 47 44 47 52A13 13 0 0 0 73 52C73 44 60 28 60 28Z" fill="#d9e8f8" stroke="#073570" strokeWidth="1.5" />
              <path d="M53 52Q53 58 59 59" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="pf-ritual-number">02</span>
          <h4>{copy.step2}</h4>
          <p>{copy.step2Body}</p>
        </li>
        <li>
          <div className="pf-ritual-picture">
            <svg viewBox="0 0 120 150" fill="none" aria-hidden="true">
              <ellipse cx="60" cy="135" rx="28" ry="5" fill="#073570" opacity=".07" />
              <path d="M34 60H86L79 118H41Z" fill="white" stroke="#073570" strokeWidth="1.5" />
              <rect x="41" y="118" width="38" height="13" rx="3" fill="#073570" />
              <path d="M35 66H85" stroke="#c7d9ee" strokeWidth="3" />
              <path d="M60 79L72 84V93C72 101 60 107 60 107S48 101 48 93V84Z" fill="#e7eff9" stroke="#073570" strokeWidth="1.3" />
              <path d="m55 92 4 4 7-8" stroke="#073570" strokeWidth="1.5" />
              <g className="pf-ritual-sun" stroke="#6f94c0" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="60" cy="31" r="9" />
                <path d="M60 14V10M60 48V52M43 31H39M77 31H81M48 19L45 16M72 43L75 46M72 19L75 16M48 43L45 46" />
              </g>
            </svg>
          </div>
          <span className="pf-ritual-number">03</span>
          <h4>{copy.step3}</h4>
          <p>{copy.step3Body}</p>
        </li>
      </ol>
    </div>
  );
}
