export default function YinYangCycleAnimation() {
  return (
    <svg
      viewBox="0 0 360 320"
      className="yinyang-anim-diagram"
      role="img"
      aria-labelledby="yinyang-anim-svg-title"
      aria-describedby="yinyang-anim-svg-desc"
    >
      <title id="yinyang-anim-svg-title">陰陽の一日の消長</title>
      <desc id="yinyang-anim-svg-desc">太極図がゆっくり回転し、白い陽が上に多いときは上の丸が太陽に、黒い陰が上に多いときは影が食い込んで月へと、じんわり切り替わるアニメーションです。</desc>
      <defs>
        <clipPath id="yinyang-sun-clip">
          <circle cx="180" cy="44" r="12" />
        </clipPath>
        <mask id="yinyang-sun-mask">
          <circle cx="180" cy="44" r="12" fill="#fff" />
          <circle cy="44" r="11" fill="#000">
            <animate attributeName="cx" dur="10s" repeatCount="indefinite" values="214;188;188;214;214" keyTimes="0;0.34;0.5;0.8;1" />
          </circle>
        </mask>
      </defs>
      <g className="yinyang-rays" strokeWidth="2" strokeLinecap="round">
        <path d="M180 24 V19" /><path d="M194 30 L198 26" /><path d="M200 44 H205" /><path d="M194 58 L198 62" />
        <path d="M180 64 V69" /><path d="M166 58 L162 62" /><path d="M160 44 H155" /><path d="M166 30 L162 26" />
      </g>
      <circle cx="180" cy="44" r="12" className="yinyang-sun" mask="url(#yinyang-sun-mask)">
        <animate attributeName="fill" dur="10s" repeatCount="indefinite" values="#E9B949;#C7CDD4;#C7CDD4;#E9B949;#E9B949" keyTimes="0;0.34;0.5;0.8;1" />
      </circle>
      <circle cx="180" cy="44" r="12" className="yinyang-sun-ring" />
      <g className="yinyang-taiji">
        <circle cx="180" cy="182" r="88" className="yinyang-yin" />
        <path d="M180 94 A88 88 0 0 1 180 270 A44 44 0 0 1 180 182 A44 44 0 0 0 180 94 Z" className="yinyang-yang" />
        <circle cx="180" cy="138" r="10" className="yinyang-yin" />
        <circle cx="180" cy="226" r="10" className="yinyang-yang" />
        <circle cx="180" cy="182" r="88" className="yinyang-outline" />
      </g>
    </svg>
  );
}
