import { isPointLookup } from "@/utils/searchGuidance";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ExtraPointDiagram from "@/app/tsubo/extra-points/ExtraPointDiagram";
import ResultThumbnail from "@/components/tsubo/ResultThumbnail";
import { EXTRA_POINTS } from "@/data/tsubo/extraPoints";
import type { SearchResultItem } from "@/types/searchCatalog";

export default function PlatformSearchResultCard({ item, href, hint, query }: {
  query: string;
  item: SearchResultItem;
  href: string;
  hint?: string | null;
}) {
  const pointCode = item.type === "acupoint" ? item.exactCode?.toLowerCase() : undefined;
  const extraPoint = pointCode && EXTRA_POINTS.find(point => point.href === item.url);
  const direct = isPointLookup(item, query);
  const target = direct && pointCode ? href + (extraPoint ? "#extra-point-location" : "#acupoint-diagram") : href;

  return (
    <Link href={target} className="platform-result" data-result-type={item.type} data-point={pointCode} prefetch={false}>
      {pointCode && <ResultThumbnail code={pointCode}>
        {extraPoint ? <ExtraPointDiagram point={extraPoint} decorative /> : undefined}
      </ResultThumbnail>}
      <span className="platform-result-copy">
        <span className="platform-result-badge">{item.badge}</span>
        <strong>{item.title}</strong>
        {item.context && <span className="ui-muted text-sm">{item.context}</span>}
        {item.subtitle && <span className="leading-relaxed">{item.subtitle}</span>}
        {hint && <span className="ui-muted text-sm">{hint}</span>}
        {pointCode && <span className="platform-result-action">{direct ? "位置図を見る" : "注意と位置を確認する"}<ArrowRight size={14} aria-hidden="true" /></span>}
      </span>
    </Link>
  );
}
