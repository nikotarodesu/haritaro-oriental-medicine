import { SITE_NAME } from "./brand";
import { SERIES } from "./series";

export { SITE_NAME } from "./brand";
export const SITE_ORIGIN = "https://www.haritaro.jp";
export const SITE_AUTHOR = {
  "@type": "Person",
  "@id": SITE_ORIGIN + "/about#about-operator",
  name: SITE_NAME,
  url: SITE_ORIGIN + "/about#about-operator",
  jobTitle: "鍼灸師・鍼灸院院長",
  // /about 本文（2017年にはり師・きゅう師免許を取得）と一致させる。
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      name: "はり師免許",
      credentialCategory: "license",
      dateCreated: "2017",
      recognizedBy: { "@type": "Organization", name: "厚生労働省" },
    },
    {
      "@type": "EducationalOccupationalCredential",
      name: "きゅう師免許",
      credentialCategory: "license",
      dateCreated: "2017",
      recognizedBy: { "@type": "Organization", name: "厚生労働省" },
    },
  ],
  // ブランド公式と確認できたプロフィールのみを載せる。
  sameAs: ["https://note.com/hari_taro"],
} as const;
export const HOME_HEADING = "東洋医学を学ぶ";
export const SITE_SECTIONS_LABEL = "ツボ図鑑・東洋医学の講義・臨床演習";
export const SITE_TITLE = seriesPageTitle(`${HOME_HEADING}｜ツボ図鑑・講義・臨床演習`, "reading");
export const SHARED_OG_IMAGES = [{
  url: SITE_ORIGIN + "/og-image.png?v=20261120",
  width: 1200,
  height: 630,
  alt: SITE_TITLE,
}];

export function seriesPageTitle(title: string, series: keyof typeof SERIES) {
  return `${title}｜${SERIES[series].name}`;
}

export function acupointPageTitle(point: { name: string; kana: string; code: string }) {
  return `${point.name}（${point.kana}・${point.code}）の場所と注意点｜はり太郎のツボ図鑑`;
}

export type OgImageKind = "symptom" | "article" | "lecture";

// ページ種別ごとの OG 画像（文字なし・既存 og-image.png と同じ体裁の静的画像）。
export const OG_IMAGE_VARIANTS: Record<OgImageKind, { url: string; width: number; height: number; alt: string }> = {
  symptom: { url: SITE_ORIGIN + "/og-image-symptom.png", width: 1200, height: 630, alt: "症状別ガイド｜はり太郎" },
  article: { url: SITE_ORIGIN + "/og-image-article.png", width: 1200, height: 630, alt: "東洋医学の図解記事｜はり太郎" },
  lecture: { url: SITE_ORIGIN + "/og-image-lecture.png", width: 1200, height: 630, alt: "東洋医学の講義｜はり太郎" },
};

export function pageSocialMetadata(title: string, description: string, path: string, imageKind?: OgImageKind) {
  const images = imageKind ? [OG_IMAGE_VARIANTS[imageKind]] : SHARED_OG_IMAGES;
  return {
    openGraph: { title, description, siteName: SITE_NAME, url: SITE_ORIGIN + path, images },
    twitter: { card: 'summary_large_image' as const, title, description, images: images.map(image => image.url) },
  };
}

export function collectionPageJsonLd(
  path: string,
  name: string,
  description: string,
  listName: string,
  entries: readonly { href: string; name: string }[],
) {
  const url = new URL(path, SITE_ORIGIN).href;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": url,
    url,
    name,
    description,
    inLanguage: "ja",
    isPartOf: { "@id": SITE_ORIGIN + "/#website" },
    mainEntity: {
      "@type": "ItemList",
      name: listName,
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: entry.name,
        url: new URL(entry.href, SITE_ORIGIN).href,
      })),
    },
  }).replace(/</g, "\\u003c");
}
