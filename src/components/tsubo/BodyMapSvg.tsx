"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { BodyPart } from "@/data/tsubo/types";
import type { AtlasBodyMapView } from "@/utils/atlasDictionaryPosition";
import { bodyPlateRegions } from "./bodyPlateRegions";

const trunk = { front: "胸・腹", back: "背中・腰" } as const;
export type BodyMapChoice = {
  id: string;
  name: BodyPart;
  count: number;
  examples: { slug: string; name: string; kana: string; code: string; art: ReactNode }[];
};

export default function BodyMapSvg({ choices, selectedBodyPart, showCounts, emptyResults, onSelectBodyPart, view, onViewChange }: {
  choices: BodyMapChoice[];
  selectedBodyPart: string;
  view: AtlasBodyMapView;
  onViewChange: (view: AtlasBodyMapView) => void;
  showCounts: boolean;
  emptyResults?: ReactNode;
  onSelectBodyPart: (part: string) => void;
}) {
  const results = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState("");
  const visibleView = selectedBodyPart === trunk.back ? "back" : selectedBodyPart === trunk.front ? "front" : view;
  const visibleTrunk = trunk[visibleView];

  function selectRegion(name: string) {
    onViewChange(name === trunk.back ? "back" : name === trunk.front ? "front" : visibleView);
    setNotice("");
    onSelectBodyPart(name);
    requestAnimationFrame(() => {
      const element = results.current;
      if (element && element.getBoundingClientRect().bottom > window.innerHeight - 80) {
        element.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function changeView(next: AtlasBodyMapView) {
    onViewChange(next);
    if (selectedBodyPart === visibleTrunk && selectedBodyPart !== trunk[next]) {
      onSelectBodyPart("すべて");
      setNotice(`「${selectedBodyPart}」の絞り込みを解除しました。`);
    } else {
      setNotice("");
    }
  }

  const selected = choices.find(region => region.name === selectedBodyPart);
  const shapes = bodyPlateRegions[visibleView];
  const zones: readonly [BodyPart, string][] = [
    ["頭部・顔面", shapes.head], ["首・肩", shapes.shoulders], [visibleTrunk, shapes.trunk],
    ["手・腕", shapes.arms], ["足・脚", shapes.legs],
  ];
  return (
    <div className="tsubo-body-map">
      <div className="tsubo-map-header">
        <h2>人体図で部位を選ぶ</h2>
        <div role="group" aria-label="図の向き" className="tsubo-map-views">
          <button type="button" aria-pressed={visibleView === "front"} onClick={() => changeView("front")}>前から</button>
          <button type="button" aria-pressed={visibleView === "back"} onClick={() => changeView("back")}>後ろから</button>
        </div>
      </div>
      <p role="status" className={notice ? "tsubo-map-notice" : "sr-only"}>
        {notice || (selected && !emptyResults ? `${selected.name}を選択。代表的なツボ2穴と、全${selected.count}穴の一覧を表示できます。` : "")}
      </p>
      <div className="tsubo-map-picker">
        <div className="tsubo-map-plate">
          <svg viewBox="0 0 192 288" className="tsubo-map-figure" data-view={visibleView} aria-hidden="true" focusable="false">
            <image href={`/illustrations/body-${visibleView}-ink.webp`} width="192" height="288" pointerEvents="none" />
            {zones.map(([name, outline]) => (
              <g key={name} data-region={name} data-selected={selectedBodyPart === name} onClick={() => selectRegion(name)}>
                <path d={outline} fillRule="evenodd" />
              </g>
            ))}
          </svg>
        </div>
        <div className="tsubo-map-regions" role="group" aria-label="部位を選ぶ">
          {choices.map(({ id, name, count }) => (
            <button key={id} type="button" aria-pressed={selectedBodyPart === name} className="tsubo-map-choice"
              onClick={() => {
                if (selectedBodyPart !== name) return selectRegion(name);
                onViewChange(visibleView);
                setNotice("");
                onSelectBodyPart("すべて");
              }}>
              <span>{name}</span>{showCounts && <small>{count}穴</small>}
            </button>
          ))}
        </div>
        {emptyResults ? (
          <section ref={results} className="tsubo-map-examples">{emptyResults}</section>
        ) : selected && (
          <nav ref={results} className="tsubo-map-examples" aria-label={`${selected.name}のツボ`}>
            <h3>{selected.name}の代表的なツボ</h3>
            <div className="tsubo-map-example-list">
              {selected.examples.map(point => (
                <Link key={point.slug} href={`/tsubo/${point.slug}`} prefetch={false}
                  id={`atlas-map-${point.slug}`} data-atlas-point={point.slug} className="tsubo-map-example">
                  <span className="tsubo-map-thumbnail" aria-hidden="true">{point.art}</span>
                  <span className="tsubo-map-example-label"><strong>{point.name}</strong><small>{point.kana}</small></span>
                  <span className="tsubo-map-code">{point.code}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <a href={showCounts ? "#tsubo-list" : `#atlas-group-region-${selected.id}`} className="tsubo-map-all">
              {selected.name}の全{selected.count}穴を見る <ArrowRight size={16} aria-hidden="true" />
            </a>
          </nav>
        )}
      </div>
    </div>
  );
}
