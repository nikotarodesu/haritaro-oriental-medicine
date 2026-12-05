import { SELF_PRESS_GUIDES } from "@/data/tsubo/selfPress";

/**
 * 主要経穴向けの定型ブロック「自分で押すときの目安」。
 * 対象経穴（SELF_PRESS_GUIDES にある経穴）でのみ表示される。
 * 内容は各ページ既存の位置説明・注意点の範囲に限る。
 */
export default function AcupointSelfPress({ code }: { code: string }) {
  const guide = SELF_PRESS_GUIDES[code];
  if (!guide) return null;

  return (
    <section id="acupoint-self-press" className="atlas-target" aria-labelledby="acupoint-self-press-heading">
      <h2 id="acupoint-self-press-heading" className="atlas-section-title">自分で押すときの目安</h2>
      <div className="space-y-3 leading-relaxed">
        <p><strong>場所の再確認：</strong>{guide.location}</p>
        <p><strong>押し方：</strong>指の腹を当て、痛くない、心地よいと感じる強さで押します。強く押しすぎたり、爪を立てたりしないでください。</p>
        <p><strong>時間の目安：</strong>{guide.timing}</p>
        <p><strong>やめる目安：</strong>痛みが増す、しびれる、気分が悪くなるなどがあれば、すぐにやめてください。皮膚に傷・炎症・発疹がある場所は避けてください。</p>
        {guide.note && <p><strong>このツボの注意：</strong>{guide.note}</p>}
        <p>押したときの痛みや響きだけでツボの位置を判断しないでください。</p>
      </div>
    </section>
  );
}
