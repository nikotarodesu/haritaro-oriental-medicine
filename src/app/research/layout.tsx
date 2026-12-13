import { pageSocialMetadata } from "@/config/seo";
import type { Metadata } from "next";
import React from "react";
import "./research.css";

const title = "研究アーカイブ｜はり太郎の東洋医学";
const description = "鍼灸に関する新しい研究を1本ずつ紹介する記録です。どんな研究か、結果、そして盲検や人数といった研究の限界までをセットで書いています。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/research" },
  ...pageSocialMetadata(title, description, "/research"),
};

export default function ResearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
