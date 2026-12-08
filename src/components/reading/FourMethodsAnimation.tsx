import type { CSSProperties } from "react";

const METHODS = [
  { name: "望診", x: 26, center: 60, cardAnim: "fourCardA", slotAnim: "fourSlotA", chip: "見た様子", chipWidth: 60, delay: "0.6s" },
  { name: "聞診", x: 106, center: 140, cardAnim: "fourCardB", slotAnim: "fourSlotB", chip: "声やにおい", chipWidth: 62, delay: "2.55s" },
  { name: "問診", x: 186, center: 220, cardAnim: "fourCardC", slotAnim: "fourSlotC", chip: "本人の話", chipWidth: 60, delay: "4.5s" },
  { name: "切診", x: 266, center: 300, cardAnim: "fourCardD", slotAnim: "fourSlotD", chip: "触れた感触", chipWidth: 64, delay: "6.45s" },
] as const;

export default function FourMethodsAnimation() {
  return (
    <svg
      viewBox="0 0 360 250"
      className="four-methods-diagram"
      role="img"
      aria-labelledby="four-methods-svg-title"
      aria-describedby="four-methods-svg-desc"
    >
      <title id="four-methods-svg-title">四診の記録が見立てに集まる</title>
      <desc id="four-methods-svg-desc">望診・聞診・問診・切診の四つの記録が、順に下の見立ての枠へ集まって残ります。全部そろってしばらく止まったあと、文字も色も一斉に消えて、また一から繰り返すアニメーションです。</desc>
      <g className="four-methods-guides">
        {METHODS.map(method => (
          <path key={method.name} d={`M${method.center} 88 V160`} />
        ))}
      </g>
      {METHODS.map(method => (
        <rect
          key={method.name}
          x={method.x}
          y="42"
          width="68"
          height="42"
          rx="9"
          className="four-methods-card"
          style={{ animationName: method.cardAnim } as CSSProperties}
        />
      ))}
      {METHODS.map(method => (
        <text key={method.name} x={method.center} y="68" className="four-methods-name">{method.name}</text>
      ))}
      <rect x="16" y="150" width="328" height="66" rx="12" className="four-methods-panel" />
      <text x="180" y="142" className="four-methods-panel-label">見立て（証）</text>
      {METHODS.map(method => (
        <rect key={method.name} x={method.x + 2} y="166" width="64" height="34" rx="8" className="four-methods-slot-outline" />
      ))}
      {METHODS.map(method => (
        <rect
          key={method.name}
          x={method.x + 2}
          y="166"
          width="64"
          height="34"
          rx="8"
          className="four-methods-slot"
          style={{ animationName: method.slotAnim } as CSSProperties}
        />
      ))}
      {METHODS.map(method => (
        <g key={method.name} transform={`translate(${method.center} 92)`}>
          <g className="four-methods-chip" style={{ animationDelay: method.delay }}>
            <rect x={-method.chipWidth / 2} y="-10" width={method.chipWidth} height="20" rx="10" className="four-methods-chip-box" />
            <text y="3.5" className="four-methods-chip-text">{method.chip}</text>
          </g>
        </g>
      ))}
      <text x="180" y="238" className="four-methods-note">四つの記録を合わせて、見立てを考えます</text>
    </svg>
  );
}
