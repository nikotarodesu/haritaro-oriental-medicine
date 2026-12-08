import type { CSSProperties } from "react";

const CHIPS = [
  { label: "悪寒・発熱", width: 84, ty: "32px", delay: "0.2s" },
  { label: "往来寒熱", width: 84, ty: "66px", delay: "2.6s" },
  { label: "飲食・排泄の変化", width: 104, ty: "134px", delay: "5s" },
] as const;

export default function ClassificationLayersAnimation() {
  return (
    <div className="classif-anim">
      <svg
        viewBox="0 0 360 300"
        className="classif-anim-diagram"
        role="img"
        aria-labelledby="classif-anim-svg-title"
        aria-describedby="classif-anim-svg-desc"
      >
        <title id="classif-anim-svg-title">表・半表半裏・裏への振り分け</title>
        <desc id="classif-anim-svg-desc">体の断面を三つの層で表し、悪寒・発熱は表、往来寒熱は半表半裏、飲食・排泄の変化は裏へと、所見が中央の線を下りて振り分けられるアニメーションです。三つは進む段階ではなく、所見を分ける見方です。</desc>
        <path className="classif-zone-surface" fillRule="evenodd" d="M180 30 a95 120 0 1 0 .01 0 Z M180 58 a70 92 0 1 0 .01 0 Z" />
        <path className="classif-zone-middle" fillRule="evenodd" d="M180 58 a70 92 0 1 0 .01 0 Z M180 92 a42 58 0 1 0 .01 0 Z" />
        <ellipse className="classif-zone-core" cx="180" cy="150" rx="42" ry="58" />
        <ellipse cx="180" cy="150" rx="95" ry="120" className="classif-outline" />
        <ellipse cx="180" cy="150" rx="70" ry="92" className="classif-outline classif-outline--dashed" />
        <ellipse cx="180" cy="150" rx="42" ry="58" className="classif-outline classif-outline--dashed" />
        <path d="M180 22 V150" className="classif-guide" />
        <text x="14" y="52" className="classif-label">表</text>
        <text x="14" y="67" className="classif-sublabel">外側の特徴</text>
        <path d="M64 48 H84" className="classif-tick" />
        <text x="14" y="86" className="classif-label">半表半裏</text>
        <text x="14" y="101" className="classif-sublabel">中間の特徴</text>
        <path d="M64 82 H108" className="classif-tick" />
        <text x="14" y="154" className="classif-label">裏</text>
        <text x="14" y="169" className="classif-sublabel">内側の特徴</text>
        <path d="M64 150 H132" className="classif-tick" />
        <g transform="translate(180 16)">
          {CHIPS.map(chip => (
            <g key={chip.label} className="classif-chip" style={{ "--ty": chip.ty, animationDelay: chip.delay } as CSSProperties}>
              <rect x={-chip.width / 2} y="-11" width={chip.width} height="22" rx="11" className="classif-chip-box" />
              <text y="3.5" className="classif-chip-text">{chip.label}</text>
            </g>
          ))}
        </g>
        <text x="180" y="10" className="classif-tray-label">記録した所見</text>
      </svg>
      <p className="classif-note">三つは進む段階ではなく、所見を分ける見方です。</p>
    </div>
  );
}
