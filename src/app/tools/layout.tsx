import { pageSocialMetadata } from "@/config/seo";
import type { Metadata } from "next";
import React from "react";

const title = "鍼灸用品レビュー｜はり太郎の臨床演習";
const description = "臨床で実際に買って使った鍼灸の道具24点の記録です。製品の情報に加えて、使ってみて良かった点と気になった点、今も使っているかどうかを書いています。";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  ...pageSocialMetadata(title, description, "/tools"),
};

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
