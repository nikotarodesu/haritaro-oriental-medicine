import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomeEntryNavigation from "@/components/home/HomeEntryNavigation";
import PlatformSearchForm from "@/components/search/PlatformSearchForm";
import PointPenPortrait from "@/components/tsubo/PointPenPortrait";
import PublicLectureIndex from "@/components/curriculum/PublicLectureIndex";
import PublicReadingStart from "@/components/curriculum/PublicReadingStart";
import { COURSE_MINI_CASES } from "@/data/courseMiniCases";
import { readingUnits } from "@/data/publicLectures/readingUnits";
import { ACUPUNCTURE_GUIDE } from "@/config/acupunctureLearning";
import { collectionPageJsonLd, HOME_HEADING } from "@/config/seo";
import { PLATFORM_DESCRIPTION, SERIES } from "@/config/series";

const POINTS = [
  { code: "li4", label: "合谷", reading: "ごうこく", view: "手の甲" },
  { code: "pc6", label: "内関", reading: "ないかん", view: "前腕" },
  { code: "st36", label: "足三里", reading: "あしさんり", view: "ひざからすね" },
  { code: "lr3", label: "太衝", reading: "たいしょう", view: "足の甲" },
] as const;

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
      <svg className="cover-engraving" viewBox="0 0 320 320" aria-hidden="true" fill="none" strokeLinecap="round">
        <circle cx="160" cy="160" r="152" fill="var(--cover-disc)" />
        <g stroke="currentColor">
          <path className="art-ink" pathLength="1" d="M19 195A146 146 0 0 1 181 16M303 186a145 145 0 0 1-161 119" opacity=".38" />
          <path d="M40 94q31-57 97-72M288 223q-21 51-90 72" opacity=".28" />
          <path d="M207 78h101m-58-9h28a5 5 0 1 0-5-5m-5 23h44M5 225h84m-66 7h33a5 5 0 1 1-4 6m-38-21h25" stroke="var(--cover-rust)" opacity=".55" />
          <g opacity=".64">
            <path d="M12 200Q24 155 62 121Q75 111 81 84M32 155Q37 134 31 116M46 138Q64 134 81 115M22 175Q43 170 62 151" />
            <path fill="currentColor" stroke="none" d="M33 130Q14 114 25 86Q34 102 33 130ZM34 140Q33 116 56 96Q49 127 34 140ZM22 174Q2 159 5 127Q19 142 22 174ZM33 170Q44 153 81 149Q59 165 33 170ZM60 131Q78 116 99 118Q79 131 60 131ZM75 102Q75 74 95 58Q90 87 75 102ZM58 125Q56 102 68 86Q69 109 58 125Z" />
          </g>
          <path d="M212 251q23 2 46-13t46 0m-79 18q21-2 36-13t40 0m-54 11q30-19 45-8m-27 5h18m-62 11h49" opacity=".45" />
        </g>
      </svg>
      {POINTS.map(({ code, label, reading, view }) => (
        <Link key={code} href={`/tsubo/${code}#acupoint-diagram`} prefetch={false}
          className="cover-portrait" data-point={code} aria-label={`${label}（${reading}）の位置を図鑑で見る`}>
          <span className="cover-art">
            <PointPenPortrait code={code} cover={code === "li4"} sizes="(max-width: 740px) 48vw, 300px"
              alt={`${view}のペン画。朱の丸が${label}の位置です。`} />
          </span>
          <span className="cover-caption">
            <i>{code.toUpperCase()}</i>
            <strong>{label}</strong>
            <small>{reading}</small>
            <span>図鑑へ<ArrowRight size={16} aria-hidden="true" /></span>
          </span>
        </Link>
      ))}
    </div>
  );
}

const resources = [
  { href: ACUPUNCTURE_GUIDE.href, label: ACUPUNCTURE_GUIDE.label, description: "鍼とお灸の基本を知る" },
  { href: "/research", label: "研究アーカイブ", description: "研究の結果と限界を読む" },
  { href: "/library", label: "文献ライブラリ", description: "古典や論文の出典をたどる" },
];

