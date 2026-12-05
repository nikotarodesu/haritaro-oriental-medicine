import { ImageResponse } from "next/og";
import { BRAND_ARC_PATH, BRAND_NEEDLE_PATH } from "@/config/brand";

// 種別別 OG 画像（opengraph-image ルートで動的生成）。
// 文字は入れない（フォント問題回避）。デザインは旧静的 PNG 3種の再現:
// 生成り背景・角丸枠・左上のロゴ図形・左下の3点インジケーター・右の円相モチーフ＋種別モチーフ。
export type OgImageKind = "symptom" | "article" | "lecture" | "acupoint";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";

export const OG_IMAGE_ALT: Record<OgImageKind, string> = {
  symptom: "症状別ガイド｜はり太郎",
  article: "東洋医学の図解記事｜はり太郎",
  lecture: "東洋医学の講義｜はり太郎",
  acupoint: "ツボ図鑑｜はり太郎",
};

const KIND_STYLE: Record<OgImageKind, { color: string; activeDot: number }> = {
  symptom: { color: "#964324", activeDot: 0 },
  article: { color: "#344f61", activeDot: 1 },
  lecture: { color: "#184f49", activeDot: 2 },
  acupoint: { color: "#a03d2a", activeDot: 0 },
};

const PAPER = "#f6f2e9";
const FRAME_COLOR = "#b0beb4";
const INK = "#273947";

// 注意: <svg> 内にコンポーネントを置くと Satori が SVG 全体を落とすため、
// モチーフはコンポーネントではなく関数呼び出しで要素を直接埋め込む。
function motifElements(kind: OgImageKind, color: string) {
  if (kind === "symptom") {
    // 十字
    return (
      <g fill={color}>
        <rect x={197} y={150} width={36} height={130} />
        <rect x={150} y={197} width={130} height={36} />
      </g>
    );
  }
  if (kind === "article") {
    // 横線
    return (
      <g fill={color}>
        <rect x={130} y={158} width={170} height={21} />
        <rect x={130} y={204} width={170} height={21} />
        <rect x={130} y={250} width={118} height={21} />
      </g>
    );
  }
  if (kind === "acupoint") {
    // 経穴の一点（朱の丸）＋上下左右の目印
    return (
      <g fill={color}>
        <circle cx={215} cy={215} r={36} />
        <rect x={207} y={120} width={16} height={44} />
        <rect x={207} y={266} width={16} height={44} />
        <rect x={120} y={207} width={44} height={16} />
        <rect x={266} y={207} width={44} height={16} />
      </g>
    );
  }
  // 点格子（3×3）
  const dots = [];
  for (const cy of [153, 215, 277]) {
    for (const cx of [153, 215, 277]) {
      dots.push(<circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={17} />);
    }
  }
  return <g fill={color}>{dots}</g>;
}

export function ogImageResponse(kind: OgImageKind) {
  const { color, activeDot } = KIND_STYLE[kind];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: PAPER,
          display: "flex",
          position: "relative",
        }}
      >
        {/* 角丸枠 */}
        <div
          style={{
            position: "absolute",
            top: 20,
            left: 20,
            width: 1160,
            height: 590,
            border: `2px solid ${FRAME_COLOR}`,
            borderRadius: 24,
            display: "flex",
          }}
        />
        {/* ロゴ図形（既存ブランド SVG と同一パス） */}
        <svg
          viewBox="0 0 100 104"
          width={58}
          height={60}
          style={{ position: "absolute", top: 82, left: 76 }}
          fill={INK}
        >
          <path d={BRAND_ARC_PATH} />
          <rect x="47" y="28" width="7" height="18" rx="2.5" />
          <path d={BRAND_NEEDLE_PATH} />
        </svg>
        {/* 3点インジケーター（種別位置を色付きで示す） */}
        <div
          style={{
            position: "absolute",
            bottom: 72,
            left: 78,
            display: "flex",
            gap: 18,
          }}
        >
          {[0, 1, 2].map((index) =>
            index === activeDot ? (
              <div
                key={index}
                style={{ width: 20, height: 20, borderRadius: "50%", background: color, display: "flex" }}
              />
            ) : (
              <div
                key={index}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  border: `3px solid ${FRAME_COLOR}`,
                  display: "flex",
                }}
              />
            ),
          )}
        </div>
        {/* 円相モチーフ＋種別モチーフ */}
        <svg
          viewBox="0 0 430 430"
          width={430}
          height={430}
          style={{ position: "absolute", top: 100, right: 88 }}
        >
          <path
            d="M 340 66 A 195 195 0 1 1 90 66"
            fill="none"
            stroke={color}
            strokeWidth={38}
          />
          {motifElements(kind, color)}
        </svg>
      </div>
    ),
    { ...OG_IMAGE_SIZE },
  );
}
