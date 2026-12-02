"use client";

import { useState } from "react";
import { BODY_REGIONS } from "@/data/tsubo/regionsData";
import type { BodyPart } from "@/data/tsubo/types";
import { bodyPlateRegions } from "./bodyPlateRegions";

type View = "front" | "back";
const trunk = { front: "胸・腹", back: "背中・腰" } as const;
export default function BodyMapSvg({ selectedBodyPart, showCounts, onSelectBodyPart }: {
  selectedBodyPart: string;
  showCounts: boolean;
  onSelectBodyPart: (part: string) => void;
}) {
  const [view, setView] = useState<View>("front");
  const [notice, setNotice] = useState("");
  const visibleView = selectedBodyPart === trunk.back ? "back" : selectedBodyPart === trunk.front ? "front" : view;
  const visibleTrunk = trunk[visibleView];

  function selectRegion(name: string) {
    setView(name === trunk.back ? "back" : name === trunk.front ? "front" : visibleView);
    setNotice("");
    onSelectBodyPart(name);
  }

  function changeView(next: View) {
    setView(next);
    if (selectedBodyPart === visibleTrunk && selectedBodyPart !== trunk[next]) {
      onSelectBodyPart("すべて");
      setNotice(`「${selectedBodyPart}」の絞り込みを解除しました。`);
    } else {
      setNotice("");
    }
  }

  const shapes = bodyPlateRegions[visibleView];
  const zones: readonly [BodyPart, string][] = [
    ["頭部・顔面", shapes.head], ["首・肩", shapes.shoulders], [visibleTrunk, shapes.trunk],
    ["手・腕", shapes.arms], ["足・脚", shapes.legs],
  ];
  return (
    <div className="tsubo-body-map">
      <div className="tsubo-map-header">
        <span>人体図</span>
        <div role="group" aria-label="図の向き" className="tsubo-map-views">
          <button type="button" aria-pressed={visibleView === "front"} onClick={() => changeView("front")}>前から</button>
          <button type="button" aria-pressed={visibleView === "back"} onClick={() => changeView("back")}>後ろから</button>
        </div>
      </div>
      <p aria-live="polite" className="tsubo-map-notice">{notice}</p>
      <div className="tsubo-map-picker">
        <svg viewBox="0 0 192 288" className="tsubo-map-figure" data-view={visibleView} aria-hidden="true" focusable="false">
          <image href={`/illustrations/body-${visibleView}-pen.webp`} width="192" height="288" pointerEvents="none" />
          {zones.map(([name, outline]) => (
            <g key={name} data-region={name} data-selected={selectedBodyPart === name} onClick={() => selectRegion(name)}>
              <path d={outline} fillRule="evenodd" />
            </g>
          ))}
        </svg>
        <div className="tsubo-map-regions" role="group" aria-label="部位を選ぶ">
          {BODY_REGIONS.map(({ id, name, totalPoints }) => (
            <button key={id} type="button" aria-pressed={selectedBodyPart === name} className="tsubo-map-choice"
              onClick={() => {
                if (selectedBodyPart !== name) return selectRegion(name);
                setView(visibleView);
                setNotice("");
                onSelectBodyPart("すべて");
              }}>
              {name}{showCounts && <small>{totalPoints}穴</small>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
