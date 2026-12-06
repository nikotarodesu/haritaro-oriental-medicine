import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HomeEntryNavigation from "@/components/home/HomeEntryNavigation";
import PlatformSearchForm from "@/components/search/PlatformSearchForm";
import PointPenPortrait from "@/components/tsubo/PointPenPortrait";
import { ACUPUNCTURE_GUIDE } from "@/config/acupunctureLearning";
import { collectionPageJsonLd, HOME_HEADING } from "@/config/seo";
import { PLATFORM_DESCRIPTION, SERIES } from "@/config/series";
import { POINT_LOCATION_LABELS } from "@/data/tsubo/pointLocationLabels";

const SERIES_ENTRIES = Object.values(SERIES);
const SERIES_ACTIONS = {
  "/tsubo": { label: "ツボを調べる", description: "位置と目印を図で見る", analytics: "home_atlas" },
  "/learn": { label: "講義を読む", description: "陰陽や経絡を図で学ぶ", analytics: "home_reading" },
  "/clinical": { label: "症例で練習する", description: "訴えと所見から見立てる", analytics: "home_clinical" },
} satisfies Record<(typeof SERIES_ENTRIES)[number]["href"], {
  label: string; description: string; analytics: string;
}>;
const POINTS = [
  { code: "st36", label: "足三里", reading: "あしさんり" },
  { code: "pc6", label: "内関", reading: "ないかん" },
  { code: "lr3", label: "太衝", reading: "たいしょう" },
] as const;

export default function HomePage() {
  return (
    <HomeEntryNavigation>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collectionPageJsonLd("/", HOME_HEADING, PLATFORM_DESCRIPTION, "目的から探す", SERIES_ENTRIES) }} />
      <section className="platform-container platform-hero-grid" aria-labelledby="platform-title">
        <h1 id="platform-title" className="platform-title"><span>東洋医学を、</span><span>図から学ぶ。</span></h1>
        <Link href="/tsubo/li4#acupoint-diagram" className="platform-feature" aria-labelledby="platform-feature-name platform-feature-action">
          <span className="platform-feature-art">
            <PointPenPortrait code="li4" className="platform-hand-art" cover
              sizes="(max-width: 360px) 96px, (width < 44rem) clamp(102px, 29vw, 130px), (max-height: 52rem) min(23vw, 208px), min(23vw, 283px)"
              alt="右手の甲。人差し指につながる骨の中央から少し親指側にある合谷を朱の点で示しています。" />
          </span>
          <span className="platform-feature-label">
            <span className="platform-feature-code">LI4</span>
            <strong id="platform-feature-name" className="platform-feature-name">合谷</strong>
            <span className="platform-feature-reading">ごうこく</span>
          </span>
          <span className="platform-feature-caption">
            <span>{POINT_LOCATION_LABELS.li4[0]}</span>
            <span id="platform-feature-action" className="platform-feature-link">位置図を見る <ArrowRight aria-hidden="true" /></span>
          </span>
        </Link>
        <div className="platform-hero-tools">
          <p className="platform-catchcopy">ツボのぜんぶが、ここにある。</p>
          <p className="platform-intro-text">全361穴の図鑑・講義・模擬症例</p>
          <p className="platform-intro-text">はり太郎は、鍼灸師が運営する東洋医学の学習サイトです。ツボ図鑑で経穴の場所を図で確認し、講義で陰陽や経絡の考え方を学び、臨床演習では模擬症例で見立てを練習できます。症状が気になるときは、受診の目安を案内する症状別ガイドからも探せます。</p>
          <PlatformSearchForm placeholder="合谷、肩こり、陰陽" />
          <nav className="platform-symptom-chips" aria-label="症状から探す">
            <span className="platform-symptom-label">症状から探す</span>
            {[
              { href: "/symptoms/headache-stiff-neck", label: "頭痛・首肩こり" },
              { href: "/symptoms/lower-back-pain-sciatica", label: "腰痛" },
              { href: "/symptoms/stress-insomnia", label: "不眠・ストレス" },
              { href: "/symptoms/stomach-fatigue", label: "胃の疲れ" },
              { href: "/symptoms/dizziness-tinnitus", label: "めまい・耳鳴り" },
              { href: "/symptoms/knee-joint-pain", label: "膝の痛み" },
              { href: "/symptoms/menstrual-pain-chill", label: "生理痛・冷え" },
              { href: "/symptoms/constipation-ibs", label: "便秘・お腹の張り" },
            ].map(({ href, label }) => (
              <Link key={href} href={href} className="platform-symptom-chip">{label}</Link>
            ))}
          </nav>
          <Link href="/symptoms" className="platform-general-guide">
            <span className="platform-general-label">一般向け</span>
            <span>症状から受診の目安を探す</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/diagnosis" className="platform-general-guide">
            <span className="platform-general-label">学習用</span>
            <span>気血水の体質チェック（12の質問）</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <nav className="platform-series" aria-labelledby="platform-series-title">
        <div className="platform-container">
          <h2 id="platform-series-title">目的から探す</h2>
          <ul className="platform-series-grid">
            {SERIES_ENTRIES.map(({ href }) => {
              const { label, description, analytics } = SERIES_ACTIONS[href];
              return (
                <li key={href} className="platform-series-card">
                  <Link href={href} className="platform-series-action" data-analytics-action={analytics} aria-labelledby={analytics + "-title"} aria-describedby={analytics + "-description"}>
                    <div className="platform-series-copy">
                      <h3 id={analytics + "-title"} className="platform-series-label">{label}</h3>
                      <p id={analytics + "-description"} className="platform-series-description">{description}</p>
                    </div>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <section className="platform-container platform-index" aria-labelledby="platform-index-title">
        <div className="platform-index-heading">
          <h2 id="platform-index-title">身近なツボを図で見る</h2>
          <Link href={ACUPUNCTURE_GUIDE.href} className="ui-text-link">{ACUPUNCTURE_GUIDE.label}</Link>
        </div>
        <ul>
          {POINTS.map(point => (
            <li key={point.code}>
              <Link href={`/tsubo/${point.code}`}>
                <PointPenPortrait code={point.code} className="platform-point-art" sizes="(min-width: 704px) 96px, 72px" />
                <span className="platform-point-copy">
                  <span className="platform-point-title"><strong>{point.label}</strong><span>{point.reading}</span></span>
                  <span className="platform-point-meta">{POINT_LOCATION_LABELS[point.code][0]}<small>{point.code.toUpperCase()}</small></span>
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </HomeEntryNavigation>
  );
}
