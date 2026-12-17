import Link from "next/link";
import { comparisonSelectionHref } from "@/app/tsubo/compare/selection";
import { getAcupointByCode } from "@/data/tsubo";
import { FIGURE_QUICK_CONTRASTS, POINT_CONTRASTS } from "@/data/tsubo/atlas/pointContrasts";

export default function AcupointQuickContrast({ code }: { code: string }) {
  const contrast = FIGURE_QUICK_CONTRASTS[code] ?? POINT_CONTRASTS[code];
  if (!contrast) return null;

  const [neighborCode, description] = contrast;
  const neighbor = getAcupointByCode(neighborCode);
  if (!neighbor || neighbor.codeLower === code) return null;

  return (
    <div className="atlas-quick-contrast space-y-1 border-t border-linen pt-2 text-sm">
      <p className="leading-relaxed">{description}</p>
      <Link className="atlas-text-action" href={comparisonSelectionHref([code, neighbor.codeLower])}
        prefetch={false} data-analytics-action="atlas_compare">
        {neighbor.name}と並べて見る
      </Link>
    </div>
  );
}
