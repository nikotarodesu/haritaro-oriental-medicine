import type { CSSProperties } from "react";

const GENERATING = [
  { d: "M196 50 Q252 62 268 100", delay: "0.3s" },
  { d: "M282 132 Q284 188 254 220", delay: "1.7s" },
  { d: "M226 242 Q180 258 134 242", delay: "3.1s" },
  { d: "M106 220 Q76 188 78 132", delay: "4.5s" },
  { d: "M92 100 Q108 62 164 50", delay: "5.9s" },
] as const;

const CONTROLLING = [
  { d: "M192 62 L232 218", delay: "7.6s" },
  { d: "M224 228 L98 126", delay: "8.9s" },
  { d: "M102 118 L258 118", delay: "10.2s" },
  { d: "M262 126 L136 224", delay: "11.5s" },
  { d: "M124 218 L168 62", delay: "12.8s" },
] as const;

const BASE_PATHS = [...GENERATING, ...CONTROLLING].map(item => item.d);

const NODES = [
  { label: "木", color: "#4C8A68", className: "fe-node-a", x: 180, y: 45 },
  { label: "火", color: "#C4553B", className: "fe-node-b", x: 280, y: 118 },
  { label: "土", color: "#B98A2E", className: "fe-node-c", x: 242, y: 235 },
  { label: "金", color: "#8A949A", className: "fe-node-d", x: 118, y: 235 },
  { label: "水", color: "#5B84AE", className: "fe-node-e", x: 80, y: 118 },
] as const;

const CAPTIONS = [
  "相生：支え合う関係が、外側を巡る",
  "相剋：行き過ぎを抑える関係が、内側を交差する",
  "二つの関係が重なって、五行の図になる",
] as const;

export default function FiveElementsAnimation() {
  return (
    <div className="fe-anim">
      <svg
        viewBox="0 0 360 320"
        className="fe-anim-diagram"
        role="img"
        aria-labelledby="fe-anim-svg-title"
        aria-describedby="fe-anim-svg-desc"
      >
        <title id="fe-anim-svg-title">五行の相生と相剋</title>
        <desc id="fe-anim-svg-desc">外側の相生の矢印が木、火、土、金、水の順に伸び、次に内側の相剋の矢印が順に伸びるアニメーションです。</desc>
        <defs>
          <marker id="fe-arrow-base" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="fe-arrow-base-head" />
          </marker>
        </defs>
        {BASE_PATHS.map(d => (
          <path key={d} d={d} className="fe-base" markerEnd="url(#fe-arrow-base)" />
        ))}
        {GENERATING.map(item => (
          <path key={item.d} d={item.d} pathLength={100} className="fe-draw fe-draw-gen" style={{ animationDelay: item.delay }} />
        ))}
        {CONTROLLING.map(item => (
          <path key={item.d} d={item.d} pathLength={100} className="fe-draw fe-draw-ke" style={{ animationDelay: item.delay }} />
        ))}
        {NODES.map(node => (
          <g key={node.label}>
            <circle
              cx={node.x}
              cy={node.y}
              r="21"
              className={`fe-node ${node.className}`}
              style={{ "--nc": node.color, stroke: node.color } as CSSProperties}
            />
            <text x={node.x} y={node.y + 5.5} className="fe-node-label">{node.label}</text>
          </g>
        ))}
        <text x="180" y="156" className="fe-center">五行</text>
      </svg>
      <div className="fe-captions" aria-hidden="true">
        {CAPTIONS.map((caption, index) => (
          <p key={caption} className={`fe-caption fe-caption-${index + 1}`}>{caption}</p>
        ))}
      </div>
    </div>
  );
}