export default function HomePage() {
  const example = COURSE_MINI_CASES.intro;
  return (
    <HomeEntryNavigation>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd("/", HOME_HEADING, PLATFORM_DESCRIPTION, "目的から探す", Object.values(SERIES)) }} />
      <h1 className="sr-only">{HOME_HEADING}</h1>
      <div className="platform-container cover">
        <fieldset className="cover-modes">
          <legend className="sr-only">目的から探す</legend>
          {["調べる", "学ぶ", "練習する"].map((label, i) => (
            <label key={label}>
              <input className="sr-only" type="radio" name="cover-mode" value={label} defaultChecked={i === 0} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <section className="cover-action cover-find" aria-labelledby="find-title">
          <h2 id="find-title">ツボの位置を、<br />図で確かめる。</h2>
          <PlatformSearchForm placeholder="合谷、肩こり、陰陽など" />
          <Link className="cover-row" href="/tsubo" data-analytics-action="home_atlas">人体図から探す<ArrowRight aria-hidden="true" /></Link>
          <Link className="cover-row" href="/symptoms">症状から受診の目安を見る<ArrowRight aria-hidden="true" /></Link>
          <nav className="cover-examples" aria-label="気になる症状から探す">
            <Link href="/symptoms/headache-stiff-neck">頭痛・首肩こり</Link>
            <Link href="/symptoms/lower-back-pain-sciatica">腰痛</Link>
            <Link href="/symptoms/stress-insomnia">不眠・ストレス</Link>
          </nav>
        </section>
        <section className="cover-action cover-study" aria-labelledby="study-title">
          <h2 id="study-title">東洋医学を、<br />基礎から学ぶ。</h2>
          <PublicReadingStart firstHref={readingUnits[0].href} className="reading-start" />
          <Link className="cover-row" href="/learn" data-analytics-action="home_reading">講義・演習・ミニケースの一覧<ArrowRight aria-hidden="true" /></Link>
          <Link className="cover-row" href="/learn/essentials">図で要点を振り返る<ArrowRight aria-hidden="true" /></Link>
        </section>
        <section className="cover-action cover-practice" aria-labelledby="practice-title">
          <h2 id="practice-title">症例をもとに、<br />見立てを練習。</h2>
          <Link href="/clinical" className="reading-start" data-analytics-action="home_clinical"><strong>臨床演習を始める</strong><ArrowRight aria-hidden="true" /></Link>
          <Link className="cover-row" href="/cases#case-catalog">模擬症例を選ぶ<ArrowRight aria-hidden="true" /></Link>
          <Link className="cover-row" href="/tsubo/practice">ツボの位置を復習する<ArrowRight aria-hidden="true" /></Link>
        </section>
        <Portraits />
        <section className="cover-case" aria-labelledby="case-title">
          <p>ミニケース</p>
          <h2 id="case-title">{example.title}</h2>
          <p>{example.presentation}</p>
          <p><strong>{example.question}</strong></p>
          <details>
            <summary>解答例を読む</summary>
            <p>{example.answer}</p>
          </details>
          <Link className="cover-row" href="/learn#mini-case-topics">ほかのミニケースを選ぶ<ArrowRight aria-hidden="true" /></Link>
        </section>
        <section className="cover-chapters" aria-labelledby="cover-contents">
          <h2 id="cover-contents">講義の目次 <small>全{readingUnits.length}講</small></h2>
          <PublicLectureIndex series="reading" />
        </section>
      </div>
      <nav className="platform-series" aria-labelledby="platform-series-title">
        <div className="platform-container">
          <h2 id="platform-series-title">もう少し詳しく読む</h2>
          <ul className="platform-series-grid">
            {resources.map(({ href, label, description }) => (
              <li key={href} className="platform-series-card">
                <Link href={href} className="platform-series-action">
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
