const MIST = [
  { dx: "-52px", dy: "-16px", r: 4 },
  { dx: "52px", dy: "-16px", r: 4 },
  { dx: "-38px", dy: "14px", r: 3.4 },
  { dx: "38px", dy: "14px", r: 3.4 },
  { dx: "-14px", dy: "-26px", r: 3.4 },
  { dx: "14px", dy: "-26px", r: 3.4 },
  { dx: "0px", dy: "22px", r: 3 },
  { dx: "-58px", dy: "4px", r: 3 },
  { dx: "58px", dy: "4px", r: 3 },
] as const;

const CAPTIONS = [
  "取り込んだ水分は、上焦で霧のように広がる",
  "中焦を通って、体に使える形に変わっていく",
  "下焦で分けられ、不要な分は外へ出る",
] as const;

export default function TripleBurnerAnimation() {
  return (
    <div className="tb-anim">
      <svg
        viewBox="0 0 360 320"
        className="tb-anim-diagram"
        role="img"
        aria-labelledby="tb-anim-svg-title"
        aria-describedby="tb-anim-svg-desc"
      >
        <title id="tb-anim-svg-title">三焦と津液の巡り</title>
        <desc id="tb-anim-svg-desc">取り込んだ水分が上焦で霧のように広がり、中焦を通って、下焦で分けられ、不要な分が外へ出るアニメーションです。</desc>
        <rect x="105" y="34" width="150" height="238" rx="26" className="tb-body" />
        <path d="M105 114 H255 M105 194 H255" className="tb-divider" />
        <g className="tb-etch" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M137 73h33a7 7 0 1 0-7-7M192 81h26a5 5 0 1 0-5-5M147 87h24m16-30h27" />
          <path d="M121 151q10-7 20 0t20 0t20 0t20 0t20 0t18 0m-110 9q9-6 17 0t17 0t17 0t17 0t17 0t17 0m-84 9q8-5 16 0t16 0t16 0t16 0" />
          <path d="M128 210c0 31 38 14 38 49m-28-49c0 21 36 12 36 49m58-49c0 31-38 14-38 49m28-49c0 21-36 12-36 49" />
        </g>
        <g className="tb-hint">
          <text x="87" y="80">霧</text>
          <text x="87" y="160">浸す</text>
          <text x="87" y="240">水の通り道</text>
        </g>
        <text x="272" y="80" className="tb-zone-label">上焦</text>
        <text x="272" y="160" className="tb-zone-label">中焦</text>
        <text x="272" y="240" className="tb-zone-label">下焦</text>
        <circle cx="180" cy="16" r="6" className="tb-drop" />
        {MIST.map((dot, index) => (
          <circle
            key={index}
            cx="180"
            cy="76"
            r={dot.r}
            className="tb-mist"
            style={{ "--dx": dot.dx, "--dy": dot.dy } as React.CSSProperties}
          />
        ))}
        <path d="M180 98 C 150 128, 212 148, 182 182 C 162 204, 198 214, 180 238" pathLength={100} className="tb-stream" />
        <circle cx="148" cy="228" r="4" className="tb-spread" />
        <circle cx="212" cy="228" r="4" className="tb-spread" />
        <circle cx="164" cy="248" r="3.4" className="tb-spread" />
        <circle cx="198" cy="248" r="3.4" className="tb-spread" />
        <circle cx="172" cy="276" r="4.4" className="tb-out" />
        <circle cx="190" cy="276" r="4.4" className="tb-out" style={{ animationDelay: "0.7s" }} />
      </svg>
      <div className="tb-captions" aria-hidden="true">
        {CAPTIONS.map((caption, index) => (
          <p key={caption} className={`tb-caption tb-caption-${index + 1}`}>{caption}</p>
        ))}
      </div>
    </div>
  );
}
