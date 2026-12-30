import type { ResearchMetaFigure } from "@/data/researchData";
import IntervalPlot from "./IntervalPlot";

export default function MetaAnalysisFigure({ figure }: { figure: ResearchMetaFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <p className="mt-2 text-sm leading-relaxed">丸は推定値、横線は95%信頼区間です。縦の破線は差がない位置（0）です。{figure.estimates.some(e => e.measure === "リスク比") && "リスク比は1が差のない位置で、対数目盛りです。"}{figure.estimates.length > 1 && "項目ごとに目盛りが異なります。"}</p>
      <dl className="mt-3 divide-y divide-frame">
        {figure.estimates.map(({ label, value, interval, measure, certainty }) => (
          <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-sm">
            <dt>{label}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
              <span>{measure} {value}</span>
              <span className="text-muted">95%信頼区間 {interval}</span>
              {certainty && <span className="text-muted">根拠の確実さ：{certainty}</span>}
            </dd>
            <dd className="basis-full"><IntervalPlot value={value} interval={interval} ratio={measure === "リスク比"} /></dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
