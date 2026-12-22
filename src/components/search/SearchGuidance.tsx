import { symptomLookupTerms } from "@/data/symptomLookupTerms";
import { ATLAS_COMPARISON_GUIDES } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import { normalizeSearchText } from "@/utils/search";
import { showUrgentGuidance } from "@/utils/searchGuidance";

const paths: Record<string, readonly [string?, string?]> = {
  頭痛: ["headache", "headache"], 頭が痛い: ["headache", "headache"],
  肩こり: [undefined, "shoulder"], 腰痛: ["#symptom-lower-back-pain", "back"],
  不眠: ["#symptom-insomnia", "sleep"], 眠れない: ["#symptom-insomnia", "sleep"],
  胃もたれ: ["#symptom-stomach-heaviness", "digestion"], 体がだるい: [undefined, "fatigue"],
  便秘: ["constipation", "digestion"], 耳鳴り: ["tinnitus"], 鼻づまり: ["nasal-congestion"],
};

export default function SearchGuidance({ query, guidesOnly = false, onFollow }: {
  query: string; guidesOnly?: boolean; onFollow?: (type: string) => void;
}) {
  const word = normalizeSearchText(query).replace(/\s*(の)?(つぼ|経穴)$/u, "");
  if (!word) return null;
  // Only the quick-search dialog supplies a handler. Full search renders on the server.
  const follow = (type: string) => onFollow && (() => onFollow(type));
  if (showUrgentGuidance(query)) return (
    <aside role="status" className="space-y-1 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-950 dark:bg-red-950 dark:text-red-50">
      <strong>突然の強い症状は、すぐに119番へ</strong>
      <p className="text-sm leading-relaxed">胸の強い痛みや圧迫感、急な息苦しさ、突然の激しい頭痛、急に片側に力が入らない、ろれつが回らないときは、すぐに119番へ連絡してください。</p>
      <a href="/safety#emergency" data-result-type="symptom" className="inline-flex min-h-11 items-center underline underline-offset-4" onClick={follow("symptom")}>受診を急ぐ症状と相談先</a>
    </aside>
  );
  const abdomen = word === "お腹が痛い" || word === "腹痛";
  const pregnancy = /妊娠|妊婦/.test(word);
  const guide = Object.keys(symptomLookupTerms).find(id => symptomLookupTerms[id]?.includes(word));
  const comparison = ATLAS_COMPARISON_GUIDES.find(g => g.slug.split("-").includes(word) || g.title.replace("の違い", "").split("・").some(name => normalizeSearchText(name) === word));
  if (!abdomen && !pregnancy && (guidesOnly || (!guide && !comparison && word !== "つぼの押し方"))) return null;
  const caution = pregnancy && (word.includes("合谷") || word.includes("li4")) ? "/tsubo/li4#acupoint-cautions"
    : pregnancy && (word.includes("三陰交") || word.includes("sp6")) ? "/tsubo/sp6#acupoint-cautions" : null;
  const [traditional, practice] = Object.hasOwn(paths, word) ? paths[word] : [];
  const link = (href: string, label: string, type = "symptom") =>
    <a href={href} onClick={follow(type)} data-result-type={type} className="ui-text-link inline-flex min-h-11 items-center">{label}</a>;
  return <nav aria-label="目的に合うページ" className="rounded-xl border border-frame px-3 py-2 text-sm leading-relaxed">
    {pregnancy && <p>妊娠中は強い刺激を避け、ツボを押す前に産科の担当者に相談してください。</p>}
    {abdomen && <p>痛みの原因はさまざまです。受診の目安を確認し、一緒に起きている変化から探せます。</p>}
    <div className="flex flex-wrap gap-x-5">
      {caution && link(caution, "このツボの注意事項", "acupoint")}
      {comparison ? link(comparison.href, comparison.title + "を同じ図で見る", "tool")
        : link(guide && !abdomen && !pregnancy ? "/symptoms/" + guide + "#safety" : "/safety#emergency", "受診の目安")}
      {abdomen && <>{link("/symptoms/stomach-fatigue", "食事や胃の変化")}{link("/symptoms/constipation-ibs", "便通の変化")}{link("/symptoms/menstrual-pain-chill", "月経との関係")}</>}
      {traditional && link("/tsubo/symptoms" + (traditional.startsWith("#") ? "" : "/") + traditional, "古典に出てくるツボ", "tool")}
      {practice && link("/clinical/symptoms/" + practice, "問診の練習", "tool")}
      {word === "つぼの押し方" && link("/tsubo", "ツボを選んで個別の注意を確認", "tool")}
    </div>
  </nav>;
}
