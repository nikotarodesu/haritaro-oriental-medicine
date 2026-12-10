import React from "react";
import "../clinical-notes.css";
import "../clinical-exercises.css";
import "../clinical-home-refinement.css";
import "../reading-design.css";

export default function ClinicalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
