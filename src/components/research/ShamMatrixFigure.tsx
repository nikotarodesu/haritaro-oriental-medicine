import type { ResearchShamMatrixFigure } from "@/data/researchData";

/**
 * 偽鍼の作り方の分類表（静止図）。
 * 対照がどう作られていたかを示すための図で、結果の数値は入れない。
 */
export default function ShamMatrixFigure({ figure }: { figure: ResearchShamMatrixFigure }) {
  return (
    <figure className="border-y border-frame py-4">
      <figcaption className="font-semibold text-ink">{figure.caption}</figcaption>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th scope="col" className="border border-frame bg-panel px-3 py-2 text-left font-semibold">
                <span className="sr-only">偽鍼の作り方</span>
              </th>
              {figure.colLabels.map((colLabel) => (
                <th key={colLabel} scope="col" className="border border-frame bg-panel px-3 py-2 text-left font-semibold">
                  {colLabel}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {figure.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="border border-frame bg-panel px-3 py-2 text-left font-semibold whitespace-nowrap">
                  {row.label}
                </th>
                {row.cells.map((cell) => (
                  <td key={cell.name + cell.detail} className="border border-frame px-3 py-2 align-top">
                    <span className="block font-semibold text-ink">{cell.name}</span>
                    <span className="block text-muted">{cell.detail}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-3 space-y-1 text-sm leading-relaxed">
        {figure.extras.map((extra) => (
          <li key={extra.slice(0, 16)}>・{extra}</li>
        ))}
      </ul>
      <p className="mt-2 text-sm leading-relaxed text-muted">{figure.note}</p>
    </figure>
  );
}
