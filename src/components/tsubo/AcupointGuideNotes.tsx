import { POINT_GUIDES } from "@/data/tsubo/pointGuides";

/**
 * 補足テキストがある経穴向けの補足。
 * 「見つけ方」は場所の節に、「伝統的な使われ方・名前の由来」は伝統的な
 * 使われ方の節に、それぞれ寄せて表示する（独立した節は作らない）。
 * 内容は既存の位置説明・伝統資料の範囲に限る。
 */
export default function AcupointGuideNotes({ code, variant }: { code: string; variant: "finding" | "tradition" }) {
  const guide = POINT_GUIDES[code];
  if (!guide) return null;

  if (variant === "finding") {
    return (
      <div className="space-y-2 leading-relaxed">
        <h3 className="font-bold">見つけ方の補足</h3>
        <p>{guide.finding}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 leading-relaxed">
      <h3 className="font-bold">伝統的な使われ方・名前の由来</h3>
      <p>{guide.tradition}</p>
      <p>伝統資料に基づく分類では、{guide.classification.join("、")}といった観点で整理されています。</p>
    </div>
  );
}
