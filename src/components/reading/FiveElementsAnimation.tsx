import type { CSSProperties } from "react";

const ELEMENTS = [
  { label: "木", color: "#47825E", motif: "M0 4Q-11 4-9-5Q0-5 0 4ZM0 4Q0-7 10-7Q11 3 0 4ZM0 4V7" },
  { label: "火", color: "#BC4D32", motif: "M0 7C-7 7-9 0-4-4Q-4 0-2 0Q2-4 0-9C10-2 8 7 0 7ZM0 7Q-3 4 1 0Q4 4 0 7" },
  { label: "土", color: "#AF7C29", motif: "M-12 5L-3-6 2 0 6-4 12 5ZM-5-3L-3-1-1-3" },
  { label: "金", color: "#7F8893", motif: "M-10-2L-5-6H5L10-2 0 7ZM-10-2H10M0 7L-4-2 0-6 4-2Z" },
  { label: "水", color: "#487BA6", motif: "M-11-2Q-8-6-4-2T4-2T12-2M-11 3Q-8-1-4 3T4 3T12 3" },
] as const;

// A regular pentagon. Stop each line short of the medallion to leave room for its arrowhead.
const NODES = ELEMENTS.map((item, index) => {
  const angle = index * 2 * Math.PI / 5;
  return { ...item, x: Math.round(180 + 118 * Math.sin(angle)), y: Math.round(151 - 118 * Math.cos(angle)) };
});

const RELATIONS = [
  { kind: "gen", order: [0, 1, 2, 3, 4], start: 0, step: 1.4, label: "相生", note: "外側を巡り、次の働きを支える" },
  { kind: "ke", order: [0, 2, 4, 1, 3], start: 7.5, step: 1.3, label: "相剋", note: "内側を交差し、行き過ぎを抑える" },
] as const;

export default function FiveElementsAnimation() {
  return (
    <div className="fe-anim">
      <svg viewBox="0 0 360 288" className="fe-anim-diagram" role="img"
        aria-labelledby="fe-anim-svg-title" aria-describedby="fe-anim-svg-desc">
        <title id="fe-anim-svg-title">五行の相生と相剋</title>
        <desc id="fe-anim-svg-desc">相生は木、火、土、金、水の順に外側を巡り、相剋は木、土、水、火、金の順に内側を交差し、それぞれ木に戻ります。</desc>
        {RELATIONS.map(({ kind, order, start, step }) => (
          <g key={kind} className={`fe-${kind}`}>
            <defs>
              <marker id={`fe-head-${kind}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0 0L10 5L0 10 2 5Z" fill="currentColor" />
              </marker>
            </defs>
            {order.map((node, index) => {
              const d = kind === "gen" ? "M208 36A118 118 0 0 1 278 85" : "M189 60L239 216";
              return (
                <g key={node} transform={`rotate(${72 * node} 180 151)`}>
                  <path d={d} className="fe-base" markerEnd={`url(#fe-head-${kind})`} />
                  <path d={d} pathLength="100" className="fe-draw" style={{ animationDelay: `${start + index * step}s` }} />
                </g>
              );
            })}
          </g>
        ))}
        {NODES.map(({ x, y, color, label, motif }, index) => (
          <g key={label} transform={`translate(${x} ${y})`} style={{ "--nc": color } as CSSProperties}>
            <circle r="26" className={`fe-node fe-node-${"abcde"[index]}`} />
            <circle r="22.5" fill="none" stroke={color} strokeOpacity=".4" />
            <path d={motif} transform="translate(0 -10) scale(.84)" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <text y="14" className="fe-node-label">{label}</text>
          </g>
        ))}
        <text x="180" y="160" className="fe-center">五行</text>
      </svg>
      <div className="fe-captions">
        {RELATIONS.map(({ kind, label, note }) => (
          <p key={kind} className={`fe-caption fe-${kind}`}><strong>{label}</strong>{note}</p>
        ))}
      </div>
    </div>
  );
}
