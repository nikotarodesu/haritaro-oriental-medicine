export type PageArtKind = 'study' | 'points' | 'practice' | 'notes' | 'reading' | 'care' | 'account' | 'about';

/** Navigation symbols, never anatomical or treatment diagrams. */
export function PageSymbol({ kind, className }: { kind: PageArtKind; className?: string }) {
  return <svg className={className} viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M10 44Q2 26 15 13C29-1 55 7 57 28Q60 53 35 57Q18 59 10 44Z" stroke="none" fill="currentColor" opacity=".065" />
    {kind === 'study' && <><path d="M32 17C24 12 15 11 7 14V49C15 46 24 47 32 52C40 47 49 46 57 49V14C49 11 40 12 32 17ZM32 17V52" /><path d="M15 23C19 22 24 23 27 25M15 31C19 30 24 31 27 33M39 25C42 23 47 22 51 23M39 33C42 31 47 30 51 31" opacity=".55" /><path d="M37 16v17l4-3 4 2V14" stroke="var(--amber-warm)" fill="var(--bg-washi)" /></>}
    {kind === 'points' && <><path d="M9 48C8 29 23 42 28 24S51 8 54 17" /><circle cx="14" cy="38" r="5" fill="var(--bg-card)" /><circle cx="29" cy="23" r="5" fill="var(--bg-card)" /><circle cx="49" cy="13" r="5" fill="var(--bg-card)" /><path d="M41 34V54M31 44H51" opacity=".4" /><circle cx="41" cy="44" r="7" stroke="var(--amber-warm)" /></>}
    {kind === 'practice' && <><rect x="8" y="13" width="19" height="39" rx="4" /><rect x="37" y="13" width="19" height="39" rx="4" /><path d="M14 22H21M43 22H50M14 30H21M43 30H50M14 41L17 44L22 38M43 40H50" /><path d="M14 8H23M43 8H52M14 57H23M43 57H52" stroke="var(--amber-warm)" /></>}
    {kind === 'notes' && <><path d="M39 9H15A4 4 0 0 0 11 13V51A4 4 0 0 0 15 55H47A4 4 0 0 0 51 51V35M19 21H33M19 30H28M19 43H26" /><path d="M32 38L35 28L50 13L57 20L42 35ZM47 16L54 23" stroke="var(--amber-warm)" /></>}
    {kind === 'reading' && <><path d="M12 14H23V53H12ZM28 10H39V53H28ZM44 17L53 15L60 51L51 53Z" /><path d="M15 23H20M31 19H36M15 27H20M31 23H36M15 43H20M31 43H36M47 25L55 23M48 29L55 27" opacity=".45" /><path d="M5 56H59" stroke="var(--amber-warm)" /></>}
    {kind === 'care' && <><path d="M32 50C26 44 10 35 10 23C10 10 26 8 32 20C38 8 54 10 54 23C54 35 38 44 32 50Z" /><path d="M22 33H28L32 25L36 38L40 31H45" stroke="var(--amber-warm)" /></>}
    {kind === 'account' && <><circle cx="27" cy="20" r="10" /><path d="M8 54V46C8 29 46 29 46 46V54" /><path d="M48 24L59 29V39C59 47 48 52 48 52C48 52 37 47 37 39V29ZM43 37L47 41L54 33" stroke="var(--amber-warm)" /></>}
    {kind === 'about' && <><circle cx="32" cy="19" r="11" /><path d="M12 54V46C12 31 52 31 52 46V54M26 37L32 43L38 37" /><path d="M7 20H11M53 20H57M9 9L12 12M52 12L55 9" stroke="var(--amber-warm)" /></>}
  </svg>;
}

function Pines({ transform }: { transform: string }) {
  return (
    <g transform={transform} stroke="currentColor" strokeLinecap="round">
      <path d="M0 0q6-12 3-24l2-20M3-15l-11-7m12-8 11-6M2-9l13-9M-1 0l4-11" strokeWidth="1.6" />
      <path d="M-19-23q8-9 19 0l-7-1-4 2Zm20-22q4-6 10 0l-4 2Zm5 9q10-8 18-1l-7 2Zm1 18q12-6 20 1l-8-1-4 2Z" fill="currentColor" />
      <path d="M-13-25l-5-2m10 3-2-6m5 4 4-3m15 9-2-3m7 4 3-4m-8-14-1-5m5 4 4-4M5-46v-5" />
    </g>
  );
}

export default function PageArtwork({ kind }: { kind: PageArtKind }) {
  return (
    <svg className="page-artwork" viewBox="0 0 360 220" fill="none" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="269" cy="77" r="29" fill="var(--amber-warm)" opacity=".42" />
      <g stroke="currentColor" strokeLinecap="round">
        <path d="M13 113q24-1 54-27t45-6l26 18m88 2 36-15q7-3 14 2l10 6q6 5 14-2l8-6 39 20" opacity=".32" />
        <path d="M19 126q23-5 34-16l20-13 19 6 12-3 39 27m70 3 35-22 13-2 15-10 18 9 13-2 37 20" fill="currentColor" fillOpacity=".09" strokeOpacity=".38" />
        <path d="M36 132h69m-49 5h29m172-6h75m-61 5h32m-189 21h110m-74 7h107m-126 5h44" opacity=".32" />
        <path className="art-ink" pathLength="1" d="M20 70h48a5 5 0 1 0-5-5M47 60h60m-20-7h20m133 6h84a4 4 0 0 0 0-8h-22m-26 14h68" stroke="var(--amber-warm)" opacity=".7" />
        <path d="M7 159q50-18 77-12 33 11 60 35H88m122-12 40-16 29-4 21-14q13-6 37 7l14 7" fill="currentColor" fillOpacity=".12" strokeOpacity=".7" />
        <path d="M10 164q47-13 69-11l22 8m-68 6 31-5 30 7m203-22 15-7 17 6m-81 16 33-6 21-10m-69 25 35-7m-79 10h105m-60 6h34m-163 8h95m-33 6h64" opacity=".55" />
      </g>
      <Pines transform="translate(60 146) scale(.88)" />
      <Pines transform="translate(86 149) scale(.55)" />
      <Pines transform="translate(307 135) scale(-.6 .6)" />
      <g transform="translate(118 27) scale(1.94)"><PageSymbol kind={kind} /></g>
    </svg>
  );
}
