/**
 * Auth panel illustration: a wholesale carton drawn in isometric line art.
 * The edges draw in, the reference label's barcode prints bar by bar, the tape
 * is applied, then a scanner band sweeps the carton on a loop. CSS only (b2b.css).
 */
const BARS = [0.28, 0.33, 0.37, 0.44, 0.48, 0.55, 0.6, 0.66, 0.7, 0.75];

// Left face of the carton: u runs along its width, v down its height.
const face = (u: number, v: number): [number, number] => [110 + 90 * u, 125 + 45 * u + 100 * v];

export function SupplyMark() {
  return (
    <svg className="b2b-supply" viewBox="0 0 400 340" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="b2b-supply-clip">
          <path d="M200 80 290 125v100l-90 45-90-45V125z" />
        </clipPath>
        <linearGradient id="b2b-supply-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".85" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#fff" stopOpacity=".7" />
        </linearGradient>
      </defs>

      {/* drafting corner marks */}
      <g className="b2b-supply-marks" stroke="#fff" strokeOpacity=".35">
        <path d="M44 64v-20h20M356 64v-20h-20M44 276v20h20M356 276v20h-20" />
      </g>

      <ellipse className="b2b-supply-ground" cx="200" cy="300" rx="104" ry="15" fill="#000" fillOpacity=".22" />

      <g className="b2b-supply-box" strokeLinejoin="round" strokeLinecap="round">
        <g className="b2b-supply-fill">
          <path d="M200 80 290 125 200 170 110 125Z" fill="#fff" fillOpacity=".13" />
          <path d="M110 125 200 170v100l-90-45z" fill="#fff" fillOpacity=".04" />
          <path d="M290 125 200 170v100l90-45z" fill="#fff" fillOpacity=".08" />
        </g>

        <g stroke="#fff" strokeOpacity=".85" strokeWidth="1.4">
          <path className="b2b-supply-edge e1" pathLength={1} d="M200 80 290 125 200 170 110 125Z" />
          <path className="b2b-supply-edge e2" pathLength={1} d="M110 125v100l90 45V170" />
          <path className="b2b-supply-edge e3" pathLength={1} d="M290 125v100l-90 45" />
        </g>

        {/* tape across the lid and down the right face */}
        <path
          className="b2b-supply-tape"
          pathLength={1}
          d="M155 102.5 245 147.5v44"
          stroke="var(--brand-tint-2)"
          strokeWidth="9"
          strokeOpacity=".9"
          strokeLinecap="butt"
        />

        {/* reference label with printing barcode */}
        <path
          className="b2b-supply-label"
          d={`M${face(0.16, 0.2).join(" ")}L${face(0.84, 0.2).join(" ")}L${face(0.84, 0.66).join(" ")}L${face(0.16, 0.66).join(" ")}Z`}
          fill="#fff"
          fillOpacity=".92"
        />
        <g stroke="var(--brand)" strokeWidth="1.6">
          {BARS.map((u, i) => (
            <path
              key={u}
              className="b2b-supply-bar"
              pathLength={1}
              style={{ ["--i" as string]: i }}
              strokeWidth={i % 3 === 0 ? 2.6 : 1.4}
              d={`M${face(u, 0.31).join(" ")}L${face(u, 0.5).join(" ")}`}
            />
          ))}
          <path
            className="b2b-supply-bar"
            pathLength={1}
            style={{ ["--i" as string]: 10 }}
            strokeWidth="1.2"
            strokeOpacity=".55"
            d={`M${face(0.28, 0.58).join(" ")}L${face(0.62, 0.58).join(" ")}`}
          />
        </g>

        {/* scanner band, clipped to the carton silhouette */}
        <g clipPath="url(#b2b-supply-clip)">
          <rect className="b2b-supply-beam" x="100" y="60" width="200" height="46" fill="url(#b2b-supply-beam)" />
        </g>

        <g className="b2b-supply-seal">
          <circle cx="248" cy="214" r="14" fill="var(--brand)" stroke="#fff" strokeOpacity=".9" />
          <path d="m241.500 214 4.500 4.500 8-9" stroke="#fff" strokeWidth="1.8" />
        </g>
      </g>
    </svg>
  );
}
