import type { ResearchDoseFigure } from "@/data/researchData";

/**
 * 用量反応の曲線図（研究アーカイブ用・静止画）。
 * 回数・頻度・留針時間など、要素ごとの小さな曲線を並べ、ピーク位置に印と値を付ける。
 * 結果の形を示す図なのでアニメーションにはしない。曲線は統計モデルによる推定の
 * 模式図であり、実測グラフではない（図下の注記で明示する）。
 */
export default function DoseResponseFigure({ figure }: { figure: ResearchDoseFigure }) {
  const panelWidth = 112;
  const gap = 8;
  const totalWidth = figure.curves.length * panelWidth + (figure.curves.length - 1) * gap;
  const baseY = 118;
  const peakY = 46;
  const peakOffsetX = 70;

  return (
    <figure className="dr-anim">
      <svg
        viewBox={`0 0 ${totalWidth} 152`}
        className="dr-diagram"
        role="img"
        aria-labelledby="dr-svg-title"
        aria-describedby="dr-svg-desc"
      >
        <title id="dr-svg-title">用量反応の曲線</title>
        <desc id="dr-svg-desc">
          {figure.curves
            .map((curve) => `${curve.label}は${curve.peakLabel}のあたりで改善がピークになる山なりの関係（${curve.peakValue}）`)
            .join("。")}
          。統計モデルによる推定の形を模式的に示した図です。
        </desc>

        {figure.curves.map((curve, index) => {
          const x0 = index * (panelWidth + gap);
          const peakX = x0 + peakOffsetX;
          return (
            <g key={curve.label}>
              <text x={x0 + panelWidth / 2} y="14" className="dr-lbl">{curve.label}</text>

              {/* 軸 */}
              <line x1={x0 + 8} y1="24" x2={x0 + 8} y2={baseY} className="dr-axis" />
              <line x1={x0 + 8} y1={baseY} x2={x0 + panelWidth - 4} y2={baseY} className="dr-axis" />

              {/* 山なりの曲線（模式図） */}
              <path
                d={`M ${x0 + 10} ${baseY - 4} C ${x0 + 34} ${baseY - 8}, ${x0 + 46} ${peakY + 4}, ${peakX} ${peakY} C ${x0 + 90} ${peakY + 3}, ${x0 + 96} ${baseY - 34}, ${x0 + panelWidth - 6} ${baseY - 26}`}
                className="dr-curve"
              />

              {/* ピークの印 */}
              <line x1={peakX} y1={peakY} x2={peakX} y2={baseY} className="dr-dash" />
              <circle cx={peakX} cy={peakY} r="3.5" className="dr-peak" />
              <text x={peakX} y={peakY - 10} className="dr-val">{curve.peakLabel}</text>

              <text x={x0 + panelWidth / 2} y={baseY + 16} className="dr-sub">ピーク {curve.peakValue}</text>
              <text x={x0 + panelWidth / 2} y={baseY + 29} className="dr-sub">（PSQI改善量の平均差）</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="dr-note">{figure.note}</figcaption>
    </figure>
  );
}
