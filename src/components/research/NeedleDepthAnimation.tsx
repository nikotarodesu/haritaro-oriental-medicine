import type { ResearchDepthFigure } from "@/data/researchData";

/**
 * 刺す深さの比較図（研究アーカイブ用アニメーション）。
 * 左にmm目盛り（皮膚表面が0）。通常の鍼は目安の帯（10〜25mm）の中まで入って
 * 手技の上下動をし、浅い鍼は皮膚のすぐ下2〜3mmで止まる。
 * 両方の鍼が降りる → 左だけ手技 → 保持 → 両方抜けて戻るループ。
 * 帯は一般的な目安であり、試験の実測値ではない（図下の注記で明示する）。
 */
export default function NeedleDepthAnimation({ figure }: { figure: ResearchDepthFigure }) {
  return (
    <figure className="rd-anim">
      <svg
        viewBox="0 0 360 246"
        className="rd-diagram"
        role="img"
        aria-labelledby="rd-svg-title"
        aria-describedby="rd-svg-desc"
      >
        <title id="rd-svg-title">刺す深さの比較</title>
        <desc id="rd-svg-desc">
          {`${figure.standardName}は皮膚の表面から10〜25mmほどの深さまで入り上下に動くのに対し、` +
            `${figure.shallowName}は皮膚のすぐ下2〜3mmで止まることを、目盛りつきの断面図のアニメーションで示します。`}
        </desc>

        <text x="125" y="16" className="rd-lbl">{figure.standardName}</text>
        <text x="285" y="16" className="rd-lbl">{figure.shallowName}</text>

        {/* mm目盛り（表面=70px、4px/mm） */}
        <line x1="34" y1="70" x2="42" y2="70" className="rd-tick" />
        <text x="30" y="73" className="rd-mm">0mm</text>
        <line x1="34" y1="110" x2="42" y2="110" className="rd-tick" />
        <text x="30" y="113" className="rd-mm">10</text>
        <line x1="34" y1="150" x2="42" y2="150" className="rd-tick" />
        <text x="30" y="153" className="rd-mm">20</text>
        <line x1="34" y1="190" x2="42" y2="190" className="rd-tick" />
        <text x="30" y="193" className="rd-mm">30</text>

        {/* 通常の鍼の側: 目安の帯（10〜25mm）・皮膚・組織 */}
        <rect x="70" y="110" width="110" height="60" className="rd-band" />
        <rect x="70" y="70" width="110" height="12" className="rd-skin" />
        <rect x="70" y="82" width="110" height="118" className="rd-tissue" />
        {/* 浅い鍼の側: 皮膚・組織 */}
        <rect x="230" y="70" width="110" height="12" className="rd-skin" />
        <rect x="230" y="82" width="110" height="118" className="rd-tissue" />
        <line x1="70" y1="70" x2="180" y2="70" className="rd-surf" />
        <line x1="230" y1="70" x2="340" y2="70" className="rd-surf" />

        {/* 鍼（外側gが刺入、内側gが手技の上下動） */}
        <g className="rd-nL">
          <g className="rd-nLm">
            <line x1="125" y1="26" x2="125" y2="150" className="rd-ndl" />
          </g>
        </g>
        <g className="rd-nR">
          <line x1="285" y1="26" x2="285" y2="80" className="rd-ndl" />
        </g>

        <text x="70" y="216" className="rd-sub-l">{figure.bandNote}</text>
        <text x="70" y="229" className="rd-sub-l">{figure.bandRange}</text>
        <text x="285" y="216" className="rd-sub">{figure.shallowNote}</text>
        <text x="285" y="229" className="rd-sub">{figure.shallowSub}</text>
      </svg>
      <figcaption className="rd-note">{figure.disclaimer}</figcaption>
    </figure>
  );
}
