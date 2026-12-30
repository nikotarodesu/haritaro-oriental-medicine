import { jsx, useEffect, useRef, useState, Portrait, Director, director } from "./engine.js";
import { playInsight } from "./music.js";
import { readPlayPreferences } from "./play-preferences.mjs";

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

export function useDiscovery(keys, required, cutin, phase) {
  const [history, setHistory] = useState(() => ({ seen: new Set(), cue: null }));
  const fresh = keys.filter(key => !history.seen.has(key));
  if (fresh.length) {
    const ready = keys.length >= required && !history.reached;
    setHistory({ seen: new Set([...history.seen, ...fresh]), reached: history.reached || ready, cue: {
      key: fresh[0], phase, count: keys.length, required, ready,
      modal: !!cutin, cutId: cutin?.id,
    } });
  }
  const cue = history.cue;
  useEffect(() => {
    if (!cue || cue.modal) return;
    playInsight(cue.ready ? "ready" : "found");
    const timer = setTimeout(() => setHistory(prev => ({ ...prev, cue: null })), 1200);
    return () => clearTimeout(timer);
  }, [cue]);
  return cue?.phase === phase && keys.includes(cue.key) ? cue : null;
}

export function Discovery({ cue }) {
  const extra = cue.count > cue.required;
  return jsx("span", { className: "discovery" + (cue.ready ? " reached" : ""), role: "status",
    children: [el("i", "", "◆"), cue.ready ? "決め手達成" : extra ? "決め手追加" : "決め手発見",
      el("b", "", extra ? "計" + cue.count + "件" : cue.count + " / " + cue.required)] });
}

function PatternSeals({ patient }) {
  const seal = (label, name, side) => el("span", "pattern-seal " + side,
    el("small", "", label), el("b", "", name));
  return el("span", "pattern-seals",
    seal(patient.companion ? "主証" : "証", patient.correctPattern, "lead-seal"),
    patient.companion && el("i", "seal-link", "✦"),
    patient.companion && seal("兼証", patient.companion, "second-seal"));
}

export function CutIn({ caseDef, cutin, onDone, discovery }) {
  const { kind, title, sub } = cutin;
  const [closing, setClosing] = useState(false);
  const short = readPlayPreferences().shortAnimation || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dismiss = () => setClosing(true);
  const callbackRef = useRef(onDone);
  useEffect(() => { callbackRef.current = onDone; }, [onDone]);
  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => callbackRef.current(), short ? 0 : 260);
    return () => clearTimeout(timer);
  }, [closing, short]);
  const mood = cutin.mood ?? (kind === "correct" ? "joy" : kind === "wrong" ? "anxiety" : "neutral");
  const correct = kind === "correct";
  const paired = correct && !!caseDef.companion;
  return jsx(Modal, {
    label: banners[kind], className: "cut-scene cut-" + kind + (paired ? " paired-hit" : "") + (closing ? " closing" : ""), onCancel: dismiss,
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
            discovery ? jsx(Discovery, { cue: discovery }) : el("span", "cut-label", banners[kind]),
            el("strong", "cut-title", title),
            correct && jsx(PatternSeals, { patient: caseDef }),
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
