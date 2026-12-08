const STEPS = [
  "鍼管を皮膚に当て、鍼の先を皮膚の近くに置く",
  "鍼柄の上を指でトントンと軽く叩いて、皮膚を切る（切皮）",
  "鍼管だけを抜き取る",
  "残りの鍼体を、ゆっくり進める",
] as const;

export default function NeedleInsertionAnimation() {
  return (
    <div className="insertion-anim">
      <svg
        viewBox="0 0 360 292"
        className="insertion-anim-diagram"
        role="img"
        aria-labelledby="insertion-anim-title"
        aria-describedby="insertion-anim-desc"
      >
        <title id="insertion-anim-title">鍼管を使った刺入の流れ</title>
        <desc id="insertion-anim-desc">鍼管を皮膚に当て、指で鍼柄を軽く叩いて皮膚を切り、鍼管を抜いてから鍼体をゆっくり進めるアニメーションです。皮膚の層と深さは模式図です。</desc>
        <g className="insertion-skin-labels">
          <rect x="40" y="170" width="280" height="9" className="insertion-skin-epidermis" />
          <rect x="40" y="179" width="280" height="28" className="insertion-skin-dermis" />
          <rect x="40" y="207" width="280" height="31" className="insertion-skin-subcutis" />
          <rect x="40" y="238" width="280" height="54" className="insertion-skin-muscle" />
          <text x="48" y="177.5" className="insertion-skin-label insertion-skin-label--small">表皮</text>
          <text x="48" y="196" className="insertion-skin-label">真皮</text>
          <text x="48" y="226" className="insertion-skin-label">皮下組織</text>
          <text x="48" y="268" className="insertion-skin-label">筋肉</text>
        </g>
        <line x1="40" y1="170" x2="320" y2="170" className="insertion-skin-surface" />
        <g className="insertion-assembly">
          <g className="insertion-tube">
            <rect x="170" y="58" width="20" height="112" rx="3" className="needle-diagram-tube" />
            <path d="M176 62v104m8-104v104" className="needle-diagram-tube-inner" />
          </g>
          <g className="insertion-needle">
            <rect x="172.5" y="16" width="15" height="34" rx="5" className="needle-diagram-handle" />
            <path d="M176 26h8m-8 7h8" className="needle-diagram-handle-detail" />
            <path d="M180 50v118l-2.4-6h4.8z" className="needle-diagram-steel" />
          </g>
          <g className="insertion-impact">
            <path d="M163 6l-5-5m39 5 5-5M180 2v-5" />
          </g>
          <g className="insertion-finger">
            <path d="M186-4v-14a6.5 6.5 0 0 1 13 0v10" className="insertion-finger-back" />
            <path d="M173 16v-30a7 7 0 0 1 14 0v30a7 7 0 0 1-14 0z" className="insertion-finger-front" />
            <path d="M175.5-6a4.5 3.4 0 0 0 9 0" className="insertion-finger-nail" />
          </g>
          <circle cx="180" cy="201" r="9" className="insertion-ring" />
        </g>
      </svg>
      <ol className="insertion-steps" aria-hidden="true">
        {STEPS.map((step, index) => (
          <li key={step} className={`insertion-step insertion-step-${index + 1}`}>
            <span className="insertion-step-number">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
