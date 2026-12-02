"use client";

import React, { useState } from "react";
import { BODY_REGIONS } from "@/data/tsubo/regionsData";

interface BodyMapSvgProps {
  selectedBodyPart: string;
  showCounts: boolean;
  onSelectBodyPart: (part: string) => void;
}

export default function BodyMapSvg({
  selectedBodyPart,
  showCounts,
  onSelectBodyPart,
}: BodyMapSvgProps) {
  const [viewMode, setViewMode] = useState<"front" | "back">("front");
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const displayedView = selectedBodyPart === "胸・腹" ? "front" : selectedBodyPart === "背中・腰" ? "back" : viewMode;



  // 前面・背面切替時の整合性処理
  const handleSwitchView = (newView: "front" | "back") => {
    setViewMode(newView);
    if (newView === "back" && selectedBodyPart === "胸・腹") {
      onSelectBodyPart("すべて");
      setNoticeMessage("背面視に切り替えたため、「胸・腹」の選択を解除しました");
      setTimeout(() => setNoticeMessage(null), 3500);
    } else if (newView === "front" && selectedBodyPart === "背中・腰") {
      onSelectBodyPart("すべて");
      setNoticeMessage("前面視に切り替えたため、「背中・腰」の選択を解除しました");
      setTimeout(() => setNoticeMessage(null), 3500);
    }
  };

  // 部位選択時の前面・背面自動連動
  const handleSelectRegion = (part: string) => {
    if (part === "胸・腹" && displayedView === "back") {
      setViewMode("front");
    } else if (part === "背中・腰" && displayedView === "front") {
      setViewMode("back");
    }
    setNoticeMessage(null);
    onSelectBodyPart(part);
  };

  return (
    <div className="tsubo-body-map">
      <div className="tsubo-map-header">
        <span>人体図</span>
        <div>
          <div className="inline-flex rounded-xl bg-[#FAF8F5] dark:bg-[#10171F] p-0.5 border border-[#E5DEC9] dark:border-[#263542] text-xs">
            <button
              type="button"
              onClick={() => handleSwitchView("front")}
              aria-pressed={displayedView === "front"}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                displayedView === "front"
                  ? "bg-[#1E3D34] text-white dark:bg-[#2B6958] shadow-xs"
                  : "text-[#59615D] dark:text-[#A0B0BC] hover:text-[#1E3D34]"
              }`}
            >
              前面視
            </button>
            <button
              type="button"
              onClick={() => handleSwitchView("back")}
              aria-pressed={displayedView === "back"}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                displayedView === "back"
                  ? "bg-[#1E3D34] text-white dark:bg-[#2B6958] shadow-xs"
                  : "text-[#59615D] dark:text-[#A0B0BC] hover:text-[#1E3D34]"
              }`}
            >
              背面視
            </button>
          </div>


        </div>
      </div>

      {/* 通知バー（視点切替時の自動解除案内など） */}
      {noticeMessage && (
        <div role="status" className="p-2.5 rounded-xl bg-[#FFF8E6] dark:bg-[#282210] border border-[#F2DEB0] dark:border-[#42381C] text-xs text-[#B86924] dark:text-[#E6C387] flex items-center justify-between">
          <span>{noticeMessage}</span>
          <button
            type="button"
            onClick={() => setNoticeMessage(null)}
            className="text-[10px] text-[#737C77] hover:underline ml-2"
          >
            閉じる
          </button>
        </div>
      )}

      {/* SVG人体図 ＆ ボタンセレクター */}
      <div className="tsubo-map-picker">
        
        {/* SVG人体図（5カラム） */}
        <div className="tsubo-map-art">
          <div className="tsubo-map-figure">
            
            <svg viewBox="0 0 160 250" className="w-full h-full" aria-hidden="true" focusable="false">
              {/* 頭部・顔面 */}
              <g
                onClick={() => handleSelectRegion("頭部・顔面")}
                className="cursor-pointer group"
              >
                <circle
                  cx="80"
                  cy="26"
                  r="18"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "頭部・顔面"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E] stroke-[#1E3D34] stroke-2"
                      : "fill-[#E5DEC9] dark:fill-[#263542] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
              </g>

              {/* 首・肩 */}
              <g
                onClick={() => handleSelectRegion("首・肩")}
                className="cursor-pointer group"
              >
                <path
                  d="M 50,48 L 110,48 L 120,62 L 40,62 Z"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "首・肩"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                      : "fill-[#D8CFC0] dark:fill-[#2D3E50] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
              </g>

              {/* 胸・腹（前面）または 背中・腰（背面） */}
              {displayedView === "front" ? (
                <g
                  onClick={() => handleSelectRegion("胸・腹")}
                  className="cursor-pointer group"
                >
                  <path
                    d="M 50,65 L 110,65 L 105,120 L 55,120 Z"
                    className={`transition-all duration-200 ${
                      selectedBodyPart === "胸・腹"
                        ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                        : "fill-[#E5DEC9] dark:fill-[#263542] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                    }`}
                  />
                </g>
              ) : (
                <g
                  onClick={() => handleSelectRegion("背中・腰")}
                  className="cursor-pointer group"
                >
                  <path
                    d="M 50,65 L 110,65 L 105,120 L 55,120 Z"
                    className={`transition-all duration-200 ${
                      selectedBodyPart === "背中・腰"
                        ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                        : "fill-[#E5DEC9] dark:fill-[#263542] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                    }`}
                  />
                </g>
              )}

              {/* 手・腕（両側） */}
              <g
                onClick={() => handleSelectRegion("手・腕")}
                className="cursor-pointer group"
              >
                {/* 左上肢 */}
                <path
                  d="M 48,65 L 38,65 L 22,135 L 32,135 Z"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "手・腕"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                      : "fill-[#D8CFC0] dark:fill-[#2D3E50] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
                {/* 右上肢 */}
                <path
                  d="M 112,65 L 122,65 L 138,135 L 128,135 Z"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "手・腕"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                      : "fill-[#D8CFC0] dark:fill-[#2D3E50] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
              </g>

              {/* 骨盤・臀部 */}
              <path
                d="M 55,122 L 105,122 L 95,138 L 65,138 Z"
                fill="#D0C7B6"
                className="cursor-pointer hover:opacity-80"
                onClick={() => handleSelectRegion(viewMode === "back" ? "背中・腰" : "胸・腹")}
              />

              {/* 足・脚（両側） */}
              <g
                onClick={() => handleSelectRegion("足・脚")}
                className="cursor-pointer group"
              >
                {/* 左下肢 */}
                <path
                  d="M 58,138 L 78,138 L 74,235 L 56,235 Z"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "足・脚"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                      : "fill-[#E5DEC9] dark:fill-[#263542] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
                {/* 右下肢 */}
                <path
                  d="M 82,138 L 102,138 L 104,235 L 86,235 Z"
                  className={`transition-all duration-200 ${
                    selectedBodyPart === "足・脚"
                      ? "fill-[#1E3D34] dark:fill-[#74BA9E]"
                      : "fill-[#E5DEC9] dark:fill-[#263542] hover:fill-[#C5DED4] dark:hover:fill-[#385348]"
                  }`}
                />
              </g>
            </svg>

          </div>

        </div>

        {/* ボタン一覧セレクター（7カラム） */}
        <div className="tsubo-map-regions">
          {BODY_REGIONS.map(({ id, name, totalPoints }) => {
            const isSelected = selectedBodyPart === name;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectRegion(isSelected ? "すべて" : name)}
                aria-pressed={isSelected}
                className="tsubo-map-choice"
              >
                {name}{showCounts && <small>{totalPoints}穴</small>}
              </button>
            );
          })}
        </div>

      </div>

    </div>
  );
}
