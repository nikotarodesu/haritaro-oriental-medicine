/** The adjacent course describes the same interview and follow-up. */
export default function CaseNotebook() {
  return (
    <svg className="case-notebook" viewBox="0 0 380 248" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <g transform="rotate(-5 182 123)">
        {/* Cover, page edges and ribbon */}
        <path d="M25 43Q97 23 166 48Q229 23 305 42L312 218Q246 200 166 227Q88 199 18 217Z"
          fill="var(--case-ink)" strokeWidth="2.5" />
        <path d="M22 208Q88 190 166 219Q232 194 309 209L304 39Q242 22 166 45Q90 22 27 41Z" fill="var(--case-paper)" />
        <path d="M176 211V240L185 232L195 237L193 205" fill="var(--case-vermilion)" stroke="var(--case-vermilion)" />
        <path d="M24 204Q88 186 166 214Q241 190 308 204L303 34Q241 14 166 40Q87 13 28 35Z" fill="var(--case-paper)" />
        <path d="M31 29Q95 11 166 38Q235 12 301 28L306 199Q239 182 166 210Q97 183 26 199Z" fill="var(--case-paper)" />
        <path d="M166 38V210M161 38L160 205M171 37L172 204" strokeOpacity=".48" />
        <path d="M34 188Q87 177 149 197M181 196Q244 176 295 189" strokeOpacity=".28" />
        <g fill="currentColor" stroke="none" fontFamily="var(--font-serif)" fontSize="16" fontWeight="600" letterSpacing="2">
          <text x="48" y="55">問診</text>
          <text x="196" y="55">再評価</text>
        </g>
        <path d="M48 64Q95 58 145 70M189 69Q238 57 284 64" strokeOpacity=".55" />
        {/* Profile and temple mark */}
        <g transform="translate(3 0)">
          <path d="M61 161Q76 156 75 139C65 128 59 117 61 100C63 86 74 76 91 76Q114 76 121 94L122 106L129 117L123 120Q125 125 120 126L122 129Q118 131 119 136Q120 145 111 144L103 143Q99 159 112 164" />
          <path d="M62 114Q53 96 67 82Q81 67 103 75Q119 78 121 91Q108 93 100 100L94 112Q91 106 86 110Q81 113 86 120L89 124L83 135L74 139Z"
            fill="currentColor" fillOpacity=".09" />
          <path d="M65 113Q59 83 96 76M67 117Q66 90 92 82M71 124Q70 99 84 90M74 130Q72 117 80 102M78 135L81 123M94 89Q104 82 113 85M87 156L79 142M102 143Q98 143 93 140" strokeWidth="1.1" strokeOpacity=".65" />
          <path d="M111 104Q115 102 119 104M113 109Q117 110 119 108M119 126L115 125" strokeWidth="1.4" />
          <circle cx="102" cy="100" r="9" stroke="var(--case-vermilion)" />
          <circle cx="102" cy="100" r="3.5" stroke="none" fill="var(--case-vermilion)" />
          <path d="M109 93L131 79H143" stroke="var(--case-vermilion)" />
          <path d="M44 173Q83 168 137 179" strokeOpacity=".5" />
        </g>
        {/* Follow-up notes */}
        <g strokeWidth="1.4">
          {[86, 115, 144].map((y, index) => (
            <g key={y} transform={`translate(190 ${y})`}>
              <rect x="0" y="-3" width="10" height="10" rx="1" />
              {index < 2 && <path d="M2 0L6 4L14 -7" stroke="var(--case-vermilion)" strokeWidth="2.3" />}
              <path d="M20 -2Q48 -7 88 -5M20 6Q40 2 66 2" strokeOpacity=".55" />
            </g>
          ))}
          <path d="M191 177Q237 165 286 171" strokeOpacity=".4" strokeDasharray="3 4" />
        </g>
      </g>
      {/* Fountain pen */}
      <g transform="translate(274 219) rotate(29)">
        <path d="M-7 -149Q-6 -155 0 -155Q6 -155 7 -149L7 -26H-7Z" fill="var(--case-ink)" />
        <path d="M-7 -95H7M-7 -89H7M-7 -31H7" stroke="var(--case-paper)" strokeWidth="2.5" />
        <path d="M-9 -146H-4V-107M-4 -82V-39" stroke="var(--case-paper)" strokeWidth="1.5" />
        <path d="M-6 -26H6L5 -22L7 -17L0 0L-7 -17L-5 -22Z" fill="var(--case-paper)" />
        <path d="M0 0V-13" />
        <circle cy="-14" r="1.25" fill="currentColor" />
      </g>
      <path d="M333 183L332 194M325 189H340M345 176L350 169" stroke="var(--case-vermilion)" />
    </svg>
  );
}
