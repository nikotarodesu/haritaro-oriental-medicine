import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, MapPin } from "lucide-react";
import ResourceDrawing from "@/components/home/ResourceDrawing";
import { ACUPOINT_LOOKUP } from "@/data/acupointLookup";
import { HomeResume, SoloCampaign } from "@/components/home/HomeShortcuts";
import HomeEntryNavigation from "@/components/home/HomeEntryNavigation";
import PlatformSearchForm from "@/components/search/PlatformSearchForm";
import PointPenPortrait from "@/components/tsubo/PointPenPortrait";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import { CASE_STUDY_DESCRIPTORS } from "@/data/cases/caseStudyCatalog";
import { getResearchArticlesNewestFirst } from "@/data/researchData";
import { readingUnits } from "@/data/publicLectures/readingUnits";
import { ACUPUNCTURE_GUIDE } from "@/config/acupunctureLearning";
import { collectionPageJsonLd, SITE_AUTHOR, SITE_NAME } from "@/config/seo";
import { PLATFORM_DESCRIPTION, SERIES } from "@/config/series";

const homeBrandHeading = `${SITE_NAME}の東洋医学`;

const POINTS = [
  { code: "li4", label: "合谷", reading: "ごうこく", view: "手の甲" },
  { code: "pc6", label: "内関", reading: "ないかん", view: "前腕" },
  { code: "st36", label: "足三里", reading: "あしさんり", view: "ひざからすね" },
  { code: "lr3", label: "太衝", reading: "たいしょう", view: "足の甲" },
] as const;

const modes = [
  { label: "調べる", icon: MapPin },
  { label: "学ぶ", icon: BookOpen },
  { label: "練習する", icon: ClipboardList },
];

