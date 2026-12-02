export default function AtlasOverviewArt() {
  return (
    <svg viewBox="0 0 250 176" className="atlas-overview-art" aria-hidden="true" focusable="false">
      <path d="M30 89h190M125 8v161" stroke="currentColor" strokeOpacity=".24" strokeDasharray="2 5" />
      <circle cx="125" cy="89" r="70" fill="currentColor" fillOpacity=".045" stroke="currentColor" strokeOpacity=".22" />
      <circle cx="125" cy="89" r="55" fill="none" stroke="currentColor" strokeOpacity=".16" />
      <svg x="47" y="3" width="156" height="159" viewBox="213 0 345 352">
        <image href="/illustrations/body-front-pen.webp" width="768" height="1152" />
      </svg>
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M73 127H55l-13-13H24m114-34h29l15-12h39m-55 75h17l14 11h24" />
      </g>
      <g fill="var(--atlas-accent)" stroke="var(--atlas-paper)" strokeWidth="1">
        <circle cx="73" cy="127" r="3" /><circle cx="138" cy="80" r="3" /><circle cx="166" cy="143" r="3" />
      </g>
    </svg>
  );
}
