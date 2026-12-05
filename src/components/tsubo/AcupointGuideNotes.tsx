import Link from "next/link";
import { POINT_GUIDES } from "@/data/tsubo/pointGuides";

/**
 * 補足テキストがある経穴でのみ表示される「見つけ方と伝統的な使われ方」。
 * 内容は既存の位置説明・伝統資料の範囲に限る。
 */
export default function AcupointGuideNotes({ code }: { code: string }) {
  const guide = POINT_GUIDES[code];
  if (!guide) return null;

  return (
    <section id="acupoint-guide-notes" className="atlas-target" aria-labelledby="acupoint-guide-notes-heading">
      <h2 id="acupoint-guide-notes-heading" className="atlas-section-title">見つけ方と伝統的な使われ方</h2>
      <div className="space-y-4 leading-relaxed">
        <div className="space-y-2">
          <h3 className="font-bold">見つけ方の補足</h3>
          <p>{guide.finding}</p>
        </div>
        <div className="space-y-2">
          <h3 className="font-bold">伝統的な使われ方・名前の由来</h3>
          <p>{guide.tradition}</p>
          <p>伝統資料に基づく分類では、{guide.classification.join("、")}といった観点で整理されています。</p>
        </div>
        {guide.related.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-bold">近くのツボ</h3>
            <ul className="list-disc space-y-1 pl-5">
              {guide.related.map(item => (
                <li key={item.code}>
                  <Link href={`/tsubo/${item.code.toLowerCase()}`} className="ui-text-link">{item.name}（{item.code}）</Link>：{item.note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
