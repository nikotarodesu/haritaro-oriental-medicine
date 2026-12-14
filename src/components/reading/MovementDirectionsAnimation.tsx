const ARROWS = [
  { d: "M180 128 V44", tone: "green", delay: "0.3s" },
  { d: "M180 168 V252", tone: "green", delay: "2.7s" },
  { d: "M138 118 H48", tone: "ochre", delay: "5.1s" },
  { d: "M312 182 H222", tone: "ochre", delay: "7.5s" },
] as const;

const LABELS = [
  { text: "昇", tone: "green", delay: "0.3s", x: 180, y: 28 },
  { text: "降", tone: "green", delay: "2.7s", x: 180, y: 280 },
  { text: "出", tone: "ochre", delay: "5.1s", x: 28, y: 124 },
  { text: "入", tone: "ochre", delay: "7.5s", x: 332, y: 188 },
] as const;

const CAPTIONS = [
  "昇：脾が得たものを、上へ運ぶ",
  "降：胃が飲食を、下へ送る",
  "出：内側から、外側へ向かう",
  "入：外側から、内側へ向かう",
] as const;

export default function MovementDirectionsAnimation() {
  return (
    <div className="mv-anim">
      <svg
        viewBox="0 0 360 300"
        className="mv-anim-diagram"
        role="img"
        aria-labelledby="mv-anim-svg-title"
        aria-describedby="mv-anim-svg-desc"
      >
        <title id="mv-anim-svg-title">昇・降・出・入の四つの向き</title>
        <desc id="mv-anim-svg-desc">体の内側を表す箱から、昇は上へ、降は下へ、出は左上から外へ、入は右下から内へ向かう矢印が順に伸びるアニメーションです。</desc>
        <defs>
          <marker id="mv-arrow-base" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className="mv-arrow-base-head" />
          </marker>
        </defs>
        <rect x="100" y="70" width="160" height="150" rx="16" className="mv-body" />
        <text x="180" y="153" className="mv-body-label">体の内側</text>
        {LABELS.map(label => (
          <circle key={label.text} cx={label.x} cy={label.y - 6} r="18"
            stroke={label.tone === "green" ? "var(--guide-green)" : "var(--guide-ochre)"}
            strokeOpacity=".65" strokeWidth="1.5" fill="var(--bg-card)" />
        ))}
        {ARROWS.map(item => (
          <path key={item.d} d={item.d} className="mv-base" markerEnd="url(#mv-arrow-base)" />
        ))}
        {ARROWS.map(item => (
          <path
            key={item.d}
            d={item.d}
            pathLength={100}
            className={item.tone === "green" ? "mv-draw mv-draw--green" : "mv-draw mv-draw--ochre"}
            style={{ animationDelay: item.delay }}
          />
        ))}
        {LABELS.map(label => (
          <text
            key={label.text}
            x={label.x}
            y={label.y}
            className={label.tone === "green" ? "mv-label mv-label--green" : "mv-label mv-label--ochre"}
            style={{ animationDelay: label.delay }}
          >
            {label.text}
          </text>
        ))}
      </svg>
      <div className="mv-captions" aria-hidden="true">
        {CAPTIONS.map((caption, index) => (
          <p key={caption} className={`mv-caption mv-caption-${index + 1}`}>{caption}</p>
        ))}
      </div>
    </div>
  );
}
