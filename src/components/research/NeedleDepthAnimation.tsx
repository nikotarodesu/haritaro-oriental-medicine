import type { ResearchDepthFigure } from "@/data/researchData";

/** 抄録では通常鍼群の深さは不明。目盛りを設けず、手技の有無を比較する。 */
export default function NeedleDepthAnimation({ figure }: { figure: ResearchDepthFigure }) {
  return (
    <figure className="rd-anim">
      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        {[
          { name: figure.standardName, note: figure.standardNote, manipulation: true },
          { name: figure.shallowName, note: figure.shallowNote, manipulation: false },
        ].map(({ name, note, manipulation }) => (
          <div key={name}>
            <div className="font-semibold text-ink">{name}</div>
            <svg viewBox="0 0 160 132" className="rd-diagram" aria-hidden="true">
              <rect x="5" y="68" width="150" height="56" rx="6" className="rd-tissue" />
              <rect x="5" y="68" width="150" height="12" rx="3" className="rd-skin" />
              <path d="M5 68H155" className="rd-surf" />
              <g className={manipulation ? "rd-nL" : "rd-nR"}>
                <g className={manipulation ? "rd-nLm" : undefined}>
                  <path d="M80 0V52" className="rd-ndl" />
                  <path d="M80 0V15" className="rd-handle" />
                </g>
              </g>
            </svg>
            <div className="text-muted">{note}</div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-sm leading-relaxed text-muted">{figure.disclaimer}</figcaption>
    </figure>
  );
}
