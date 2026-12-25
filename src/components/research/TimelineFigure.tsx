import type { ResearchTimelineFigure } from "@/data/researchData";

/**
 * 治療期間と追跡期間を1本の時間軸で示す静止図。
 * 結果の数値は入れない（期間と測定時点だけを示す）。
 * 時点の丸印は軸上の正確な位置に置き、ラベルは下段に並べて重なりを避ける。
 */
export default function TimelineFigure({ figure }: { figure: ResearchTimelineFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <div className="mt-9" role="img" aria-label={figure.caption}>
        <div className="relative h-3">
          {/* 軸 */}
          <div className="absolute inset-x-0 top-1 h-0.5 bg-frame" aria-hidden="true" />
          {/* 期間の帯 */}
          {figure.segments.map((segment) => (
            <div
              key={segment.label}
              className="absolute top-1 h-0.5 bg-[var(--accent-readable)]"
              style={{ left: `${segment.fromPct}%`, width: `${segment.toPct - segment.fromPct}%` }}
              aria-hidden="true"
            />
          ))}
          {/* 期間ラベル（帯の上） */}
          {figure.segments.map((segment) => (
            <div
              key={`${segment.label}-label`}
              className="absolute -top-6 text-xs font-semibold whitespace-nowrap text-[var(--accent-readable)]"
              style={{
                left: `${(segment.fromPct + segment.toPct) / 2}%`,
                transform: segment.fromPct === 0 ? "translateX(-8%)" : "translateX(-50%)",
              }}
              aria-hidden="true"
            >
              {segment.label}（{segment.detail}）
            </div>
          ))}
          {/* 時点の丸印 */}
          {figure.points.map((point) => (
            <span
              key={point.label}
              className="absolute top-1 h-2.5 w-2.5 -translate-x-1/2 -translate-y-[4px] rounded-full bg-ink"
              style={{ left: `${point.pct}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
        {/* 時点ラベル（下段に並べる） */}
        <div className="mt-1 flex items-start justify-between gap-2" aria-hidden="true">
          {figure.points.map((point, index) => (
            <span
              key={point.label}
              className={`block w-1/3 text-xs leading-snug ${
                index === 0 ? "text-left" : index === figure.points.length - 1 ? "text-right" : "text-center"
              }`}
            >
              <span className="block font-semibold text-ink">{point.label}</span>
              <span className="block text-muted">{point.detail}</span>
            </span>
          ))}
        </div>
      </div>
      {/* スクリーンリーダー向けのテキスト要約 */}
      <ul className="sr-only">
        {figure.segments.map((segment) => (
          <li key={segment.label}>{segment.label}：{segment.detail}</li>
        ))}
        {figure.points.map((point) => (
          <li key={point.label}>{point.label}：{point.detail}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