function Portraits() {
  return (
    <div className="cover-portraits">
      <fieldset className="cover-picker">
        <legend className="sr-only">図で見るツボを選ぶ</legend>
        {POINTS.map(({ code, label }) => (
          <label key={code}>
            <input type="radio" className="sr-only" name="cover-point" value={code} defaultChecked={code === "li4"} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {POINTS.map(({ code, label, reading, view }) => {
        const point = ACUPOINT_LOOKUP.find(entry => entry.code === code.toUpperCase())!;
        return (
          <Link key={code} href={`/tsubo/${code}#acupoint-diagram`} prefetch={false}
            className="cover-portrait" data-point={code} aria-label={`${label}（${reading}）の位置を図鑑で見る`}>
            <span className="cover-art">
              <PointPenPortrait code={code} cover={code === "li4"} eager sizes="(max-width: 760px) 46vw, (max-width: 1180px) 25vw, 308px"
                alt={`${view}のペン画。朱の丸が${label}の位置です。`} />
            </span>
            <span className="cover-caption">
              <span className="cover-point-code"><i>{point.code}</i>{point.meridianShort}</span>
              <span className="cover-point-name"><strong>{label}</strong><small>{reading}</small></span>
              <span className="cover-location">{point.locationSimple}</span>
              <span className="cover-point-link">位置図を見る<ArrowRight size={17} aria-hidden="true" /></span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

const resources = [
  { art: "moxa", href: ACUPUNCTURE_GUIDE.href, label: ACUPUNCTURE_GUIDE.label, description: "鍼とお灸の基本を知る" },
  { art: "study", href: "/learn/essentials", label: "東洋医学の要点", description: "陰陽や経絡を図と例で学ぶ" },
  { art: "books", href: "/library", label: "文献ライブラリ", description: "古典や論文の出典をたどる" },
] as const;

export default function HomePage() {
  const firstCase = CASE_STUDY_DESCRIPTORS[0];
  const research = getResearchArticlesNewestFirst();
  return (
    <HomeEntryNavigation>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd("/", homeBrandHeading, PLATFORM_DESCRIPTION, "目的から探す", Object.values(SERIES), { author: { "@id": SITE_AUTHOR["@id"] } }) }} />
      <div className="cover-spread">
        <div className="platform-container cover">
          <div className="cover-copy">
            <h1 className="cover-site-heading">{homeBrandHeading}</h1>
            <p className="cover-tagline"><Link prefetch={false} href="/about#about-operator" aria-label="運営する鍼灸師のプロフィール">鍼灸師</Link>が解説する、361穴のツボ図鑑と全{readingUnits.length}講</p>
            <PlatformSearchForm label="ツボ・症状・東洋医学の用語を探す" labelHidden placeholder="合谷、肩こり、陰陽など" />
            <fieldset className="cover-modes">
              <legend className="sr-only">目的から探す</legend>
              {modes.map(({ label, icon: Icon }, i) => (
                <label key={label}>
                  <input className="sr-only" type="radio" name="cover-mode" value={label} defaultChecked={i === 0} />
                  <span><Icon size={18} aria-hidden="true" />{label}</span>
                </label>
              ))}
            </fieldset>
            <section className="cover-action cover-find" aria-labelledby="find-title">
              <h2 id="find-title">ツボを図で探す</h2>
              <Link prefetch={false} className="reading-start" href="/tsubo" data-analytics-action="home_atlas"><strong>ツボ図鑑へ</strong><span className="cover-method">人体図・経絡から選ぶ</span><ArrowRight aria-hidden="true" /></Link>
              <nav className="cover-examples" aria-label="ほかの調べ方">
                <Link prefetch={false} href="/symptoms">症状から探す<ArrowRight size={15} aria-hidden="true" /></Link>
                <Link prefetch={false} href="/tsubo/compare">ツボを比べる<ArrowRight size={15} aria-hidden="true" /></Link>
              </nav>
              <HomeResume />
            </section>
            <section className="cover-action cover-study" aria-labelledby="study-title">
              <h2 id="study-title">東洋医学を学ぶ</h2>
              <PublicReadingStart firstHref={readingUnits[0].href} className="reading-start" />
              <nav className="cover-examples" aria-label="講義を選ぶ">
                <a href="/learn#reading-topics" data-home-scroll-target="cover-contents" data-analytics-action="home_reading">全{readingUnits.length}講から選ぶ<ArrowRight size={15} aria-hidden="true" /></a>
                <Link prefetch={false} href="/glossary">用語を調べる<ArrowRight size={15} aria-hidden="true" /></Link>
              </nav>
            </section>
            <section className="cover-action cover-practice" aria-labelledby="practice-title">
              <h2 id="practice-title">症例で見立てを練習</h2>
              <Link prefetch={false} href={firstCase ? `/cases/${firstCase.id}` : "/clinical"} className="reading-start" data-analytics-action="home_clinical"><strong>頭痛の初級5問を解く</strong><ArrowRight aria-hidden="true" /></Link>
              <nav className="cover-examples" aria-label="ほかの練習を選ぶ">
                <Link prefetch={false} href="/clinical">臨床演習の一覧<ArrowRight size={15} aria-hidden="true" /></Link>
                <Link prefetch={false} href="/tsubo/practice">経穴の復習<ArrowRight size={15} aria-hidden="true" /></Link>
              </nav>
            </section>
          </div>
          <Portraits />
          <div className="cover-game">
            <Link prefetch={false} href="/clinical/simulation" className="cover-game-link">
              <span className="cover-game-copy">
                <strong>ゲームで問診を体験</strong>
                <span>架空の患者さんを診る臨床シミュレーション</span>
              </span>
              <Image
                src="/clinical-simulation/assets/home-clinic.webp"
                alt=""
                width={640}
                height={320}
                unoptimized
              />
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
          <section className="cover-chapters" aria-labelledby="cover-contents">
            <h2 id="cover-contents" tabIndex={-1}>講義の目次 <small>全{readingUnits.length}講</small></h2>
            <PublicLectureIndex series="reading" />
          </section>
        </div>
      </div>
      <SoloCampaign />
      <section className="platform-container home-research" aria-labelledby="new-studies">
        <div className="home-research-heading">
          <h2 id="new-studies">鍼灸研究の新着</h2>
          <Link href="/research" prefetch={false}>研究アーカイブ（{research.length}件）<ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <ul className="home-study-list">
          {research.slice(0, 3).map(article => (
            <li key={article.slug}>
              <Link href={`/research/${article.slug}`} prefetch={false}>
                <span className="home-study-meta">
                  <strong>{article.symptomTags.join("・")}</strong>
                  <time dateTime={article.publishedAt}>{article.publishedAt.replaceAll("-", ".")}</time>
                </span>
                <h3>{article.title}</h3>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <nav className="platform-series" aria-labelledby="platform-series-title">
        <div className="platform-container">
          <h2 id="platform-series-title">鍼灸をもっと知る</h2>
          <ul className="platform-series-grid">
            {resources.map(({ art, href, label, description }) => (
              <li key={href} className="platform-series-card">
                <Link prefetch={false} href={href} className="platform-series-action">
                  <ResourceDrawing kind={art} />
                  <div className="platform-series-copy">
                    <h3 className="platform-series-label">{label}</h3>
                    <p className="platform-series-description">{description}</p>
                  </div>
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-x-6 mt-3 text-sm">
            <Link prefetch={false} href="/editorial-policy" className="ui-text-link min-h-11">出典と確認方針</Link>
            <Link prefetch={false} href="/safety" className="ui-text-link min-h-11">受診の目安と安全性</Link>
            <Link prefetch={false} href="/note" className="ui-text-link min-h-11">はり太郎のnote記事を読む<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </nav>
    </HomeEntryNavigation>
  );
}
