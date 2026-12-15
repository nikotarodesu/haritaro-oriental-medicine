import { SITE_NAME } from "./brand";
import { SERIES } from "./series";

export { SITE_NAME } from "./brand";
export const SITE_ORIGIN = "https://www.haritaro.jp";
export const SITE_AUTHOR_PROFILE_PATH = "/about";
export const SITE_AUTHOR = {
  "@type": "Person",
  "@id": SITE_ORIGIN + SITE_AUTHOR_PROFILE_PATH + "#about-operator",
  name: SITE_NAME,
  url: SITE_ORIGIN + SITE_AUTHOR_PROFILE_PATH,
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
  sameAs: ["https://note.com/hari_taro", "https://www.instagram.com/haritaro.jp"],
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

// 種別別 OG 画像は静的ファイルではなく、各セグメントの opengraph-image.tsx
// （src/lib/ogImage.tsx の ImageResponse 生成）が担う。
// useGeneratedImage=true のページでは、規約ルートが og:image / twitter:image を
// 自動付与するため、ここでは images を指定しない（二重指定・旧 PNG 参照の回避）。
export function pageSocialMetadata(title: string, description: string, path: string, useGeneratedImage = false) {
  if (useGeneratedImage) {
    return {
      openGraph: { title, description, siteName: SITE_NAME, url: SITE_ORIGIN + path },
      twitter: { card: 'summary_large_image' as const, title, description },
    };
  }
  const images = SHARED_OG_IMAGES;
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
  options?: { author?: unknown; dateModified?: string; citations?: readonly { name: string; url: string }[] },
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
    ...(options?.author ? { author: options.author } : {}),
    ...(options?.dateModified ? { dateModified: options.dateModified } : {}),
    ...(options?.citations?.length ? {
      citation: options.citations.map(({ name, url }) => ({ "@type": "CreativeWork", name, url })),
    } : {}),
    isPartOf: { "@id": SITE_ORIGIN + "/#website" },
    mainEntity: {
      "@type": "ItemList",
      name: listName,
      numberOfItems: entries.length,
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: entry.name,
        url: new URL(entry.href, SITE_ORIGIN).href,
      })),
    },
  }).replace(/</g, "\\u003c");
}
