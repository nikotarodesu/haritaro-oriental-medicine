import { jsx, useState, shortLabel, vibrate, playSelect, playOpen } from "./engine.js";
import { Modal } from "./interlude.js";
import { profiles } from "./patterns.mjs";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const paths = {
  moon: "M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11M17 4v6m-3-3h6",
  bowl: "M3 11h18q-2 10-9 10T3 11M9 21h6M13 9l7-7M8 9q2-2 0-4",
  feeling: "M12 21C10 18 2 14 2 8c0-5 6-7 10-2 4-5 10-3 10 2 0 6-8 10-10 13M5 12h4l2-3 2 6 2-3h4",
  drop: "M12 2Q4 12 4 15a8 7 0 0 0 16 0Q20 12 12 2M8 15q0 3 3 3",
  snow: "M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m13 7-4 1 1 4M7 18l1-4-4-1m13-7-1 4 4 1",
  talk: "M6 4h12q4 0 4 4v6q0 4-4 4h-7l-6 4v-4q-3 0-3-4V8q0-4 4-4M7 11h1m4 0h1m4 0h1",
  wind: "M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M2 16h10a3 3 0 1 1-3 3",
  star: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  scroll: "M6 3h13a2 2 0 0 1 2 2v3h-4M6 3a2 2 0 0 1 2 2v14q0 2-2 2h11V5q0-2 2-2M6 21q-3 0-3-4h5M11 8h3m-3 4h3",
  eye: "M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  check: "m4 12 5 5L20 6",
};
function seal(kind) {
  return jsx("svg", {
    viewBox: "0 0 24 24", className: "command-seal", "aria-hidden": true,
    strokeWidth: 1.8, stroke: "currentColor", fill: "none", strokeLinecap: "round", strokeLinejoin: "round",
    children: jsx("path", { d: paths[kind] }),
  });
}
function symbol(label) {
  if (/睡眠|眠り|夢/.test(label)) return "moon";
  if (/食|胃|便|お腹/.test(label)) return "bowl";
  if (/冷え|寒/.test(label)) return "snow";
  if (/汗|水|尿|むくみ|渇/.test(label)) return "drop";
  if (/気分|痛|疲|運動|動悸|月経/.test(label)) return "feeling";
  if (/息|声|咳|風/.test(label)) return "wind";
  return "talk";
}

// A time-sensitive follow-up must stay reachable even when the list scrolls.
export function FollowupChance({ game }) {
  const item = game.answers.find(q => q.id === game.cue);
  if (!item?.press || game.followups.length >= game.followupLimit) return null;
  const subject = shortLabel(item.label);
  return jsx("button", {
    type: "button", className: "followup-chance", onClick: () => game.probe(item),
    "aria-label": "「" + subject + "」を深掘りする（合図が出ている）",
    children: [seal("star"), el("span", "", el("small", "", item.press.cue),
      el("b", "", subject, "を深掘り"), "　あと", game.followupLimit - game.followups.length, "回"), "›"],
  }, item.id);
}

