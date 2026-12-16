const Paper = "var(--drawing-paper)";
const Tint = "var(--drawing-tint)";
const Red = "var(--drawing-red)";

function Moxa() {
  return <>
    <path d="M44 84c17 4 51 1 62-6m-52 9c12 2 26 1 32 0" opacity=".4" />
    <path fill={Tint} d="M11 58q6 25 50 25t50-25Z" />
    <ellipse cx="61" cy="58" rx="50" ry="19" fill={Paper} />
    <ellipse cx="61" cy="57.5" rx="44" ry="15" />
    <path d="M25 60c14-10 55-13 73 0M32 66c12 5 37 5 51 1m-43 9 1 2m5-1.5 1 3m5-2.5 1 3m5-3 1 3m5-3 1 3m5-3 1 2m5-3 1 2m5-3 1 2" opacity=".6" />
    <g transform="translate(49 56)">
      <path fill={Tint} d="M-18-4v6c1 8 35 8 36 0v-6" /><ellipse cy="-4" rx="18" ry="6" fill={Paper} />
      <path fill={Paper} d="M-8-21v16c1 4 15 4 16 0v-16" /><ellipse cy="-21" rx="8" ry="3" fill={Red} stroke={Red}/>
      <path d="M-5-18v12m3-11v9m3-9v7m3-7v9M-14 1v3m4-2v3m4-2v2m4-2v3M3 3v2" opacity=".6" />
    </g>
    <g transform="translate(77 63) scale(.85)">
      <path fill={Tint} d="M-18-4v6c1 8 35 8 36 0v-6"/><ellipse cy="-4" rx="18" ry="6" fill={Paper}/>
      <path fill={Paper} d="M-8-21v16c1 4 15 4 16 0v-16" /><ellipse cy="-21" rx="8" ry="3" fill={Tint}/>
      <path d="M-5-18v12m3-11v9m3-9v7m3-7v9M-14 1v3m4-2v3m4-2v2m4-2v3" opacity=".55" />
    </g>
    <path d="M49 29c-1-6 11-7 8-14-2-5-12-4-9-13m6 27c2-4 10-5 8-13" opacity=".68" />
  </>;
}

function Study() {
  return <>
    <g transform="rotate(-9 49 49)">
      <path d="M21 15h53v69H21z" fill={Tint} />
      <path d="M25 11h53v69H25z" fill={Paper} />
      <path d="M33 20h20m-20 5h35m-35 4h35m-35 6h8m-8 4h7m-7 4h7m-7 4h7m-7 4h8m-8 4h11m-11 8h35m-35 4h30m-30 4h24"/>
      <path stroke={Red} d="M60 19h9" strokeWidth="3" />
    </g>
    <g transform="rotate(-4 67 44)">
      <path d="m83 59 9 10 4-4-10-9" fill={Paper} />
      <path d="M91 64q3-5 6-3l16 17c4 4-3 10-7 7L89 69q-2-2 2-5Z" fill={Tint} />
      <path d="m95 66 14 15m-17-8 6-6m5 15 6-6" />
      <circle cx="67" cy="42" r="25" fill={Tint} />
      <circle cx="67" cy="42" r="21.5" fill={Paper} />
      <path d="M50 39a18 18 0 0 1 14-14m-8 10v17h24m-20-1v-5m6 5v-9m6 9V37m6 14V41" opacity=".7" />
      <path d="m60 41 6-4 6-5 6 5" stroke={Red} strokeWidth="1.8" />
      <g fill={Red} stroke="none">{[[60,41],[66,37],[72,32],[78,37]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="2.1" />)}</g>
    </g>
  </>;
}

function Books() {
  return <>
    <path d="m20 69 59 18 33-17M37 78l30 9" opacity=".35" />
    <g transform="translate(1 12)">
      <path fill={Paper} d="M12 45v7l64 20 36-19v-8l-64-17Z" />
      <path d="m12 45 64 19 36-19M76 64v8m-56-22 52 16M83 64l25-13" />
    </g>
    <g transform="translate(-3 4)">
      <path fill={Paper} d="M12 43v9l64 19 36-18v-9L48 26Z" />
      <path fill={Tint} d="m12 43 64 19 36-18-64-18Z" />
      <path d="M76 63v7m-58-21 50 15m13-1 27-14m-9 7 9-5" />
    </g>
    <path fill={Paper} d="M10 36v9l61 19 40-20v-9L50 17Z" />
    <path fill={Tint} d="m10 36 61 19 40-20-61-18Z" />
    <path d="M71 55v9m-55-23 50 15M78 54l29-15m-24 15 18-9M18 32l61 19M24 34v6m15-2v7m15-2v6m16-2v6" />
    <path d="m43 25 35 10 11-5-35-10Z" fill={Paper}/>
    <path d="m52 25 15 4m4 1 7 2" />
    <path d="m92 33 8 2-6 3-8-2Z" fill={Red} stroke={Red}/>
  </>;
}

export default function ResourceDrawing({ kind }: { kind: "moxa" | "study" | "books" }) {
  return (
    <svg className="resource-drawing" viewBox="0 0 122 92" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {kind === "moxa" ? <Moxa /> : kind === "study" ? <Study /> : <Books />}
    </svg>
  );
}
