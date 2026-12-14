import type { CSSProperties } from "react";

const MERIDIANS = [
  { short: "肺", name: "肺経", group: "手太陰", x: 180, y: 34 },
  { short: "大腸", name: "大腸経", group: "手陽明", x: 243, y: 51 },
  { short: "胃", name: "胃経", group: "足陽明", x: 289, y: 97 },
  { short: "脾", name: "脾経", group: "足太陰", x: 306, y: 160 },
  { short: "心", name: "心経", group: "手少陰", x: 289, y: 223 },
  { short: "小腸", name: "小腸経", group: "手太陽", x: 243, y: 269 },
  { short: "膀胱", name: "膀胱経", group: "足太陽", x: 180, y: 286 },
  { short: "腎", name: "腎経", group: "足少陰", x: 117, y: 269 },
  { short: "心包", name: "心包経", group: "手厥陰", x: 71, y: 223 },
  { short: "三焦", name: "三焦経", group: "手少陽", x: 54, y: 160 },
  { short: "胆", name: "胆経", group: "足少陽", x: 71, y: 97 },
  { short: "肝", name: "肝経", group: "足厥陰", x: 117, y: 51 },
] as const;

export default function MeridianFlowAnimation() {
  return (
    <div className="meridian-flow">
      <svg
        viewBox="0 0 360 330"
        className="meridian-flow-diagram"
        role="img"
        aria-labelledby="meridian-flow-svg-title"
        aria-describedby="meridian-flow-svg-desc"
      >
        <title id="meridian-flow-svg-title">十二経脈の流注</title>
        <desc id="meridian-flow-svg-desc">肺経から始めて、大腸経、胃経、脾経、心経、小腸経、膀胱経、腎経、心包経、三焦経、胆経、肝経の順に巡り、肺経に戻る環状のアニメーションです。</desc>
        <circle cx="180" cy="160" r="126" className="meridian-flow-ring" />
        <circle cx="180" cy="160" r="94" className="meridian-flow-track" />
        <g className="meridian-flow-pointer">
          <path d="M139 75.45A94 94 0 0 1 180 66" fill="none" stroke="var(--guide-ochre)" strokeWidth="2" strokeLinecap="round" />
          <circle cx="180" cy="66" r="5" className="meridian-flow-dot" />
        </g>
        {MERIDIANS.map((meridian, index) => (
          <g key={meridian.name} style={{ "--step": `${index}s` } as CSSProperties}>
            <path d="M209 34l6 4-7 2" transform={`rotate(${30 * index} 180 160)`} className="meridian-flow-arrow" />
            <circle cx={meridian.x} cy={meridian.y} r="21" className="meridian-flow-node" />
            <text x={meridian.x} y={meridian.y + 5} className="meridian-flow-node-label">{meridian.short}</text>
            <g className="meridian-flow-current">
              <text x="180" y="156" className="meridian-flow-group">{meridian.group}</text>
              <text x="180" y="188" className="meridian-flow-name">{meridian.name}</text>
            </g>
          </g>
        ))}
        <text x="180" y="123" className="meridian-flow-center">十二経脈の流注</text>
      </svg>
      <div className="meridian-flow-captions" aria-hidden="true">
        {MERIDIANS.map((meridian, index) => (
          <p key={meridian.name} className="meridian-flow-caption" style={{ animationDelay: `${index}s` }}>
            {index + 1}. <strong>{meridian.name}</strong>（{meridian.group}）{index === MERIDIANS.length - 1 ? " → 肺経へ戻る" : ""}
          </p>
        ))}
      </div>
    </div>
  );
}
