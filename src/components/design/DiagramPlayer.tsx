"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export default function DiagramPlayer({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const element = stage.current!;
    if (!("IntersectionObserver" in window)) {
      element.dataset.visible = "true";
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Keep captions and SVG on the same clock, including staggered delays.
  useEffect(() => {
    const element = stage.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncRate = () => {
      if (motion.matches) return;
      for (const animation of element.getAnimations({ subtree: true })) {
        if (!(animation instanceof CSSAnimation)) continue;
        animation.playbackRate = slow ? 0.5 : 1;
      }
    };
    syncRate();
    motion.addEventListener("change", syncRate);
    return () => motion.removeEventListener("change", syncRate);
  }, [slow]);

  function replay() {
    for (const animation of stage.current!.getAnimations({ subtree: true })) {
      if (animation instanceof CSSAnimation) animation.currentTime = 0;
    }
    setPaused(false);
  }

  return (
    <div className="diagram-player">
      <div ref={stage} data-visible={visible} data-paused={paused} className="diagram-stage">
        {children}
      </div>
      <div className="diagram-controls" role="group" aria-label="図の再生操作">
        <button type="button" onClick={() => setPaused(!paused)}>
          {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          {paused ? "再生" : "一時停止"}
        </button>
        <button type="button" onClick={replay}><RotateCcw aria-hidden="true" />最初から</button>
        <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)}>0.5倍速</button>
      </div>
    </div>
  );
}
