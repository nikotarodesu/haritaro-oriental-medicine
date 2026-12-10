import React from "react";
import "../learning-density.css";
import "../curriculum-density.css";
import "../reading-design.css";
import "../study-diagram.css";

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
