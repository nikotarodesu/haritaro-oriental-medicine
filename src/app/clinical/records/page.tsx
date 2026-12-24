import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardList, FileText, HelpCircle, PenLine, Save, Syringe } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import ContentEndAd from "@/components/ads/ContentEndAd";
import AtlasBodySilhouette from "@/components/tsubo/AtlasBodySilhouette";
import { pageSocialMetadata, seriesPageTitle, SITE_AUTHOR, SITE_ORIGIN } from "@/config/seo";
import { PAGE_REVISIONS } from "@/config/contentUpdates";

const path = "/clinical/records";
const title = seriesPageTitle("鍼灸のカルテ（施術録）の書き方｜SOAPの記入例・見本と保存期間", "practice");
const description = "鍼灸のカルテ（施術録）の書き方を、SOAPの記入例とカルテ見本で解説します。書く項目の型、処方（配穴）の記法、受領委任に係る施術録の保存期間（施術完結日から5年）まで、鍼灸師・学生向けにまとめました。";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  ...pageSocialMetadata(title, description, path),
};

const guideSections = [
  { href: "#purpose", label: "書く目的と根拠", Icon: FileText },
  { href: "#items", label: "書く項目の型", Icon: ClipboardList },
  { href: "#example", label: "記録の例", Icon: PenLine },
  { href: "#prescription", label: "処方の記法", Icon: Syringe },
  { href: "#keeping", label: "保存と扱い", Icon: Save },
  { href: "#faq", label: "よくある質問", Icon: HelpCircle },
];

const FAQS: { q: string; a: string }[] = [
  { q: "鍼灸のカルテに、決まった書式はありますか？", a: "ありません。あはき法に施術録の書式を定めた条文はなく、医師の診療録のような法定の型はありません。療養費の受領委任を取り扱う場合は、受領委任の取扱規程に施術録の記載と保存が定められ、国が様式の参考例を示しています。" },
  { q: "カルテと施術録は、違うものですか？", a: "指している記録は、ほぼ同じです。日常的にはカルテ、療養費の制度の文脈では施術録と呼ばれます。このページでは「カルテ（施術録）」と併記しています。" },
  { q: "カルテの保存期間は、何年ですか？", a: "5年間と定められているのは、療養費の受領委任に係る施術録です。施術が完結した日から数え、同意書等の写しも同じ期間です。この規程は、自費のみの施術録の保存期間を定めていません。" },
  { q: "SOAPとは何ですか？", a: "本人が話したこと（S）、施術者が確認したこと（O）、見立て（A）、計画と実施したこと（P）に分けて書く、記録の方法です。事実と判断を分けて残せるため、学校教育や臨床で広く使われています。このページの型も、SOAPに沿って並べています。" },
];

const ITEM_GROUPS: { key: string; heading: string; items: { name: string; body: string }[] }[] = [
  {
    key: "S", heading: "S（本人が話したこと）",
    items: [
      { name: "主訴", body: "本人が困っていることを、本人の言葉で書きます。要約しすぎず、「夕方になると右のこめかみがズキズキする」のように具体的な表現を残します。" },
      { name: "現病歴", body: "いつから、どんなときに、どの程度か。経過と、強くなる条件・楽になる条件を書きます。" },
      { name: "随伴症状", body: "主訴に伴う症状と、睡眠・食欲・便通など全身の様子を書きます。" },
      { name: "既往歴・服薬", body: "以前の病気や手術、使っている薬、医療機関の受診の有無を書きます。伝えられた検査結果は、出所とあわせて書きます。" },
    ],
  },
  {
    key: "O", heading: "O（施術者が確認したこと）",
    items: [
      { name: "所見", body: "四診で確認した所見を書きます。見た様子、声やにおい、触れた感触、脈やお腹の所見など。測ったものは方法と数値で書きます。" },
    ],
  },
  {
    key: "A", heading: "A（見立て）",
    items: [
      { name: "見立て（証）", body: "証の候補と、その根拠を書きます。当てはまること、食い違うこと、まだ分からないことを分けて残します。病名を確定したようには書きません。" },
    ],
  },
  {
    key: "P", heading: "P（計画と実施したこと）",
    items: [
      { name: "施術内容", body: "使ったツボ、部位と左右、手技と刺激量、留鍼時間、灸の壮数など、次回に再現できる具体さで書きます。書き方は「処方の記法」の節で扱います。" },
      { name: "説明と同意", body: "施術の目的と内容、注意点をどう説明し、本人がどう返答したかを書きます。" },
      { name: "経過と次回の確認点", body: "施術直後の反応と、次回に確かめる点を書きます。次回の主訴や所見と比べるための材料になります。" },
    ],
  },
];