export function Interview({ game }) {
  const [review, setReview] = useState(null);
  const left = game.limit - (game.diagnosticAsked ?? game.asked.length);
  const follow = game.followupLimit - game.followups.length;
  const extra = game.answers.filter(item => item.press && item.id !== game.cue && !game.followups.includes(item.id));
  return jsx("div", {
    role: "group", "aria-label": "問診", className: "interview-menu rise-in",
    children: [
      el("div", "command-heading", el("h3", "", "何を聞く？"),
        el("span", "turn-count", "残り ", el("b", "", left), " 回")),
      el("div", "turn-meter", Array.from({ length: game.limit }, (_, i) =>
        jsx("i", { className: i < left ? "filled" : "" }, i))),
      el("div", "topics", game.caseDef.questions.map(item => {
        const answer = game.answers.find(q => q.id === item.id);
        const label = shortLabel(item.label);
        return jsx("button", {
          type: "button", className: answer ? "answered" : "", disabled: !answer && !item.freeContext && left === 0,
          "aria-label": answer ? label + "の答えを読み返す" : label + (item.freeContext ? "（質問回数を使わない経過確認）" : ""),
          onClick: () => {
            if (answer) { playOpen(); setReview(answer); }
            else game.ask(item);
          },
          children: [seal(answer ? "check" : symbol(label)), el("span", "", label + (item.freeContext ? "（別枠）" : ""))],
        }, item.id);
      })),
      game.caseDef.questions.some(item=>item.freeContext) && el("p","review-note","経過確認の別枠は、残りの診断質問回数を使いません。"),
      extra.length > 0 && follow > 0 && el("section", "followups",
        el("h4", "", seal("star"), "深掘り　あと" + follow + "回", el("small", "", "質問回数は減りません")),
        extra.map(item => jsx("button", {
          type: "button", "aria-label": "「" + shortLabel(item.label) + "」を深掘りする",
          onClick: () => game.probe(item),
          children: [shortLabel(item.label), "　›"],
        }, item.id))),
      game.cue && el("p", "review-note", "合図は次の質問まで。深掘りしても質問回数は減りません。"),
      game.asked.length > 0 && el("p", "review-note", "✓ のついた話題は、回数を使わずに読み返せます。"),
      review && jsx(Modal, {
        label: "問診の振り返り", className: "method-modal", onCancel: () => setReview(null),
        children: el("section", "method-panel",
          el("span", "cut-label", "聞いた話"),
          el("h2", "", shortLabel(review.label)),
          el("p", "recall", game.caseDef.shakeEvent?.triggerQuestionId === review.id ?
            "「" + game.caseDef.shakeEvent.line + "」" : review.answer),
          game.followups.includes(review.id) && el("p", "recall", "深掘り　", review.press.answer),
          game.timed.includes(review.id) && el("p", "recall", review.press.bonusAnswer),
          jsx("button", { type: "button", className: "cancel-method", onClick: () => setReview(null), children: "問診へ戻る" })),
      }),
    ],
  });
}

function PairSlots({ game }) {
  const { main, other, active } = game.slots;
  const slot = (key, label, hint) => jsx("button", {
    type: "button", className: "pair-slot " + key, disabled: !!game.accepted,
    "aria-label": label + "を選び直す　" + (game.slots[key] ?? "未選択"), "aria-pressed": active === key,
    onClick: () => { game.setSlots(prev => ({ ...prev, active: key })); playSelect(); },
    children: [el("small", "", label, " ・ ", hint), el("strong", "", game.slots[key] ?? "＋ 選ぶ")],
  });
  return el("div", "pair-panel",
    el("div", "pair-slots", slot("main", "主証", "主訴"), jsx("button", {
      type: "button", className: "swap-pair", disabled: !main || !other || !!game.accepted,
      "aria-label": "主証と兼証を入れ替える",
      onClick: () => { game.setSlots({ main: other, other: main, active }); vibrate(12); playSelect(); },
      children: [el("b", "", "⇄"), el("small", "", "入れ替え")],
    }), slot("other", "兼証", "背景")),
    el("p", "pair-hint", main && other ? "枠を選ぶと変更できます。主証と兼証に合う根拠を一つずつ選ぼう。"
      : "次は" + (active === "main" ? "主証。「" + game.caseDef.visit.subject + "」に注目。" : "兼証。もう一つの訴えをメモや問診で確かめよう。")));
}

const basics = {
  腎虚: "腰やひざの頼りなさと、下半身の冷えや夜のトイレの話を比べます。",
  水滞: "体の重さとむくみが、天候や時間帯によって変わるかを見ます。",
  肝鬱脾虚: "気がかりが重なったときの張りと、食欲の波や食後の眠気に注目します。",
};

