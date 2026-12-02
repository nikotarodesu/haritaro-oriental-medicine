"use client";

import { useState, type ReactNode } from "react";
import { BODY_REGIONS } from "@/data/tsubo/regionsData";
import type { BodyPart } from "@/data/tsubo/types";

type View = "front" | "back";
const trunk = { front: "胸・腹", back: "背中・腰" } as const;
const arm = "M42 51 Q36 52 34 64 L28 88 Q26 94 24 104 L19 121 Q17 125 20 128 Q23 129 25 125 L28 119 Q30 118 30 115 L31 111 L39 94 Q41 90 41 85 L47 65Z";
const leg = "M46 125 Q42 140 45 160 L47 181 Q45 197 49 213 L51 228 L47 235 Q45 239 49 240 L56 239 Q60 238 59 233 L58 226 L59 204 L60 182 Q64 166 65 147 L65 135Z";

function Region({ name, selected, select, children }: {
  name: BodyPart;
  selected: string;
  select: (name: BodyPart) => void;
  children: ReactNode;
}) {
  return <g data-region={name} data-selected={selected === name} onClick={() => select(name)}>{children}</g>;
}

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

  const regionProps = { selected: selectedBodyPart, select: selectRegion };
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
        <svg viewBox="15 2 100 242" className="tsubo-map-figure" data-view={visibleView} aria-hidden="true" focusable="false">
          <Region name="足・脚" {...regionProps}>
            <path d={leg} /><path d={leg} transform="translate(130 0) scale(-1 1)" />
            <path className="tsubo-map-landmark" d={visibleView === "front"
              ? "M49 178 Q53 183 58 179 M72 179 Q77 183 81 178"
              : "M48 181 Q52 178 58 182 M72 182 Q78 178 82 181"} />
          </Region>
          <Region name="手・腕" {...regionProps}>
            <path d={arm} /><path d={arm} transform="translate(130 0) scale(-1 1)" />
          </Region>
          <Region name={visibleTrunk} {...regionProps}>
            <path d="M42 55 Q50 54 65 56 Q80 54 88 55 Q87 67 85 77 Q82 95 84 104 Q89 117 86 129 Q77 129 65 137 Q53 129 44 129 Q41 117 46 104 Q48 95 45 77 Q43 67 42 55Z" />
            {visibleView === "front" ? <path className="tsubo-map-landmark" d="M47 59 Q56 58 63 63 M67 63 Q74 58 83 59 M63 100 Q65 103 67 100 M49 116 Q58 118 62 124 M81 116 Q72 118 68 124" /> :
              <path className="tsubo-map-landmark" d="M65 59 Q67 76 65 90 L65 109 M48 62 Q57 63 59 68 L55 80 Q51 76 49 70 M82 62 Q73 63 71 68 L75 80 Q79 76 81 70 M49 116 Q55 114 61 118 M69 118 Q75 114 81 116 M65 123 L65 132" />}
          </Region>
          <Region name="首・肩" {...regionProps}>
            <path d="M58 34 L57 43 Q52 47 44 48 Q37 49 34 55 Q40 59 47 58 Q55 55 65 59 Q75 55 83 58 Q90 59 96 55 Q93 49 86 48 Q78 47 73 43 L72 34Z" />
          </Region>
          <Region name="頭部・顔面" {...regionProps}>
            <path d="M53 18 Q53 5 65 5 Q77 5 77 18 L76 26 Q74 34 69 37 Q65 40 61 37 Q56 34 54 26Z" />
            <path className="tsubo-map-landmark" d={visibleView === "front"
              ? "M57 20 L60 20 M70 20 L73 20 M65 21 L64 27 L66 27 M62 31 Q65 32 68 31"
              : "M55 27 Q57 27 59 31 Q65 27 71 31 Q73 27 75 27"} />
          </Region>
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
