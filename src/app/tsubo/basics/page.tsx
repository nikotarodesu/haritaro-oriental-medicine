import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, GitFork, Layers, Ruler, ScanSearch } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
import { getAcupointByCode } from "@/data/tsubo";
import { ATLAS_COMPARISON_GUIDES } from "@/data/tsubo/atlas/nearbyComparisonGuides";
import { KEY_POINT_TYPES_GUIDE } from "@/data/tsubo/keyPointTypes";
import { TSUBO_SYMPTOM_INDEX_PATH, TSUBO_SYMPTOM_INDEX_TITLE } from "@/data/tsubo/atlas/traditionalSymptomIndex";

const path = "/tsubo/basics";
const title = seriesPageTitle("ツボ図鑑の読み方｜寸の測り方・要穴・症状別索引", "dictionary");
const description = "ツボ図鑑の読み方の入口です。寸の測り方（骨度法・指寸）、要穴の分類、症状別索引、近いツボの比べ方への案内をまとめています。";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata(title, description, path),
  alternates: { canonical: path },
};

const GUIDES = [
  {
    icon: Ruler,
    href: "/tsubo/basics/bone-cun",
    title: "寸の測り方",
    description: "骨度法・指寸・指幅など、ツボの位置を示す「寸」の測り方を図で解説します。",
  },
  {
    icon: Layers,
    href: KEY_POINT_TYPES_GUIDE,
    title: "要穴の分類",
    description: "五輸穴・原穴など、経穴を役割で分ける伝統的な分類の読み方です。",
  },
  {
    icon: BookOpen,
    href: TSUBO_SYMPTOM_INDEX_PATH,
    title: TSUBO_SYMPTOM_INDEX_TITLE,
    description: "症状に関わるツボを、伝統資料の記載と出典から探せます。",
  },
  {
    icon: ScanSearch,
    href: "/tsubo/compare",
    title: "ツボを比べる",
    description: "近い場所にあるツボ同士の位置の違いを見比べられます。",
  },
  {
    icon: GitFork,
    href: "/tsubo/pairs#classical-texts",
    title: "伝統的な配穴例",
    description: "古典に出てくるツボの組み合わせと、その出典を読めます。",
  },
] as const;

const drills = [
  ["肩", "肩の前と後ろ、どちらのくぼみ？", "li15", "te14"],
  ["ひじと前腕", "ひじのしわから手首側へたどると？", "li11", "li10"],
  ["ひざ", "ひざのお皿の内側と外側で、何を目印にする？", "sp10", "st34"],
  ["股関節", "太ももの外側の骨から、どの線をたどる？", "gb29", "gb30"],
] as const;

export default function TsuboBasicsPage() {
  return (
    <div className="page-layout page-layout--reading space-y-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd(
        path, "ツボ図鑑の読み方", description, "図鑑のガイド",
        GUIDES.map(guide => ({ name: guide.title, href: guide.href })),
      ) }} />
      <PageBreadcrumb items={[{ href: "/tsubo", name: "ツボ図鑑" }, { href: path, name: "図鑑の読み方" }]} />
      <PageIntro title="ツボ図鑑の読み方" description="図鑑の各ページに出てくる測り方・分類・比べ方の入口をまとめました。" art="points" compact />
      <ul className="page-link-grid">
        {GUIDES.map(guide => (
          <li key={guide.href}>
            <Link href={guide.href} className="page-link-card">
              <span className="page-link-icon"><guide.icon aria-hidden="true" strokeWidth={1.5} /></span>
              <div className="flex-1">
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
              </div>
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <section id="landmark-practice" className="scroll-mt-28 space-y-3">
        <h2 className="page-section-heading">図で見分ける練習</h2>
        <p>まず一方の位置図を開き、目印になる骨やしわを探します。次に、もう一方との違いを自分の言葉で説明してみましょう。</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {drills.map(([area, question, a, b]) => (
            <li key={area} className="rounded-xl border border-frame bg-panel p-4">
              <h3 className="font-semibold">{area}</h3>
              <p className="text-sm">{question}</p>
              <div className="flex flex-wrap gap-x-3 text-sm">
                {[a, b].map(code => <Link className="ui-text-link inline-flex min-h-11 items-center" prefetch={false}
                  href={`/tsubo/${code}#acupoint-location`} key={code}>{getAcupointByCode(code)?.name}（{code.toUpperCase()}）</Link>)}
              </div>
              <Link className="ui-text-link inline-flex min-h-11 items-center" prefetch={false}
                href={`/tsubo/compare?a=${a}&b=${b}`}>2穴を並べて見る</Link>
            </li>
          ))}
        </ul>
        <h3 className="font-semibold">印刷して使える復習シート</h3>
        <p className="text-sm">各比較図の「復習シートを印刷・出典をコピー」を開くと、目印を書き込めるシートを印刷できます。</p>
        <ul className="grid gap-x-4 sm:grid-cols-2">
          {ATLAS_COMPARISON_GUIDES.map(guide => <li key={guide.id}>
            <Link href={guide.href} prefetch={false} className="ui-text-link inline-flex min-h-11 items-center">{guide.title}</Link>
          </li>)}
        </ul>
      </section>
      <p><Link href="/tsubo" className="ui-text-link">ツボ図鑑トップへ戻る</Link></p>
    </div>
  );
}
