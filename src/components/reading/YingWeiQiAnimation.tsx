const CAPTIONS = [
  "営気は脈の内を絶えず巡り、体を養う",
  "昼の衛気は、体の表を巡って外から守る",
  "夜になると、衛気は内側へ入る",
  "夜の衛気は内を巡り、体を休める",
] as const;

export default function YingWeiQiAnimation() {
  return (
    <div className="yingwei">
      <svg
        viewBox="0 0 360 300"
        className="yingwei-diagram"
        role="img"
        aria-labelledby="yingwei-svg-title"
        aria-describedby="yingwei-svg-desc"
      >
        <title id="yingwei-svg-title">営気と衛気の巡り</title>
        <desc id="yingwei-svg-desc">営気は脈の内を絶えず巡ります。衛気は昼は体の表を巡り、夜になると内側へ入って巡るアニメーションです。</desc>
        <rect x="8" y="8" width="344" height="284" rx="12" className="yingwei-night" />
        <g className="yingwei-sun">
          <circle cx="180" cy="30" r="11" className="yingwei-sun-disc" />
          <path d="M180 10v6M180 44v6M160 30h6M194 30h6M166 16l4 4M190 40l4 4M194 16l-4 4M170 40l-4 4" className="yingwei-sun-rays" />
          <text x="180" y="66" className="yingwei-sun-label">昼</text>
        </g>
        <g className="yingwei-moon">
          <path d="M188 18a13 13 0 1 0 6 22a10.5 10.5 0 0 1-6-22z" className="yingwei-moon-shape" />
          <text x="180" y="66" className="yingwei-moon-label">夜</text>
        </g>
        <ellipse cx="180" cy="180" rx="150" ry="102" className="yingwei-body" />
        <text x="314" y="120" className="yingwei-side-label">体表</text>
        <ellipse cx="180" cy="180" rx="76" ry="54" className="yingwei-vessel" />
        <text x="180" y="248" className="yingwei-vessel-label">脈</text>
        <path d="M286 128 L232 152" className="yingwei-in" />
        <circle r="6" className="yingwei-ying-dot">
          <animateMotion dur="6s" repeatCount="indefinite" path="M104,180 a76,54 0 1,0 152,0 a76,54 0 1,0 -152,0" />
        </circle>
        <text x="92" y="148" className="yingwei-ying-label">営気</text>
        <g className="yingwei-day">
          <circle r="6.5" className="yingwei-wei-dot">
            <animateMotion dur="12s" repeatCount="indefinite" path="M42,180 a138,94 0 1,0 276,0 a138,94 0 1,0 -276,0" />
          </circle>
        </g>
        <g className="yingwei-night-dot">
          <circle r="6.5" className="yingwei-wei-dot">
            <animateMotion dur="8s" repeatCount="indefinite" path="M132,180 a48,34 0 1,0 96,0 a48,34 0 1,0 -96,0" />
          </circle>
        </g>
        <text x="48" y="96" className="yingwei-wei-label">衛気</text>
      </svg>
      <div className="yingwei-captions" aria-hidden="true">
        {CAPTIONS.map((caption, index) => (
          <p key={caption} className={`yingwei-caption yingwei-caption-${index + 1}`}>{caption}</p>
        ))}
      </div>
    </div>
  );
}
