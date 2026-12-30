import type { ResearchPointsFigure } from "@/data/researchData";

/**
 * 使ったツボの位置図（静止図）。
 * 横向きの頭部模式図（左が顔側）の上に、頭頂から首の付け根までの丸印を示す。
 * 丸印の位置はデータ側の割合（xPct / yPct）で模式図に合わせている。
 */
const LABEL_TRANSFORM: Record<"left" | "right" | "top", string> = {
  left: "translate(calc(-100% - 10px), -50%)",
  right: "translate(10px, -50%)",
  top: "translate(-50%, calc(-100% - 8px))",
};

export default function PointsFigure({ figure }: { figure: ResearchPointsFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <div
        className="relative mx-auto mt-3 max-w-[320px]"
        role="img"
        aria-label={`${figure.caption}。${figure.points.map((point) => `${point.name}（${point.codeLabel}）は${point.location}`).join("。")}。`}
      >
        <svg viewBox="0 0 200 240" className="block w-full text-muted" aria-hidden="true">
          <path
            d="M 64 50 C 56 66, 52 80, 53 94 C 47 100, 45 105, 48 110 C 51 114, 54 115, 55 119 C 51 126, 53 133, 59 139 C 66 147, 76 151, 86 154 C 90 168, 91 182, 89 196 C 74 206, 52 211, 34 214 L 30 226 L 178 226 C 172 210, 164 198, 156 184 C 150 172, 148 160, 149 146 C 158 128, 160 104, 154 78 C 148 52, 132 32, 112 24 C 94 17, 74 28, 64 50 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        {figure.points.map((point) => (
          <span key={point.codeLabel} aria-hidden="true">
            <span
              className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-readable)]"
              style={{ left: `${point.xPct}%`, top: `${point.yPct}%` }}
            />
            <span
              className="absolute text-xs font-semibold whitespace-nowrap text-ink"
              style={{ left: `${point.xPct}%`, top: `${point.yPct}%`, transform: LABEL_TRANSFORM[point.labelSide] }}
            >
              {point.name}<span className={point.codeLabel === "GV20" ? "ml-1" : "block text-muted"}>{point.codeLabel}</span>
            </span>
          </span>
        ))}
      </div>
      <ul className="mt-3 space-y-1 text-sm leading-relaxed">
        {figure.points.map((point) => (
          <li key={point.codeLabel}>
            <strong className="text-ink">{point.name}（{point.codeLabel}）</strong>：{point.location}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
