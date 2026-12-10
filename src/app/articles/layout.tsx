import { pageSocialMetadata, seriesPageTitle } from "@/config/seo";
import { Metadata } from "next";
import React from "react";
import "../article-covers.css";
import "../reference-density.css";
import "../reading-design.css";
import "../acupuncture-shared.css";

const title = seriesPageTitle("東洋医学の図解記事｜陰陽五行・気血津液・経絡・四診", "reading");
const description = "陰陽五行、気・血・津液、経絡・経穴、脈診・舌診を図で学べます。古典ではどう説明されているのか、研究では誰を対象に何を測ったのかを、記事ごとに出典とともに紹介します。";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/articles",
  },
  ...pageSocialMetadata(title, description, "/articles"),
};

export default function ArticlesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
