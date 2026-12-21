import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, MapPin } from "lucide-react";
import ResourceDrawing from "@/components/home/ResourceDrawing";
import { ACUPOINT_LOOKUP } from "@/data/acupointLookup";
import HomeEntryNavigation from "@/components/home/HomeEntryNavigation";
import PlatformSearchForm from "@/components/search/PlatformSearchForm";
import PointPenPortrait from "@/components/tsubo/PointPenPortrait";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import { CASE_STUDY_DESCRIPTORS } from "@/data/cases/caseStudyCatalog";
import { readingUnits } from "@/data/publicLectures/readingUnits";
import { ACUPUNCTURE_GUIDE } from "@/config/acupunctureLearning";
import { collectionPageJsonLd, SITE_NAME } from "@/config/seo";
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
  { art: "study", href: "/research", label: "研究アーカイブ", description: "研究の結果と限界を読む" },
  { art: "books", href: "/library", label: "文献ライブラリ", description: "古典や論文の出典をたどる" },
] as const;

export default function HomePage() {
  const firstCase = CASE_STUDY_DESCRIPTORS[0];
  return (
    <HomeEntryNavigation>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd("/", homeBrandHeading, PLATFORM_DESCRIPTION, "目的から探す", Object.values(SERIES)) }} />
      <a
        href="https://camp-fire.jp/projects/1005798/view"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.35rem 0.9rem",
          padding: "0.55rem 1rem",
          backgroundColor: "#1f4d3a",
          color: "#ffffff",
          fontSize: "0.875rem",
          lineHeight: 1.5,
          textAlign: "center",
          textDecoration: "none",
        }}
      >
        <span>CAMPFIREで挑戦中｜一人院長のための電子カルテ「はり太郎SOLO」（2027/2/28まで）</span>
        <span style={{ textDecoration: "underline", textUnderlineOffset: "0.2em", fontWeight: 700 }}>プロジェクトを見る</span>
      </a>
      <div className="cover-spread">
        <div className="platform-container cover">
          <div className="cover-copy">
            <h1 className="sr-only md:not-sr-only cover-site-heading">{homeBrandHeading}</h1>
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
              <h2 id="find-title"><span className="cover-headline-compact">ツボを図で探す</span><span className="cover-headline-wide">ツボの位置を、<br />図で確かめる。</span></h2>
              <PlatformSearchForm label="ツボ・症状・東洋医学の用語を探す" placeholder="合谷、肩こり、陰陽など" />
              <div className="cover-direct">
                <Link className="cover-row" href="/tsubo" data-analytics-action="home_atlas">人体図から探す<ArrowRight aria-hidden="true" /></Link>
                <Link className="cover-row" href="/symptoms">症状から探す<ArrowRight aria-hidden="true" /></Link>
              </div>
            </section>
            <section className="cover-action cover-study" aria-labelledby="study-title">
              <h2 id="study-title"><span className="cover-headline-compact">東洋医学を学ぶ</span><span className="cover-headline-wide">東洋医学を、<br />基礎から学ぶ。</span></h2>
              <PublicReadingStart firstHref={readingUnits[0].href} className="reading-start" />
              <nav className="cover-examples" aria-label="講義を選ぶ">
                <a href="/learn#reading-topics" data-home-scroll-target="cover-contents" data-analytics-action="home_reading">全{readingUnits.length}講から選ぶ<ArrowRight size={15} aria-hidden="true" /></a>
              </nav>
            </section>
            <section className="cover-action cover-practice" aria-labelledby="practice-title">
              <h2 id="practice-title"><span className="cover-headline-compact">症例で見立てを練習</span><span className="cover-headline-wide">症例をもとに、<br />見立てを練習。</span></h2>
              <Link href={firstCase ? `/cases/${firstCase.id}` : "/clinical"} className="reading-start" data-analytics-action="home_clinical"><strong>症例を1つ解く</strong><ArrowRight aria-hidden="true" /></Link>
              <nav className="cover-examples" aria-label="ほかの練習を選ぶ">
                <Link href="/learn/review">確認問題・復習</Link>
                <Link href="/clinical">臨床演習の一覧</Link>
                <Link href="/learn#mini-case-topics">ミニケースを読む</Link>
              </nav>
            </section>
          </div>
          <Portraits />
          <div className="cover-game">
            <Link href="/clinical/simulation" className="cover-game-link">
              <Image
                src="/clinical-simulation/assets/home-clinic.webp"
                alt=""
                width={640}
                height={320}
                unoptimized
              />
              <span className="cover-game-copy">
                <strong>ゲームで練習</strong>
                <span>架空の患者さんを診る臨床シミュレーション</span>
              </span>
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
          <section className="cover-chapters" aria-labelledby="cover-contents">
            <h2 id="cover-contents" tabIndex={-1}>講義の目次 <small>全{readingUnits.length}講</small></h2>
            <PublicLectureIndex series="reading" />
          </section>
        </div>
      </div>
      <nav className="platform-series" aria-labelledby="platform-series-title">
        <div className="platform-container">
          <h2 id="platform-series-title">鍼灸をもっと知る</h2>
          <ul className="platform-series-grid">
            {resources.map(({ art, href, label, description }) => (
              <li key={href} className="platform-series-card">
                <Link href={href} className="platform-series-action">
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
        </div>
      </nav>
    </HomeEntryNavigation>
  );
}
