"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/components/i18n-provider";

export interface ShowcaseItem {
  id: string;
  name: string;
  sku: string;
  brand: string | null;
  category: string;
  image: string | null;
}

/* ── Isometric projection ─────────────────────────────────────────────────── */
const COS = 0.866;
const OX = 230;
const OY = 300;
const W = 150; // carton length (x)
const D = 120; // carton depth (y)
const H = 92; // carton height (z)
const PALLET = 18;

type P = [number, number];
const iso = (x: number, y: number, z: number): P => [OX + (x - y) * COS, OY + (x + y) * 0.5 - z];
const pts = (...p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
/** SVG matrix mapping local (u right, v down) onto an isometric face. */
const faceX = (x: number, y: number, z: number) => {
  const [e, f] = iso(x, y, z);
  return `matrix(${COS} -0.5 0 1 ${e.toFixed(1)} ${f.toFixed(1)})`;
};
const faceY = (x: number, y: number, z: number) => {
  const [e, f] = iso(x, y, z);
  return `matrix(${COS} 0.5 0 1 ${e.toFixed(1)} ${f.toFixed(1)})`;
};

const INK = "var(--brand)";
const EASE = [0.22, 1, 0.36, 1] as const;

/** 2 × 2 × 2 cartons in painter's order (back to front, bottom to top). */
const CARTONS = [0, 1]
  .flatMap((k) => [
    [0, 0, k],
    [1, 0, k],
    [0, 1, k],
    [1, 1, k],
  ])
  .map(([i, j, k]) => ({ x0: i * W, y0: j * D, z0: k * H }));

function Carton({ x0, y0, z0, index, reduce }: { x0: number; y0: number; z0: number; index: number; reduce: boolean | null }) {
  const x1 = x0 + W;
  const y1 = y0 + D;
  const z1 = z0 + H;
  const ym = y0 + D / 2;
  return (
    <motion.g
      initial={reduce ? false : { opacity: 0, y: -46 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25 + index * 0.08, ease: EASE }}
      stroke={INK}
      strokeOpacity=".62"
      strokeWidth=".9"
      strokeLinejoin="round"
    >
      <polygon points={pts(iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1))} fill="#ffffff" />
      <polygon points={pts(iso(x0, y1, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x0, y1, z0))} fill="var(--carton-left)" />
      <polygon points={pts(iso(x1, y0, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x1, y0, z0))} fill="var(--carton-right)" />
      {/* Tape across the lid, folding down the right face */}
      <polygon points={pts(iso(x0, ym - 9, z1), iso(x1, ym - 9, z1), iso(x1, ym + 9, z1), iso(x0, ym + 9, z1))} fill="var(--brand-tint)" strokeOpacity=".35" />
      <polygon points={pts(iso(x1, ym - 9, z1), iso(x1, ym + 9, z1), iso(x1, ym + 9, z1 - 14), iso(x1, ym - 9, z1 - 14))} fill="var(--carton-tape)" strokeOpacity=".35" />
      {/* Hand-hold cut-out on the front face */}
      <g transform={faceY(x0, y1, z1)}>
        <rect x={W / 2 - 16} y="13" width="32" height="8" rx="4" fill="var(--carton-left)" strokeOpacity=".5" />
      </g>
    </motion.g>
  );
}

function Barcode({ seed }: { seed: string }) {
  const bars: Array<[number, number]> = [];
  let x = 0;
  for (let i = 0; x < 78; i++) {
    const c = seed.charCodeAt(i % seed.length) || 7;
    const w = (c % 3) + 0.8;
    if (i % 2 === 0) bars.push([x, w]);
    x += w + ((c >> 2) % 2) + 0.6;
  }
  return (
    <g fill={INK}>
      {bars.map(([bx, bw], i) => (
        <rect key={i} x={bx} y="0" width={bw} height="16" />
      ))}
    </g>
  );
}

/**
 * Hero visual: a technical drawing of a wholesale pallet. The label on the
 * front carton cycles through real catalog references, the floating card
 * shows the matching Cloudinary photo. Static and first item only when the
 * user prefers reduced motion.
 */
