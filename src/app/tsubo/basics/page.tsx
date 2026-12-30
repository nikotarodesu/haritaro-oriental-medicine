import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, GitFork, Layers, Ruler, ScanSearch } from "lucide-react";
import PageIntro from "@/components/design/PageIntro";
import { collectionPageJsonLd, pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import PageBreadcrumb from "@/components/design/PageBreadcrumb";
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
      <p><Link href="/tsubo" className="ui-text-link">ツボ図鑑トップへ戻る</Link></p>
    </div>
  );
}
