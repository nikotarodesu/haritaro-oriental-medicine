import { hasPointPenPortrait } from "@/components/tsubo/PointPenPortrait";
import type { AcupointMaster } from "@/data/tsubo/types";
import { resultThumbnail } from "./resultThumbnail";

export interface AcupointLocationImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  share?: { path: string; width: number; height: number; alt: string };
}

export const ACUPOINT_LOCATION_IMAGES: Readonly<Partial<Record<string, AcupointLocationImage>>> = {
  li4: {
    src: "/images/acupoints/li4-location.webp",
    width: 720,
    height: 636,
    alt: "手の甲で、合谷（LI4）と人差し指・親指につながる骨の位置を示す図",
    share: {
      path: "/images/acupoints/li4-share.jpg",
      width: 1200,
      height: 630,
      alt: "合谷（LI4）の位置図。人差し指につながる骨の中央から少し親指側",
    },
  },
  st36: {
    src: "/images/acupoints/st36-location.webp",
    width: 720,
    height: 636,
    alt: "右脚の正面から、ひざ下の外側のくぼみを起点に足三里（ST36）の位置を示す図",
    share: {
      path: "/images/acupoints/st36-share.jpg",
      width: 1200,
      height: 630,
      alt: "足三里（ST36）の位置図。ひざ下の外側のくぼみから足首側へ3寸",
    },
  },
  pc6: {
    src: "/images/acupoints/pc6-location.webp",
    width: 720,
    height: 636,
    alt: "手のひら側の手首のしわからひじ側へ2寸、長掌筋腱と橈側手根屈筋腱の間にある内関（PC6）の位置図",
  },
  lr3: {
    src: "/images/acupoints/lr3-location.webp",
    width: 720,
    height: 636,
    alt: "右足の甲で、第1・第2中足骨の根元が接するところのすぐ指先側にある太衝（LR3）の位置図",
  },
};

/** Prefer a labelled location plate; otherwise reuse the verified marker in the directory's simplified figure. */
export function getAcupointLocationImage(
  point: Pick<AcupointMaster, "codeLower" | "code" | "name">,
): AcupointLocationImage | undefined {
  const { codeLower, code, name } = point;
  if (!/^[a-z]{2}\d{1,2}$/.test(codeLower)) return undefined;
  const labelled = ACUPOINT_LOCATION_IMAGES[codeLower];
  if (labelled) return labelled;
  // Portraits are excluded from /illustrations/tsubo static params.
  if (hasPointPenPortrait(codeLower)) return undefined;
  const thumbnail = resultThumbnail(codeLower);
  if (!thumbnail) return undefined;
  const [, , width, height] = thumbnail.viewBox.split(" ").map(Number);
  return {
    src: `/illustrations/tsubo/${codeLower}.svg`,
    width,
    height,
    alt: `${name}（${code}）の位置を丸印で示す簡略図`,
  };
}
