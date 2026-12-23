import type { ResearchProcedureFigure } from "@/data/researchData";

export default function ProcedureFigure({ figure }: { figure: ResearchProcedureFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <ol className="mt-3 space-y-2">
        {figure.steps.map((step, index) => (
          <li key={step.label} className="flex items-baseline gap-3 text-sm leading-relaxed">
            <span className="font-semibold text-[var(--accent-readable)] tabular-nums">{index + 1}.</span>
            <span>
              <strong className="block text-ink">{step.label}</strong>
              <span className="block text-muted">{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
