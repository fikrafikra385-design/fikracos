/**
 * Sealed wholesale carton with three delivery routes. Used on the auth panel.
 * Pure CSS animation (b2b.css): tape seal draws, routes flow, nodes pulse.
 */
export function SupplyMark() {
  return (
    <svg className="b2b-supply" viewBox="0 0 360 300" fill="none" aria-hidden="true">
      <g stroke="#ffffff" strokeOpacity=".18">
        <path className="b2b-supply-route" d="M180 200 C 120 230, 80 240, 40 262" />
        <path className="b2b-supply-route r2" d="M180 200 C 180 240, 180 250, 180 276" />
        <path className="b2b-supply-route r3" d="M180 200 C 240 230, 280 240, 320 262" />
      </g>
      {[
        [40, 262],
        [180, 276],
        [320, 262],
      ].map(([cx, cy], i) => (
        <g key={i} className={`b2b-supply-node n${i + 1}`}>
          <circle cx={cx} cy={cy} r="10" stroke="#ffffff" strokeOpacity=".35" />
          <circle cx={cx} cy={cy} r="3.5" fill="#ffffff" />
        </g>
      ))}

      <g className="b2b-supply-box" strokeLinejoin="round">
        <path d="M180 70 260 108 180 146 100 108Z" fill="#ffffff" fillOpacity=".1" stroke="#ffffff" strokeOpacity=".7" />
        <path d="M100 108v74l80 38v-74z" fill="#ffffff" fillOpacity=".04" stroke="#ffffff" strokeOpacity=".7" />
        <path d="M260 108v74l-80 38v-74z" fill="#ffffff" fillOpacity=".08" stroke="#ffffff" strokeOpacity=".7" />
        <path className="b2b-supply-tape" pathLength={1} d="M140 89 220 127v20" stroke="var(--brand-tint-2)" strokeWidth="5" strokeLinecap="round" />
        <path d="M118 150l26 12M118 160l18 8" stroke="#ffffff" strokeOpacity=".5" />
        <g className="b2b-supply-seal">
          <circle cx="224" cy="170" r="13" fill="var(--brand)" stroke="#ffffff" strokeOpacity=".8" />
          <path d="m218 170 4 4 8-8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
