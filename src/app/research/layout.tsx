import { RESEARCH_DESCRIPTION as description } from "@/data/researchData";
import { pageSocialMetadata } from "@/config/seo";
import type { Metadata } from "next";
import React from "react";
import "./research.css";

const title = "鍼灸の研究アーカイブ｜症状・ツボから論文の結果と限界を読む｜はり太郎";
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
