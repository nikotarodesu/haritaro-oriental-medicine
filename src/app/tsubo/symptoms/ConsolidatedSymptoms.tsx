"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { ChevronRight } from "lucide-react";
import { groupSymptomDirectory } from "./directoryEntries";
import { URGENT_SYMPTOM_NOTES } from "@/data/tsubo/atlas/traditionalSymptomIndex";
import styles from "./symptom-atlas.module.css";

export type ConsolidatedSymptomEntry = {
  slug: string;
  label: string;
  point: {
    code: string;
    name: string;
    kana: string;
    meridian: string;
    bodyPart: string;
    location: string;
    href: string;
    source: { label: string; url: string };
  };
};

// 専用ページにあった受診を急ぐ症状の注意は、統合後も節の中に残す。文面は URGENT_SYMPTOM_NOTES で一元管理。

export default function ConsolidatedSymptoms({ symptoms }: { symptoms: readonly ConsolidatedSymptomEntry[] }) {
  useEffect(() => {
    function openLinkedSymptom() {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("symptom-")) return;
      const section = document.getElementById(id);
      if (section instanceof HTMLDetailsElement) {
        section.open = true;
        section.scrollIntoView({ block: "start" });
      }
    }
    openLinkedSymptom();
    window.addEventListener("hashchange", openLinkedSymptom);
    return () => window.removeEventListener("hashchange", openLinkedSymptom);
  }, []);

  const bySlug = useMemo(() => new Map(symptoms.map(symptom => [symptom.slug, symptom])), [symptoms]);
  const groups = useMemo(
    () => groupSymptomDirectory(symptoms.map(({ slug, label }) => ({ slug, label, href: `#symptom-${slug}`, count: 1 }))),
    [symptoms],
  );

  return (
    <section aria-labelledby="consolidated-symptoms-heading" className="space-y-4">
      <div>
        <h2 id="consolidated-symptoms-heading" className="atlas-section-title">記載が1穴のみの症状</h2>
        <p>伝統資料に1穴だけ記載のある症状です。症状名を開くと、該当するツボと出典をその場で確認できます。記載があることは、そのツボが症状に効くことを示すものではありません。</p>
      </div>
      {groups.map(({ label: groupLabel, entries }) => (
        <section key={groupLabel} aria-label={groupLabel} className="space-y-2">
          <h3>{groupLabel}</h3>
          {entries.map(entry => {
            const symptom = bySlug.get(entry.slug)!;
            const point = symptom.point;
            return (
              <details key={symptom.slug} id={`symptom-${symptom.slug}`} className="atlas-disclosure atlas-target">
                <summary>{symptom.label}<small>1穴</small></summary>
                {URGENT_SYMPTOM_NOTES[symptom.slug] && (
                  <aside className="atlas-caution-priority" aria-label="受診を急ぐ症状">
                    <p>{URGENT_SYMPTOM_NOTES[symptom.slug]}</p>
                    <a className="atlas-source-link" href="https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html">厚生労働省「こんな時は迷わず119へ」</a>
                  </aside>
                )}
                <ul className={styles.results} aria-label="該当するツボ" role="list">
                  <li className={styles.result}>
                    <Link href={point.href} prefetch={false} className={styles.point}>
                      <span>
                        <strong>{point.name}</strong> <small>{point.kana}・{point.code}・{point.meridian}</small>
                        <span className={styles.pointRegion}>{point.bodyPart}：{point.location}</span>
                      </span>
                      <ChevronRight size={17} aria-hidden="true" />
                    </Link>
                    <details className={styles.sourceDetails}>
                      <summary aria-label={`${point.name}の出典`}>出典</summary>
                      <a href={point.source.url} className={`atlas-source-link ${styles.source}`}>{point.source.label}</a>
                    </details>
                  </li>
                </ul>
              </details>
            );
          })}
        </section>
      ))}
    </section>
  );
}
