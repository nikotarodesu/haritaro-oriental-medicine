import { hasPointPenPortrait } from "@/components/tsubo/PointPenPortrait";
import { ACUPOINTS_MASTER } from "@/data/tsubo/acupointsMaster";
import { resultThumbnail } from "@/data/tsubo/atlas/resultThumbnail";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return ACUPOINTS_MASTER.filter(point => !hasPointPenPortrait(point.codeLower))
    .map(point => ({ file: `${point.codeLower}.svg` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^([a-z]{2}\d{1,2})\.svg$/.exec(file);
  if (!match || hasPointPenPortrait(match[1])) return new Response(null, { status: 404 });
  const plate = resultThumbnail(match[1]);
  if (!plate) return new Response(null, { status: 404 });

  const size = Math.max(...plate.viewBox.split(" ").slice(2).map(Number));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${plate.viewBox}">
    <path d="${plate.outline}" stroke="#675949" stroke-width="${size * .013}" fill="#eee7d9" stroke-linejoin="round"/>
    <path d="${plate.details.join(" ")}" stroke="#978875" stroke-width="${size * .009}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle data-point-marker="" cx="${plate.x}" cy="${plate.y}" r="${size * .046}" fill="#ae3e22" stroke="#fffcf5" stroke-width="${size * .015}"/>
  </svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
