import type { ResearchDoseFigure } from "@/data/researchData";
import IntervalPlot from "./IntervalPlot";

export default function DoseResponseFigure({ figure }: { figure: ResearchDoseFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">睡眠の質の変化（モデルによる推定）</figcaption>
      <p className="mt-2 text-sm leading-relaxed">丸は治療群内の推定変化、横線は95%信頼区間です。破線の0は変化なし、左側はPSQIの低下を示します。</p>
      <dl className="mt-3 divide-y divide-frame">
        {figure.estimates.map(({ label, peakLabel, meanDifference, interval }) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm">
            <dt className="flex items-baseline gap-3">
              <span>{label}</span>
              <strong className="text-base text-[var(--accent-readable)]">{peakLabel}</strong>
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
              <span>平均差 {meanDifference}</span>
              <span className="text-muted">95%信頼区間 {interval}</span>
            </dd>
            <dd className="basis-full"><IntervalPlot value={meanDifference} interval={interval} extent={9} /></dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