const SYMBOLS: { symbol: string; name: string; note: string }[] = [
  { symbol: "†", name: "補法", note: "T とも書きます" },
  { symbol: "−", name: "瀉法", note: "⊥ とも書きます" },
  { symbol: "±", name: "平補平瀉", note: "" },
  { symbol: "⁚", name: "皮膚鍼", note: "集毛鍼などの記号" },
  { symbol: "o—", name: "皮内鍼", note: "埋没鍼の記号" },
  { symbol: "↓", name: "刺絡", note: "三稜鍼で出血させる手技" },
  { symbol: "Δ", name: "灸", note: "壮数とあわせて書きます" },
  { symbol: "X", name: "棒灸", note: "艾条灸の記号" },
  { symbol: "↑", name: "温鍼", note: "鍼の柄に艾をつける手技" },
];

const CHART_BANDS: { band: string; rows: { label: string; body: string }[] }[] = [
  {
    band: "S ― 本人が話したこと",
    rows: [
      { label: "主訴", body: "夕方になると右のこめかみがズキズキする" },
      { label: "現病歴", body: "3日前から。パソコン作業が長い日に強い。市販の鎮痛薬を2回使い、その間は少し楽だった" },
      { label: "随伴症状", body: "首と肩の張りが強い。睡眠は浅め" },
      { label: "既往・服薬", body: "市販の鎮痛薬を頓用。その他の薬なし。大きな病気や手術なし" },
    ],
  },
  {
    band: "O ― 施術者が確認したこと",
    rows: [
      { label: "所見", body: "首を右に回すと右肩〜肩甲骨の内側に張り。風池・肩井に圧痛。脈は弦。舌は淡紅、薄白苔" },
    ],
  },
  {
    band: "A ― 見立て",
    rows: [
      { label: "見立て", body: "長時間の同一姿勢に伴う首肩の張りと関係する頭痛を候補とする。受診を急ぐ徴候は本日の問診で確認されなかった" },
    ],
  },
  {
    band: "P ― 施術と計画",
    rows: [
      { label: "施術内容", body: "風池（両）±、肩井（右）−、合谷（両）±、太衝（左）−。置鍼10分" },
      { label: "説明と同意", body: "施術の目的と内容、受診が必要になる徴候を説明し、同意を得た" },
      { label: "経過・次回", body: "直後、本人は「首が回しやすい」と話した。次回、夕方の頭痛の回数と鎮痛薬の使用回数を確認する" },
    ],
  },
];

function NeedleMark({ x, y, tx, ty }: { x: number; y: number; tx: number; ty: number }) {
  return (
    <g>
      <line x1={x} y1={y} x2={tx} y2={ty} className="stroke-[#7F3520] dark:stroke-[#E59A7E]" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx={x} cy={y} r="3.6" className="fill-[#7F3520] dark:fill-[#E59A7E]" stroke="#FFF9F0" strokeWidth="1.6" />
      <circle cx={tx} cy={ty} r="2.1" className="fill-[#7F3520] dark:fill-[#E59A7E]" />
    </g>
  );
}

function FigureLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return <text x={x} y={y} fontSize="10.5" fontWeight="700" style={{ fill: "var(--text-sumi)" }}>{children}</text>;
}

function BodyFigure({ back = false, label, children }: { back?: boolean; label: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 272" role="img" aria-label={label} className="mx-auto block w-full max-w-[180px]">
      <AtlasBodySilhouette back={back} />
      {children}
    </svg>
  );
}

