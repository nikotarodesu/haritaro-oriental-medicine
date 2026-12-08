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
        {MERIDIANS.map((meridian, index) => (
          <g key={meridian.name}>
            <circle cx={meridian.x} cy={meridian.y} r="17" className="meridian-flow-node" style={{ animationDelay: `${index}s` }} />
            <text x={meridian.x} y={meridian.y + 3.5} className="meridian-flow-node-label" style={{ animationDelay: `${index}s` }}>{meridian.short}</text>
          </g>
        ))}
        <circle r="6" className="meridian-flow-dot">
          <animateMotion dur="12s" repeatCount="indefinite" path="M180,34 a126,126 0 1,1 -0.01,0" />
        </circle>
        <text x="180" y="154" className="meridian-flow-center">気血の巡り</text>
        <text x="180" y="174" className="meridian-flow-center">（流注）</text>
      </svg>
      <div className="meridian-flow-captions" aria-hidden="true">
        {MERIDIANS.map((meridian, index) => (
          <p key={meridian.name} className="meridian-flow-caption" style={{ animationDelay: `${index}s` }}>
            いまの流れ：<strong>{meridian.name}</strong>（{meridian.group}）{index === MERIDIANS.length - 1 ? " → 肺経へ戻る" : ""}
          </p>
        ))}
      </div>
    </div>
  );
}
