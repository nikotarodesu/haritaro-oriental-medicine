import type { ResearchDoseFigure } from "@/data/researchData";

export default function DoseResponseFigure({ figure }: { figure: ResearchDoseFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">睡眠の質の変化（モデルによる推定）</figcaption>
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
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