export default function ClinicalRecordsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "LearningResource"],
    "@id": `${SITE_ORIGIN}${path}#webpage`,
    url: `${SITE_ORIGIN}${path}`,
    name: title,
    description,
    inLanguage: "ja",
    learningResourceType: "臨床演習ガイド",
    author: SITE_AUTHOR,
    dateModified: PAGE_REVISIONS[path] ?? "2026-12-09",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_ORIGIN}${path}#faq`,
    mainEntity: FAQS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <article className="page-layout page-layout--reading space-y-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <PageBreadcrumb items={[{ href: "/clinical", name: "臨床演習" }, { href: path, name: "カルテ（施術録）の書き方" }]} />
      <Link className="inline-flex min-h-11 items-center gap-2 text-sm page-muted" href="/clinical"><ArrowLeft aria-hidden="true" className="h-4 w-4" />臨床演習に戻る</Link>
      <PageIntro compact art="care" eyebrow="鍼灸学生・鍼灸師向けの臨床演習ガイド" title="鍼灸のカルテ（施術録）の書き方" description={description} />
      <nav aria-label="ガイドの項目" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {guideSections.map(({ href, label, Icon }) => (
          <a href={href} key={href} className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-frame bg-panel px-3 py-2 text-sm font-semibold text-accent hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2">
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <section id="purpose" className="page-section space-y-3">
        <h2 className="page-section-heading">1. カルテを書く目的と根拠</h2>
        <p className="leading-relaxed">鍼灸のカルテ（施術録）は、次回の施術で経過を比べるためと、本人への説明の材料として書きます。施術の根拠をあとから確かめられることも、記録の役割です。このページでは、書く項目の型から、SOAPでの記入例とカルテ見本、処方の書き方、保存期間までをまとめます。</p>
        <p className="leading-relaxed">日本では、あはき法（あん摩マッサージ指圧師、はり師、きゆう師等に関する法律）に施術録の書式を定めた条文はなく、医師の診療録のような法定の型はありません。このページの型は、次の3つに沿って組み立てています。</p>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>療養費の受領委任を取り扱う場合は、厚生労働省の受領委任の取扱規程に施術録の記載と保存が定められ、国が様式の参考例を示しています。書く項目の骨格は、この様式に沿います。</li>
          <li>並べ方は、学校教育と臨床で広く使われるSOAP（本人の話・所見・評価・計画）に沿います。</li>
          <li>記録の扱いは、個人情報保護法に沿います（「保存と扱い」の節）。</li>
        </ul>
      </section>

      <section id="items" className="page-section space-y-3">
        <h2 className="page-section-heading">2. 書く項目の型</h2>
        <p className="leading-relaxed">書く項目を、SOAPの4つに分けて並べます。</p>
        {ITEM_GROUPS.map(group => (
          <div key={group.key} className="space-y-2.5">
            <h3 className="pt-1 font-bold">{group.heading}</h3>
            <ul className="space-y-2.5">
              {group.items.map(item => (
                <li key={item.name} className="rounded-xl border border-frame bg-panel p-3.5 sm:p-4">
                  <p><strong>{item.name}</strong></p>
                  <p className="mt-1.5 text-sm leading-relaxed">{item.body}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section id="example" className="page-section space-y-3">
        <h2 className="page-section-heading">3. 記録の例（頭痛の場合）</h2>
        <p className="leading-relaxed">事実と見立てを分けることが、この型の中心です。次の2例では、記録から読み取れる情報の違いを比べます。</p>
        <div className="rounded-xl border border-frame bg-panel p-3.5 sm:p-4">
          <h3 className="font-bold">混ぜて書いた例</h3>
          <p className="mt-1.5 text-sm leading-relaxed">頭痛がひどいので肝鬱化火と判断し、太衝・合谷・風池に強刺激で施術した。かなり楽になった様子だったので、次回も同じ方針でいく。</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>本人の言葉と施術者の判断が混ざり、どこまでが事実か分かりません。</li>
            <li>「ひどい」「かなり」が測れず、次回と比べられません。</li>
            <li>刺激の内容が書かれておらず、同じ施術を再現できません。</li>
            <li>何を説明したかが残っていません。</li>
          </ul>
        </div>
        <div className="rounded-xl border border-frame bg-panel p-3.5 sm:p-4">
          <h3 className="font-bold">分けて書いた例（SOAP）</h3>
          <dl className="mt-1.5 space-y-2 text-sm leading-relaxed">
            <div><dt className="font-semibold">S</dt><dd>「3日前から、夕方になると右のこめかみがズキズキする。パソコン作業が長い日に強い」と本人が話した。市販の鎮痛薬を2回使い、その間は少し楽だった。</dd></div>
            <div><dt className="font-semibold">O</dt><dd>首を右に回すと、右の肩から肩甲骨の内側に張り。風池・肩井に圧痛。脈は弦。舌は淡紅、薄白苔。</dd></div>
            <div><dt className="font-semibold">A</dt><dd>本人の話と所見から、長時間の同一姿勢に伴う首肩の張りと関係する頭痛を候補として考える。受診を急ぐ徴候は、今日の問診では確認されなかった。</dd></div>
            <div><dt className="font-semibold">P</dt><dd>風池（両）±、肩井（右）−、合谷（両）±、太衝（左）−。置鍼10分。施術の目的と内容、受診が必要になる徴候を説明し、同意を得た。直後、本人は「首が回しやすい」と話した。次回は、夕方の頭痛の回数と鎮痛薬の使用回数を確認する。</dd></div>
          </dl>
        </div>
        <h3 className="pt-1 font-bold">カルテ用紙に書いた見本</h3>
        <p className="text-sm leading-relaxed">上の記録を、用紙の形に並べるとこうなります。SOAPの区切りごとに見出しを置き、その下に項目を並べます。</p>
        <div className="rounded-xl border border-frame bg-panel p-3.5 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-current pb-2">
            <p className="font-bold tracking-widest">施術録（カルテ）見本</p>
            <p className="text-xs page-muted">頭痛（第1回）</p>
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs page-muted"><span>日付：2026年○月○日</span><span>氏名：（見本のため空欄）</span></p>
          {CHART_BANDS.map(({ band, rows }) => (
            <div key={band} className="mt-3">
              <p className="rounded-md bg-panel-selected px-2 py-1 text-sm font-bold">{band}</p>
              <dl>
                {rows.map(row => (
                  <div key={row.label} className="flex gap-3 border-b border-frame py-1.5 text-sm leading-relaxed last:border-b-0">
                    <dt className="w-20 shrink-0 font-semibold">{row.label}</dt>
                    <dd>{row.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section id="prescription" className="page-section space-y-3">
        <h2 className="page-section-heading">4. 施術内容の書き方（処方の記法）</h2>
        <p className="leading-relaxed">施術内容（処方）の書き方には、中国の鍼灸の教科書に伝わる記法があります。日本の標準書式ではありませんが、書く順序と記号の考え方は、短く正確に残す参考になります。</p>
        <h3 className="font-bold">書く順序</h3>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>体の上部から下部へ、背部から腹部へ、主なツボから補助のツボへ、の順に並べます。</li>
          <li>ツボごとに、片側か両側か、手技、留鍼時間を続けます。</li>
          <li>治療の経過（回数や期間の見通し）も、処方の末尾に書きます。</li>
        </ul>
        <h3 className="font-bold">手技の記号</h3>
        <ul className="space-y-2">
          {SYMBOLS.map(({ symbol, name, note }) => (
            <li key={name} className="flex items-baseline gap-3 rounded-xl border border-frame bg-panel px-3.5 py-2.5">
              <span className="w-10 shrink-0 text-center text-base font-bold" aria-hidden="true">{symbol}</span>
              <span className="text-sm leading-relaxed"><strong>{name}</strong>{note && <span className="page-muted">（{note}）</span>}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed">記録の例の処方は、この記法で「風池（両）±、肩井（右）−、合谷（両）±、太衝（左）−。置鍼10分。」となります。灸を併用した場合は、ツボ名のあとに「Δ」と壮数を続けます。</p>
        <div className="rounded-xl border border-frame bg-panel p-3.5 sm:p-4">
          <h3 className="font-bold">施術内容の書き方 ― 記号を使った処方の参考例</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
            <li>頭痛の例：<strong>風池（両）±、肩井（右）−、合谷（両）±、太衝（左）−。置鍼10分</strong></li>
            <li>補法中心の例：<strong>足三里（両）†、三陰交（両）†、気海 Δ 3壮</strong></li>
          </ul>
          <p className="mt-2 text-sm leading-relaxed page-muted">†＝補法、−＝瀉法、±＝平補平瀉、Δ＝灸（壮数とあわせて書く）。ツボは体の上から下へ、主なものから補助のものへ並べます。</p>
        </div>
        <figure className="space-y-2">
          <figcaption className="font-bold">図1 ― 頭痛の処方例（針）</figcaption>
          <div className="flex flex-wrap justify-center gap-4">
            <figure className="space-y-1">
              <BodyFigure label="前面図。合谷と太衝に鍼">
                <NeedleMark x={37} y={154} tx={29} ty={142} />
                <NeedleMark x={163} y={158} tx={171} ty={146} />
                <NeedleMark x={84} y={250} tx={76} ty={239} />
                <FigureLabel x={4} y={140}>合谷 ±</FigureLabel>
                <FigureLabel x={158} y={140}>合谷 ±</FigureLabel>
                <FigureLabel x={28} y={236}>太衝 −</FigureLabel>
              </BodyFigure>
              <figcaption className="text-center text-xs page-muted">前面</figcaption>
            </figure>
            <figure className="space-y-1">
              <BodyFigure back label="背面図。風池と肩井に鍼">
                <NeedleMark x={88} y={46} tx={80} ty={35} />
                <NeedleMark x={112} y={46} tx={120} ty={35} />
                <NeedleMark x={128} y={57} tx={137} ty={46} />
                <FigureLabel x={28} y={30}>風池 ±</FigureLabel>
                <FigureLabel x={124} y={30}>風池 ±</FigureLabel>
                <FigureLabel x={140} y={62}>肩井 −</FigureLabel>
              </BodyFigure>
              <figcaption className="text-center text-xs page-muted">背面</figcaption>
            </figure>
          </div>
        </figure>
        <figure className="space-y-2">
          <figcaption className="font-bold">図2 ― 補法中心の処方例（針と灸）</figcaption>
          <figure className="space-y-1">
            <BodyFigure label="前面図。足三里と三陰交に鍼、気海に灸">
              <polygon points="93,129 107,129 100,115" className="fill-[#7F3520] dark:fill-[#E59A7E]" />
              <NeedleMark x={80} y={218} tx={71} ty={207} />
              <NeedleMark x={120} y={218} tx={129} ty={207} />
              <NeedleMark x={92} y={231} tx={84} ty={221} />
              <NeedleMark x={108} y={231} tx={116} ty={221} />
              <FigureLabel x={112} y={126}>気海 Δ 3壮</FigureLabel>
              <FigureLabel x={14} y={204}>足三里 †</FigureLabel>
              <FigureLabel x={132} y={204}>足三里 †</FigureLabel>
              <FigureLabel x={24} y={250}>三陰交 †</FigureLabel>
              <FigureLabel x={120} y={250}>三陰交 †</FigureLabel>
            </BodyFigure>
            <figcaption className="text-center text-xs page-muted">前面（この例のツボは全部前面）</figcaption>
          </figure>
          <p className="text-sm leading-relaxed page-muted">点はツボの位置、斜めの線は刺した鍼、三角は灸の艾炷を表します。横の記号は手技です。位置は、サイトの人体図に合わせた模式図です。</p>
        </figure>
        <h3 className="font-bold">処方の組み立て（型）</h3>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>大方：多数のツボを選ぶ処方。臓腑や経絡の広い範囲に関わる病症に使われます。</li>
          <li>小方：少数のツボを選ぶ処方。一般的な病症に広く使われます。</li>
          <li>複合処方：働きの違う2組以上の処方を組み合わせます。頭痛と下痢が同時にある、といった複合した症状に向きます。</li>
          <li>単方：1つのツボだけの処方です。</li>
        </ul>
      </section>

      <section id="keeping" className="page-section space-y-3">
        <h2 className="page-section-heading">5. 保存と扱い</h2>
        <ul className="list-disc space-y-2 pl-5 leading-relaxed">
          <li>療養費の受領委任に係る施術録は、ほかの施術録と分けて整理し、施術が完結した日から5年間保存します。同意書等の写しも同じ期間です。<a className="ui-text-link" href="https://www.mhlw.go.jp/bunya/iryouhoken/iryouhoken13/dl/251208_02.pdf#page=11">厚生労働省の取扱規程（21）</a></li>
          <li>この規程は、自費のみの施術録の保存期間を定めていません。個人データの取扱いは、利用目的と適用される法令等を確認してください。<a className="ui-text-link" href="https://www.ppc.go.jp/all_faq_index/faq1-q5-2/">個人情報保護委員会のQ&amp;A</a></li>
          <li>記載を直すときは、元の記述が読めなくなる消し方はしません。取り消し線と修正した日付を残し、電子の記録では修正の履歴が残る形にします。</li>
          <li>カルテは個人情報です。保管場所を決め、持ち出さず、本人からの開示の求めには個人情報保護法に沿って対応します。</li>
        </ul>
        <p className="text-sm leading-relaxed">根拠とした資料：厚生労働省「はり師、きゆう師及びあん摩マッサージ指圧師の施術に係る療養費に関する受領委任の取扱いについて」（受領委任の取扱規程・施術録の様式参考例）。処方の記法は、中国の鍼灸教科書に記載された処方の原則と記号によります。</p>
        <p className="page-muted text-sm">更新日 <time dateTime={jsonLd.dateModified}>{jsonLd.dateModified}</time></p>
      </section>

      <section id="faq" className="page-section space-y-3">
        <h2 className="page-section-heading">6. よくある質問</h2>
        <dl className="space-y-4">
          {FAQS.map(({ q, a }) => (
            <div key={q} className="space-y-1.5">
              <dt className="font-bold">{q}</dt>
              <dd className="leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="records-related" className="page-section space-y-3">
        <h2 id="records-related" className="page-section-heading">関連する学習</h2>
        <ul className="space-y-2">
          <li><Link href="/curriculum/lecture-practice-8" className="ui-text-link">説明・同意と記録（頭痛症例の演習）</Link></li>
          <li><Link href="/clinical/symptoms/headache" className="ui-text-link">頭痛の問診・再評価（臨床演習ガイド）</Link></li>
          <li><Link href="/cases" className="ui-text-link">模擬症例で練習する</Link></li>
        </ul>
      </section>

      <ContentEndAd />
    </article>
  );
}