export function Candidates({ game }) {
  const keyClues = game.clues.filter(item => item.relevance === "key");
  const hidden = !!game.selfJudge || game.caseDef.visit?.rules.blind;
  const paired = !!game.caseDef.companion;
  return el("section", "candidates",
    el("div", "command-heading", el("h3", "", el("span", "step-no", "1"), paired ? "主証と兼証を選ぶ" : "証を選ぶ"),
      el("span", "step-value", paired ? "複合症例" : game.candidate || "未選択")),
    paired && jsx(PairSlots, { game }),
    el("div", "pattern-cards", game.caseDef.patternOptions.map((name, i) => {
      const wrong = game.wrong.includes(name);
      const marked = game.candidate === name ? (paired ? "主証" : "選択中") : game.slots.other === name ? "兼証" : "";
      const count = Math.min(3, keyClues.filter(item => item.supports.includes(name)).length);
      return jsx("button", {
        type: "button", "aria-pressed": !!marked, "data-support": marked === "兼証", disabled: wrong || !!game.accepted,
        "aria-label": name + (hidden ? "" : " 合うカルテ所見 " + count + " 件") + (wrong ? " 違った" : ""),
        "data-long": name.length > 2,
        onClick: () => { vibrate(12); playSelect(); game.selectCandidate(name); },
        children: [
          el("small", "", wrong ? "外れ" : marked || "候補 " + (i + 1)),
          el("strong", "", name),
          hidden ? !paired && el("span", "blind-clue", "？") : el("span", "diamonds", [0, 1, 2].map(slot => jsx("i", { className: slot < count ? "filled" : "" }, slot))),
        ],
      }, name);
    })),
    el("p", "match-legend", game.selfJudge ? "自己判断モード　所見を読み、候補を自分で見比べよう。" : hidden ? "上級課題　所見の数は非表示。重なりマップで比べよう。" : "◆ は候補を支える主な所見の数（最大3件）"),
    !game.selfJudge && (game.caseDef.visit || game.tutorial) && el("details", "pattern-guide",
      el("summary", "", "証の手引き　候補を見比べる"),
      game.caseDef.patternOptions.map(name => el("p", "", el("b", "", name), profiles[name]?.contrast ?? basics[name]))),
    el("p", "decisive-line", "決め手　", game.decisiveCount,
      game.decisiveCount > game.required ? "件（目標" + game.required + "件）" : " / " + game.required + "件",
      game.decisiveCount >= game.required ? "　✓ 達成" : game.tutorial ? "　問診で「疲れの様子」を聞こう（不足時は上限25点）"
        : game.caseDef.strictDecisive ? "　不足すると再挑戦。カルテも確認！" : "　不足時は証立て上限25点"));
}

export function Evidence({ game }) {
  const goal = game.evidence.length >= 2;
  const paired = !!game.caseDef.companion;
  return el("section", "evidence",
    el("div", "command-heading", el("h3", "", el("span", "step-no", "2"), "根拠を2〜3個選ぶ"),
      el("span", "step-value", game.evidence.length, " / 3")),
    el("div", "clue-grid", game.clues.map(item => {
      const slot = game.evidence.indexOf(item.id);
      const kind = item.id.startsWith("chart:") ? "scroll" : game.findings.some(exam => exam.id === item.id) ? "eye" : "talk";
      return jsx("button", {
        type: "button", "aria-label": item.title, "aria-pressed": slot >= 0,
        disabled: !!game.accepted || (slot < 0 && game.evidence.length >= 3),
        onClick: () => {
          playSelect();
          vibrate(10);
          game.setEvidence(ids => ids.includes(item.id) ? ids.filter(id => id !== item.id) : [...ids, item.id]);
        },
        children: [slot < 0 ? seal(kind) : el("b", "", slot + 1), el("span", "", item.title),
          paired && !game.selfJudge && el("span", "basis-marks",
            item.supports.includes(game.candidate) && el("i", "main", "主"),
            item.supports.includes(game.slots.other) && el("i", "other", "兼"))],
      }, item.id);
    })),
    paired && !game.selfJudge && (!goal || !game.slots.other || !game.candidate) && el("p", "pair-hint", "主・兼の印は選んだ証と所見の重なりです。"),
    goal && game.candidate && (!paired || game.slots.other) &&
      (game.selfJudge && !game.accepted ? el("p", "ready-line", "選択した根拠を確認してから確定しよう。") : game.linked ? el("p", "ready-line", seal("check"), paired ? "主証と兼証の根拠がそろいました" : "「" + game.candidate + "」の根拠を" + game.evidence.length + "個選択中")
        : el("p", "pair-hint missing-link", "片方の根拠が不足しています。このままでは証立ては最大30点です。")));
}
