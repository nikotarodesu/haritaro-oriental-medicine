import { pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import type { Metadata } from "next";
import PracticeClient from "./PracticeClient";

const title = seriesPageTitle("ツボの復習｜経脈別・テーマ別の小テスト", "dictionary");
const description = "ツボの位置、五輸穴、伝統的な組み合わせを小テストで復習できます。経脈や体の部位で出題範囲を選び、間違えた問題を見直せます。";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/tsubo/practice",
  },
  ...pageSocialMetadata(title, description, "/tsubo/practice"),
};

export default function PracticePage() {
  return (
    <div className="min-h-screen">
      {/* 検索エンジン・アクセシビリティ用 静的SSRヘッダー */}
      <div className="sr-only">
        <h1>ツボの復習</h1>
        <p>{description}</p>
      </div>
      <PracticeClient />
    </div>
  );
}