export function PalletShowcase({ items, paused }: { items: ShowcaseItem[]; paused: boolean }) {
  const reduce = useReducedMotion();
  const { t, lang } = useI18n();
  const rtl = lang === "ar";
  const [index, setIndex] = useState(0);
  const current = items[index % Math.max(items.length, 1)] ?? null;

  useEffect(() => {
    if (reduce || paused || items.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), 3800);
    return () => clearInterval(id);
  }, [reduce, paused, items.length]);

  const lx = 2 * W;
  const ly = 2 * D;
  const lz = 2 * H;
  const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

  return (
    <div className="b2b-showcase" dir="ltr">
      <svg className="b2b-pallet" viewBox="0 70 640 554" fill="none" role="img" aria-labelledby="pallet-title">
        <title id="pallet-title">{t("pallet.title")}</title>
        <defs>
          <pattern id="pallet-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" stroke={INK} strokeOpacity=".05" strokeWidth=".8" />
          </pattern>
          <radialGradient id="pallet-floor">
            <stop stopColor={INK} stopOpacity=".14" />
            <stop offset="1" stopColor={INK} stopOpacity="0" />
          </radialGradient>
          <clipPath id="label-clip">
            <rect x="12" y="18" width="96" height="66" rx="2" />
          </clipPath>
        </defs>

        <rect width="640" height="624" fill="url(#pallet-grid)" />
        <ellipse cx="260" cy="560" rx="250" ry="62" fill="url(#pallet-floor)" />

        {/* Pallet */}
        <motion.g
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          stroke={INK}
          strokeOpacity=".6"
          strokeWidth=".9"
          strokeLinejoin="round"
        >
          <polygon points={pts(iso(-6, -6, 0), iso(lx + 6, -6, 0), iso(lx + 6, ly + 6, 0), iso(-6, ly + 6, 0))} fill="var(--carton-top)" />
          <polygon points={pts(iso(-6, ly + 6, 0), iso(lx + 6, ly + 6, 0), iso(lx + 6, ly + 6, -PALLET), iso(-6, ly + 6, -PALLET))} fill="var(--carton-left)" />
          <polygon points={pts(iso(lx + 6, -6, 0), iso(lx + 6, ly + 6, 0), iso(lx + 6, ly + 6, -PALLET), iso(lx + 6, -6, -PALLET))} fill="var(--carton-right)" />
          {[0.18, 0.5, 0.82].map((t) => (
            <g key={t}>
              <polygon
                points={pts(
                  iso(-6 + t * (lx + 12) - 14, ly + 6, -4),
                  iso(-6 + t * (lx + 12) + 14, ly + 6, -4),
                  iso(-6 + t * (lx + 12) + 14, ly + 6, -PALLET + 3),
                  iso(-6 + t * (lx + 12) - 14, ly + 6, -PALLET + 3),
                )}
                fill="var(--carton-tape)"
                strokeOpacity=".35"
              />
              <polygon
                points={pts(
                  iso(lx + 6, -6 + t * (ly + 12) - 12, -4),
                  iso(lx + 6, -6 + t * (ly + 12) + 12, -4),
                  iso(lx + 6, -6 + t * (ly + 12) + 12, -PALLET + 3),
                  iso(lx + 6, -6 + t * (ly + 12) - 12, -PALLET + 3),
                )}
                fill="var(--carton-shade)"
                strokeOpacity=".35"
              />
            </g>
          ))}
        </motion.g>

        {CARTONS.map((c, i) => (
          <Carton key={i} {...c} index={i} reduce={reduce} />
        ))}

        {/* Stencil on the front carton */}
        <motion.g
          transform={faceY(W, 2 * D, 2 * H)}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.5 }}
          fill={INK}
        >
          <text x="18" y="52" fontSize="15" fontWeight="600" letterSpacing="4" fillOpacity=".78">
            FIKRACOS
          </text>
          <text x="18" y="66" fontSize="6.5" letterSpacing="1.6" fillOpacity=".55">
            VENTE EN GROS · PRO SANTÉ
          </text>
          <g stroke={INK} strokeOpacity=".6" strokeWidth="1" fill="none" transform="translate(124 18)">
            <path d="M3 14V2M0 5l3-3 3 3M11 14V2M8 5l3-3 3 3" />
          </g>
        </motion.g>

        {/* Label on the front carton: real reference, no price, no lot */}
        <motion.g
          transform={faceX(lx, ly, lz)}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.5 }}
        >
          <rect x="12" y="18" width="96" height="66" rx="2" fill="#ffffff" stroke={INK} strokeOpacity=".55" strokeWidth=".8" />
          <g clipPath="url(#label-clip)">
            <AnimatePresence mode="wait" initial={false}>
              {current && (
                <motion.g
                  key={current.id}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  fill={INK}
                >
                  <text x="17" y="27" fontSize="4.6" letterSpacing="1.1" fillOpacity=".55">
                    RÉF. FIKRACOS
                  </text>
                  <text x="17" y="37" fontSize="8.4" fontWeight="600" fontFamily="var(--font-geist-mono), ui-monospace, monospace">
                    {short(current.sku, 16)}
                  </text>
                  <text x="17" y="45.5" fontSize="5.2" fontWeight="600" letterSpacing=".5">
                    {short((current.brand || current.category).toUpperCase(), 24)}
                  </text>
                  <text x="17" y="52.5" fontSize="4.6" fillOpacity=".75">
                    {short(current.name, 34)}
                  </text>
                  <g transform="translate(17 60)">
                    <Barcode seed={current.sku} />
                  </g>
                </motion.g>
              )}
            </AnimatePresence>
            {!reduce && !paused && (
              <motion.rect
                x="14"
                width="92"
                height=".8"
                fill="var(--brand-accent)"
                initial={{ y: 59 }}
                animate={{ y: [59, 77, 59] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </g>
        </motion.g>

        {/* Callout */}
        <motion.g
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.6 }}
        >
          <motion.path
            d={`M${iso(lx, ly - 104, lz - 34).join(" ")} L 500 318 H 510`}
            stroke={INK}
            strokeOpacity=".55"
            strokeWidth=".8"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 1.5, duration: 0.7, ease: EASE }}
          />
          <circle cx={iso(lx, ly - 104, lz - 34)[0]} cy={iso(lx, ly - 104, lz - 34)[1]} r="2.2" fill={INK} />
          {/* Arabic callout is right-aligned on the canvas edge so it never runs into the stack. */}
          <g direction={rtl ? "rtl" : "ltr"} textAnchor="start">
            <text x={rtl ? 636 : 514} y="314" fill={INK} fontSize={rtl ? 10 : 9} fontWeight="600">
              {t("pallet.callout1")}
            </text>
            <text x={rtl ? 636 : 514} y="328" fill="var(--slate)" fontSize={rtl ? 9 : 8}>
              {t("pallet.callout2")}
            </text>
            <text x={rtl ? 636 : 514} y="341" fill="var(--slate)" fontSize={rtl ? 9 : 8}>
              {t("pallet.callout3")}
            </text>
          </g>
        </motion.g>

        {/* Dimension line along the front edge */}
        <motion.g
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.6 }}
          stroke={INK}
          strokeOpacity=".5"
          strokeWidth=".8"
        >
          <path d={`M${pts(iso(lx + 34, -6, -PALLET))} L${pts(iso(lx + 34, ly + 6, -PALLET))}`} />
          <path d={`M${pts(iso(lx + 26, -6, -PALLET))} L${pts(iso(lx + 42, -6, -PALLET))}`} />
          <path d={`M${pts(iso(lx + 26, ly + 6, -PALLET))} L${pts(iso(lx + 42, ly + 6, -PALLET))}`} />
          <text
            transform={faceX(lx + 52, ly / 2 + 58, -PALLET)}
            x="0"
            y="0"
            fontSize="7.5"
            letterSpacing="1.6"
            fill={INK}
            fillOpacity=".7"
            stroke="none"
          >
            PALETTE · 2 × 2 × 2 CARTONS
          </text>
        </motion.g>
      </svg>

      {/* Product card synced with the label */}
      {current && (
        <div className="b2b-showcase-card" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              className="b2b-showcase-inner"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className="b2b-showcase-img">
                {current.image ? <Image src={current.image} alt="" fill sizes="72px" /> : null}
              </div>
              <div>
                <span>{current.brand || current.category}</span>
                <strong>{current.name}</strong>
                <code>{current.sku}</code>
              </div>
            </motion.div>
          </AnimatePresence>
          {!reduce && items.length > 1 && (
            <span key={`${current.id}-bar`} className={`b2b-showcase-progress ${paused ? "is-paused" : ""}`} />
          )}
        </div>
      )}
    </div>
  );
}
