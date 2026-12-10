import { pageSocialMetadata } from "@/config/seo";
import type { Metadata } from "next";
import React from "react";
import "../clinical-exercises.css";
import "../exercises-refinement.css";
import "../reading-design.css";

const title = "模擬症例｜はり太郎の臨床演習";
const description = "架空の症例で、鍼灸の臨床推論を練習。主訴・経過・四診の所見を読み、弁証・治法・配穴を考え、解答例で判断の根拠を確認できます。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cases" },
  ...pageSocialMetadata(title, description, "/cases"),
};

export default function CasesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
