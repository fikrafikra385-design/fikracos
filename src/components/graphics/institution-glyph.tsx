import type { InstitutionType } from "@/lib/types";

/**
 * Line glyphs for the five institution types. Strokes use pathLength=1 so the
 * CSS in b2b.css can draw them in on hover or when selected.
 */
export function InstitutionGlyph({ type, size = 40 }: { type: InstitutionType; size?: number }) {
  return (
    <svg
      className="b2b-glyph"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {type === "PHARMACIE" && (
        <>
          <path pathLength={1} d="M7 17v16h26V17" />
          <path pathLength={1} d="M5 17 9 9h22l4 8z" />
          <path pathLength={1} d="M16 33v-8h8v8" />
          <path pathLength={1} d="M20 11.5v4M18 13.5h4" />
        </>
      )}
      {type === "MEDECIN" && (
        <>
          <path pathLength={1} d="M11 6v9a7 7 0 0 0 14 0V6" />
          <path pathLength={1} d="M18 22v4a7 7 0 0 0 14 0v-3" />
          <circle pathLength={1} cx="32" cy="20" r="3" />
          <path pathLength={1} d="M9 6h4M23 6h4" />
        </>
      )}
      {type === "MEDECIN_DENTISTE" && (
        <>
          <path
            pathLength={1}
            d="M13 7c-4 0-6 3-6 7 0 5 2 7 3 11 1 5 2 9 4 9s2.5-6 3-9c.4-2 1.2-3 3-3s2.6 1 3 3c.5 3 1 9 3 9s3-4 4-9c1-4 3-6 3-11 0-4-2-7-6-7-3 0-4 2-7 2s-4-2-7-2Z"
          />
          <path pathLength={1} d="M14 13c1.5-1 3-1 4.5 0" />
        </>
      )}
      {type === "PARAPHARMACIE" && (
        <>
          <path pathLength={1} d="M13 16h14v17a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2z" />
          <path pathLength={1} d="M16 16v-4h8v4" />
          <path pathLength={1} d="M20 12V7h6" />
          <path pathLength={1} d="M17 24h6M20 21v6" />
        </>
      )}
      {type === "LABORATOIRE" && (
        <>
          <path pathLength={1} d="M16 6h8M17 6v10L8.5 31a2.5 2.5 0 0 0 2.2 3.8h18.6a2.5 2.5 0 0 0 2.2-3.8L23 16V6" />
          <path pathLength={1} d="M12.5 25h15" />
          <circle pathLength={1} cx="18" cy="29.5" r="1.3" />
          <circle pathLength={1} cx="23.5" cy="28.5" r="1" />
        </>
      )}
      {type === "AUTRE" && (
        <>
          <path pathLength={1} d="M8 34V12l12-6 12 6v22" />
          <path pathLength={1} d="M5 34h30" />
          <path pathLength={1} d="M14 17h3M23 17h3M14 23h3M23 23h3" />
          <path pathLength={1} d="M18 34v-6h4v6" />
        </>
      )}
    </svg>
  );
}
