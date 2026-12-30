import type { ResearchTimelineFigure } from "@/data/researchData";

/**
 * 治療期間と追跡期間を1本の時間軸で示す静止図。
 * 結果の数値は入れない（期間と測定時点だけを示す）。
 * 時点の丸印とラベルを同じ時間軸に揃え、ラベルは重ならない範囲で折り返す。
 */
// Reserve disjoint, proportional label areas. Interior labels are centered at
// their own tick; endpoints align to the start/end of the same axis.
export function timelineLabelRanges(points: ResearchTimelineFigure["points"]) {
  return points.map((point, index) => {
    const prev = points[index - 1]?.pct ?? 0;
    const next = points[index + 1]?.pct ?? 100;
    const leftGap = point.pct - prev;
    const rightGap = next - point.pct;
    const half = Math.min(leftGap, rightGap) / 2;
    const start = point.pct === 0 ? 0 : point.pct === 100 ? 100 - leftGap / 2 : point.pct - half;
    const end = point.pct === 100 ? 100 : point.pct === 0 ? rightGap / 2 : point.pct + half;
    return { start, end, align: point.pct === 0 ? "left" : point.pct === 100 ? "right" : "center" } as const;
  });
}

export default function TimelineFigure({ figure }: { figure: ResearchTimelineFigure }) {
  const labels = timelineLabelRanges(figure.points);
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <div className="mt-3 px-2" role="img" aria-label={figure.caption}>
        {/* The period key wraps instead of overflowing the track on small screens. */}
        <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-[var(--accent-readable)]" aria-hidden="true">
          {figure.segments.map((segment) => (
            <span key={segment.label} className="inline-flex items-start gap-1">
              <span className="mt-1.5 h-0.5 w-4 shrink-0 bg-[var(--accent-readable)]" />
              <span>{segment.label}（{segment.detail}）</span>
            </span>
          ))}
        </div>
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
        {/* 時点ラベル：丸印の座標を中心・端として、横幅を確保する */}
        <div className="mt-1 flex items-start" aria-hidden="true">
          {figure.points.map((point, index) => {
            const range = labels[index];
            const previousEnd = labels[index - 1]?.end ?? 0;
            return (
              <span
                key={point.label}
                className="block min-w-0 shrink-0 break-words text-xs leading-snug"
                style={{ width: `${range.end - range.start}%`, marginLeft: `${range.start - previousEnd}%`, textAlign: range.align }}
              >
                <span className="block font-semibold text-ink">{point.label}</span>
                <span className="block text-muted">{point.detail}</span>
              </span>
            );
          })}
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
