import type { CSSProperties } from "react";

const ROWS = [
  { name: "気虚", y: 66, labelY: 83 },
  { name: "気滞", y: 106, labelY: 123 },
  { name: "血虚", y: 146, labelY: 163 },
  { name: "水滞・痰湿", y: 186, labelY: 203 },
] as const;

const SEGMENTS = [
  { x: 150, y: 66, anim: "tallySegA", fill: "var(--guide-green)" },
  { x: 188, y: 66, anim: "tallySegC", fill: "var(--guide-green)" },
  { x: 150, y: 106, anim: "tallySegB", fill: "var(--guide-ochre)" },
  { x: 150, y: 186, anim: "tallySegD", fill: "var(--guide-blue, #6FA8CF)" },
] as const;

const CHIPS = [
  { label: "疲れが抜けない", tx: "-83px", ty: "53px", delay: "0.2s" },
  { label: "ため息をよくつく", tx: "-83px", ty: "93px", delay: "2.2s" },
  { label: "食後に眠くなる", tx: "-45px", ty: "53px", delay: "4.2s" },
  { label: "夕方に足がむくむ", tx: "-83px", ty: "173px", delay: "6.2s" },
] as const;

export default function DiagnosisTallyAnimation() {
  return (
    <figure className="tally-anim">
      <svg
        viewBox="0 0 360 268"
        className="tally-anim-diagram"
        role="img"
        aria-labelledby="tally-anim-svg-title"
        aria-describedby="tally-anim-svg-desc"
      >
        <title id="tally-anim-svg-title">選んだ項目が分類ごとに数えられる仕組み</title>
        <desc id="tally-anim-svg-desc">選んだ項目が分類の行へ届くと、その行のマスに初めて色がつきます。全部そろってしばらく止まったあと、色は一斉に消えて無色に戻り、また一から繰り返すアニメーションです。</desc>
        {ROWS.map(row => (
          <text key={row.name} x="24" y={row.labelY} className="tally-row-label">{row.name}</text>
        ))}
        {ROWS.map(row => (
          <g key={row.name} className="tally-slots">
            {[150, 188, 226].map(x => (
              <rect key={x} x={x} y={row.y} width="34" height="15" rx="4" />
            ))}
          </g>
        ))}
        {SEGMENTS.map(seg => (
          <rect
            key={`${seg.x}-${seg.y}`}
            x={seg.x}
            y={seg.y}
            width="34"
            height="15"
            rx="4"
            className="tally-seg"
            style={{ animationName: seg.anim, fill: seg.fill } as CSSProperties}
          />
        ))}
        <g transform="translate(250 20)">
          {CHIPS.map(chip => (
            <g key={chip.label} className="tally-chip" style={{ "--tx": chip.tx, "--ty": chip.ty, animationDelay: chip.delay } as CSSProperties}>
              <rect x="-46" y="-11" width="92" height="22" rx="11" className="tally-chip-box" />
              <text y="3.5" className="tally-chip-text">{chip.label}</text>
            </g>
          ))}
        </g>
        <text x="250" y="12" className="tally-tray-label">選んだ項目</text>
        <text x="180" y="248" className="tally-note">選んだ項目が、分類ごとに数えられます（回答傾向の集計です）</text>
      </svg>
    </figure>
  );
}
