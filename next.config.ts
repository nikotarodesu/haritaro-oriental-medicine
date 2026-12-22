import type { NextConfig } from "next";
import { readingLectureMerges } from "./src/data/publicLectures/readingLectureMerges";
import { CONSOLIDATED_SYMPTOMS } from "./src/data/tsubo/atlas/traditionalSymptomIndex";

const nextConfig: NextConfig = {
  // セキュリティ向上と不要なHTTPレスポンスヘッダーの削減
  poweredByHeader: false,
  // 転送データ圧縮の最適化
  compress: true,
  // 次世代高圧縮画像フォーマット（AVIF / WebP）の自動配信（データ転送量20〜50%削減）
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // 本番環境における不要な console.log の自動除去（error, warnは維持）
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  async headers() {
    return [{ source: "/search", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] }];
  },
  // 恒久リダイレクト設定（旧URL・誤リンクの救済）
  async redirects() {
    return [
      { source: "/tools/:path*", destination: "/note", permanent: true },
      {
        source: "/review",
        destination: "/kokushi",
        permanent: true,
      },
      ...readingLectureMerges.map(([formerSlug, slug]) => ({
        source: `/learn/lectures/${formerSlug}`,
        destination: `/learn/lectures/${slug}`,
        permanent: true,
      })),
      // 1穴のみの症状ページは索引ページの節に統合したため、旧URLは該当の節へ転送する。
      ...CONSOLIDATED_SYMPTOMS.map(({ slug }) => ({
        source: `/tsubo/symptoms/${slug}`,
        destination: `/tsubo/symptoms#symptom-${slug}`,
        permanent: true,
      })),
      // 学習コースは廃止し、テーマが対応する読み物講義へ転送する。
      { source: "/learn/courses", destination: "/learn", permanent: true },
      ...[
        ["oriental-medicine-introduction", "/learn/lectures/getting-started"],
        ["yinyang-foundations", "/learn/lectures/yin-yang-basics"],
        ["five-elements-relations", "/learn/lectures/five-elements"],
        ["qi-blood-fluid", "/learn/lectures/qi-blood-fluids"],
        ["zangfu-foundations", "/learn/lectures/zangfu-basics"],
        ["life-functions-foundations", "/learn/lectures/body-functions"],
        ["meridians-foundations", "/learn/lectures/meridians-and-points"],
        ["pathomechanism-foundations", "/learn/lectures/pathomechanism-basics"],
        ["diagnosis-foundations", "/learn/lectures/assessment-basics"],
        ["treatment-foundations", "/learn/lectures/principles-and-goals"],
        ["clinical-process-foundations", "/clinical"],
      ].map(([slug, destination]) => ({
        source: `/learn/courses/${slug}`,
        destination,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
