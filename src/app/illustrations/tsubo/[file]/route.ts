import { hasPointPenPortrait } from "@/components/tsubo/PointPenPortrait";
import { ACUPOINTS_MASTER } from "@/data/tsubo/acupointsMaster";
import { resultThumbnail } from "@/data/tsubo/atlas/resultThumbnail";

export const dynamic = "force-static";
export const dynamicParams = false;

const pointsByCode = new Map(ACUPOINTS_MASTER.map(point => [point.codeLower, point]));

function escapeSvgText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function generateStaticParams() {
  return ACUPOINTS_MASTER.filter(point => !hasPointPenPortrait(point.codeLower))
    .map(point => ({ file: `${point.codeLower}.svg` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const match = /^([a-z]{2}\d{1,2})\.svg$/.exec(file);
  if (!match || hasPointPenPortrait(match[1])) return new Response(null, { status: 404 });
  const point = pointsByCode.get(match[1]);
  const plate = resultThumbnail(match[1]);
  if (!point || !plate) return new Response(null, { status: 404 });

  const [, , width, height] = plate.viewBox.split(" ").map(Number);
  const size = Math.max(width, height);
  const label = escapeSvgText(`${point.name}（${point.code}）`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="ja" viewBox="${plate.viewBox}" width="${width}" height="${height}" role="img" aria-labelledby="point-title" aria-describedby="point-description">
    <title id="point-title">${label}の位置図</title>
    <desc id="point-description">${label}の位置を丸印で示す簡略図</desc>
    <path d="${plate.outline}" stroke="#675949" stroke-width="${size * .013}" fill="#eee7d9" stroke-linejoin="round"/>
    <path d="${plate.details.join(" ")}" stroke="#978875" stroke-width="${size * .009}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle data-point-marker="" cx="${plate.x}" cy="${plate.y}" r="${size * .046}" fill="#ae3e22" stroke="#fffcf5" stroke-width="${size * .015}"/>
  </svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
