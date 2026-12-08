const STEPS = [
  "台座灸を皮膚の上に置く",
  "上の面に火をつける",
  "熱が台座の穴を通って、皮膚へ伝わる",
  "もぐさが燃え尽きて、煙が消える",
  "煙が消えても、熱はしばらく残る",
] as const;

export default function PedestalMoxaAnimation() {
  return (
    <div className="moxa-anim">
      <svg
        viewBox="0 0 360 232"
        className="moxa-anim-diagram"
        role="img"
        aria-labelledby="moxa-anim-title"
        aria-describedby="moxa-anim-desc"
      >
        <title id="moxa-anim-title">台座灸の流れ</title>
        <desc id="moxa-anim-desc">台座灸を皮膚に置いて火をつけ、熱が台座の穴を通って皮膚へ伝わり、もぐさが燃え尽きたあとも熱が残るアニメーションです。燃える速さと熱の伝わり方は模式図です。</desc>
        <rect x="40" y="185" width="280" height="40" rx="5" className="moxa-diagram-skin" />
        <path d="M40 185h280" className="moxa-diagram-surface" />
        <ellipse cx="160" cy="187" rx="52" ry="6" className="moxa-anim-skinglow" />
        <g className="moxa-anim-warm">
          <path d="M136 198q24 8 48 0" className="moxa-diagram-warmth" />
          <path d="M126 211q34 10 68 0" className="moxa-diagram-warmth" />
        </g>
        <text x="292" y="210" className="moxa-anim-skin-label">皮膚</text>
        <g className="moxa-anim-assembly">
          <g>
            <path d="M146 48q-6-11 0-21q6-10 1-20" className="moxa-diagram-smoke moxa-anim-smoke" />
            <path d="M160 46q-6-11 0-21q6-10 1-20" className="moxa-diagram-smoke moxa-anim-smoke" />
            <path d="M174 48q-6-11 0-21q6-10 1-20" className="moxa-diagram-smoke moxa-anim-smoke" />
          </g>
          <ellipse cx="160" cy="56" rx="42" ry="12" className="moxa-anim-glow" />
          <path d="M126 122h68l22 63H104z" className="moxa-diagram-pedestal" />
          <path d="M112 162h34m28 0h34M118 144h30m24 0h30" className="moxa-diagram-fibres" />
          <rect x="150" y="122" width="20" height="63" className="moxa-diagram-air" />
          <g className="moxa-anim-heat">
            <path d="M160 128v46m-7-8 7 9 7-9" className="moxa-diagram-heat" />
          </g>
          <g className="moxa-anim-roll">
            <rect x="126" y="58" width="68" height="64" rx="4" className="moxa-diagram-roll" />
            <path d="M134 66v48m52-48v48M144 76l7-6m-7 18 9-8m10-6 7-6m-8 19 11-9m-24 25 9-8m7 9 9-8" className="moxa-diagram-fibres" />
            <ellipse cx="160" cy="58" rx="34" ry="7" className="moxa-diagram-ember moxa-anim-ember" />
          </g>
        </g>
      </svg>
      <ol className="moxa-anim-steps" aria-hidden="true">
        {STEPS.map((step, index) => (
          <li key={step} className={`moxa-anim-step moxa-anim-step-${index + 1}`}>
            <span className="moxa-anim-step-number">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
