const TICKS = [
  { x: 110, label: "3寸", anim: "cunTickA" },
  { x: 180, label: "6寸", anim: "cunTickB" },
  { x: 250, label: "9寸", anim: "cunTickC" },
  { x: 320, label: "12寸", anim: "cunTickD" },
] as const;

export default function FingerCunMeasureAnimation() {
  return (
    <svg
      viewBox="0 0 360 240"
      className="cun-measure-diagram"
      role="img"
      aria-labelledby="cun-measure-svg-title"
      aria-describedby="cun-measure-svg-desc"
    >
      <title id="cun-measure-svg-title">四指寸で前腕の12寸を測る</title>
      <desc id="cun-measure-svg-desc">四指をそろえた幅（3寸）が、手首の横じわからひじの横じわまでを4回進み、前腕の12寸を測り切るアニメーションです。</desc>
      <text x="42" y="30" className="cun-measure-heading">四指をそろえた幅 ＝ 3寸</text>
      <rect x="40" y="118" width="280" height="34" rx="17" className="cun-measure-arm" />
      <circle cx="40" cy="135" r="4" className="cun-measure-dot" />
      <circle cx="320" cy="135" r="4" className="cun-measure-dot" />
      <text x="40" y="172" className="cun-measure-endlabel">手首</text>
      <text x="320" y="172" className="cun-measure-endlabel">肘</text>
      {TICKS.map(tick => (
        <g key={tick.label}>
          <path d={`M${tick.x} 118 V152`} className="cun-measure-tick" style={{ animationName: tick.anim }} />
          <text x={tick.x} y="196" className="cun-measure-count" style={{ animationName: tick.anim }}>{tick.label}</text>
        </g>
      ))}
      <g className="cun-measure-fingers">
        <rect x="44" y="66" width="14" height="44" rx="7" className="cun-measure-finger" />
        <rect x="61" y="60" width="14" height="50" rx="7" className="cun-measure-finger" />
        <rect x="78" y="62" width="14" height="48" rx="7" className="cun-measure-finger" />
        <rect x="95" y="68" width="14" height="42" rx="7" className="cun-measure-finger" />
        <path d="M42 116 H111" className="cun-measure-width" />
      </g>
      <g className="cun-measure-bracket">
        <path d="M40 208 V216 H320 V208" className="cun-measure-bracket-line" />
        <text x="180" y="232" className="cun-measure-total">前腕は 12寸</text>
      </g>
    </svg>
  );
}
