"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import styles from "./simulation.module.css";

const gamePath = "/clinical-simulation/index.html";

export default function SimulationPlayer() {
  const player = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const autoExpanded = useRef(false);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Changing the size of the same frame preserves the consultation, including unsaved choices.
  const resize = useCallback((large: boolean, automatic = false) => {
    const dialog = player.current;
    if (!dialog) return;
    autoExpanded.current = automatic && large;
    dialog.close();
    if (large) dialog.showModal();
    else dialog.show();
    setExpanded(large);
    if (automatic && large) frame.current?.focus({ preventScroll: true });
    if (automatic && !large) dialog.scrollIntoView({ block: "start" });
  }, []);

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    const site = document.documentElement;
    let cleanup: (() => void) | undefined;
    function connect() {
      cleanup?.();
      const doc = iframe?.contentDocument;
      const root = doc?.getElementById("clinic");
      if (!doc || !root || !iframe) return;
      const syncTheme = () => {
        doc.documentElement.dataset.theme = site.classList.contains("dark") ? "dark" : "light";
        doc.documentElement.dataset.fontSize = site.dataset.fontSize ?? "normal";
      };
      const theme = new MutationObserver(syncTheme);
      theme.observe(site, { attributes: true, attributeFilter: ["class", "data-font-size"] });
      syncTheme();

      const measure = () => {
        if (root.dataset.screen === "home") {
          const height = Math.ceil(root.getBoundingClientRect().height);
          if (height >= 320) iframe.style.setProperty("--lobby-height", height + "px");
        }
      };
      const size = new ResizeObserver(measure);
      size.observe(root);
      let previous: string | undefined;
      const syncScreen = () => {
        const screen = root.dataset.screen;
        if (!screen || screen === previous) return;
        const home = screen === "home";
        iframe.dataset.home = String(home);
        if (previous === "home" && !player.current?.matches(":modal") && !home) resize(true, true);
        if (home && autoExpanded.current) resize(false, true);
        previous = screen;
        setFailed(screen === "error");
        measure();
      };
      const screen = new MutationObserver(syncScreen);
      screen.observe(root, { attributes: true, attributeFilter: ["data-screen"] });
      syncScreen();
      cleanup = () => { theme.disconnect(); size.disconnect(); screen.disconnect(); };
    }
    connect();
    iframe.addEventListener("load", connect);
    return () => {
      cleanup?.();
      iframe.removeEventListener("load", connect);
    };
  }, [resize]);

  return (
    <dialog
      ref={player} open className={styles.player} aria-labelledby="game-title"
      onCancel={(event) => { event.preventDefault(); resize(false); }}
    >
      <header className={styles.heading}>
        <h1 id="game-title">臨床シミュレーション</h1>
        <button type="button" aria-pressed={expanded} onClick={() => resize(!expanded)}>
          {expanded ? <Minimize2 size={16} aria-hidden /> : <Maximize2 size={16} aria-hidden />}
          {expanded ? "通常表示" : "拡大表示"}
        </button>
      </header>
      <p className={styles.saveNote}>
        架空症例の学習用です。記録はこのブラウザに保存され、本編は安定した段階で「保存して拠点へ」を選ぶと途中から再開できます。途中保存は手動です。{" "}
        <a href="#game-save" onClick={() => document.getElementById("game-save")?.setAttribute("open", "")}>保存の注意</a>
      </p>
      {failed && <p role="alert">読み込みに失敗しました。<a href={gamePath}>ゲームを直接開く</a></p>}
      <iframe ref={frame} src={gamePath} title="臨床シミュレーションのゲーム画面" />
    </dialog>
  );
}
