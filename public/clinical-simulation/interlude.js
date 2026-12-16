import { jsx, useEffect, useRef, useState, Portrait, Director, director } from "./engine.js";

const el = (tag, className, ...children) => jsx(tag, { className, children });

// The native modal also makes controls rendered in other layers (e.g. the chart) inert.
// Catch the entire click and the tail of a double tap before revealing the next controls.
export function Modal({ label, className, onCancel, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return jsx("dialog", {
    ref: dialog, className: "game-modal " + className, "aria-label": label,
    onCancel: event => {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    },
    children,
  });
}

const banners = { hidden: "新しい手がかり", wrong: "ピンチ", correct: "証立て成功", arrival: "患者さんが来院", complete: "患者さんの反応" };

export function CutIn({ caseDef, cutin, onDone }) {
  const { kind, title, sub } = cutin;
  const [closing, setClosing] = useState(false);
  const dismiss = () => setClosing(true);
  const callbackRef = useRef(onDone);
  useEffect(() => { callbackRef.current = onDone; }, [onDone]);
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => callbackRef.current(), 260);
    return () => clearTimeout(timer);
  }, [closing]);
  const mood = cutin.mood ?? (kind === "correct" ? "joy" : kind === "wrong" ? "anxiety" : "neutral");
  return jsx(Modal, {
    label: banners[kind], className: "cut-scene cut-" + kind + (closing ? " closing" : ""), onCancel: dismiss,
    children: jsx("button", {
      type: "button", className: "cut-trigger",
      onClick: event => {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      },
      children: [
        el("span", "burst-rays"),
        el("span", "cut-strip",
          el("span", "cut-face", jsx(Portrait, {
            figure: caseDef.figure, tone: caseDef.face, sex: caseDef.sex, mood, bust: true, still: true,
          })),
          el("span", "cut-copy",
            el("span", "cut-label", banners[kind]),
            el("strong", "cut-title", title),
            el("span", "cut-sub", sub))),
        el("span", "cut-next", "タップで進む　▶"),
      ],
    }),
  });
}

export function Intro({ caseDef, directorIntro, onExit, onDone }) {
  const [briefing, setBriefing] = useState(directorIntro);
  if (!briefing) return jsx(CutIn, {
    caseDef, onDone, cutin: { kind: "arrival", title: caseDef.name + "さん", sub: "「" + caseDef.chiefComplaint + "」" },
  });
  return jsx(Modal, {
    className: "briefing", label: "院長との練習", onCancel: onExit,
    children: el("section", "brief-card",
      el("span", "cut-label", "4月1日　入社初日"),
      jsx(Director, { mood: "calm", bust: true, className: "brief-director" }),
      el("h2", "", director.name + "院長"),
      el("p", "", "今日はワシの横で診てみろ。患者は常連の" + caseDef.name + "さんだ。"),
      el("p", "", "失敗してもハートは減らない。精神力もワシが診ておく。気楽にやれ。"),
      jsx("button", { type: "button", className: "primary", onClick: () => setBriefing(false), children: "患者さんを迎える" }),
      jsx("button", { type: "button", className: "back-link", onClick: onExit, children: "拠点へ戻る" })),
  });
}
