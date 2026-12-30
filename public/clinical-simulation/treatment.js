import {
  jsx, useState, useEffect, useRef, Portrait, unlocked, unlockLevel, playSelect, vibrate,
} from "./engine.js";
import { Modal } from "./interlude.js";
import { playPoint } from "./music.js";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const sideName = view => view === "front" ? "前面" : "背面";
const methodName = method => method === "hari" ? "鍼" : "灸";
const available = game => game.caseDef.points.filter(point => unlocked(point.name, game.level));
const find = (game, name) => game.caseDef.points.find(point => point.name === name);

// The map and the animated reveal use the same straight, arms-down pose.
// Fit the original fixed-size markers to the sprite's sleeves, legs and feet.
// Keep these drawing offsets out of case data and scoring.
export function portraitPoint(point, figure) {
  const build = figure.build === "stocky" ? 1.22 : figure.build === "slim" ? .88 : 1;
  const shoulder = 100 - 34 * build;
  const leg = 13 * build;
  if (point.code) {
    const side = Math.sign(point.x - 100);
    if (point.y > 240) return { ...point, x: point.x + side * (leg - 13) };
    if (Math.abs(point.x - 100) >= 48) return { ...point, x: point.x + side * (66 - shoulder) };
  }
  switch (point.name) {
    case "合谷": return { ...point, x: shoulder - 24, y: 210 };
    case "内関": return { ...point, x: shoulder - 23 };
    case "肩井": return { ...point, x: shoulder + 3 };
    case "足三里": return { ...point, x: 100 + leg + 2 };
    case "陽陵泉": return { ...point, x: 100 + leg + 5 };
    case "豊隆": return { ...point, x: 100 + leg + 3 };
    case "陰陵泉":
    case "三陰交": return { ...point, x: 100 - leg + 3 };
    case "太白": return { ...point, x: 100 - leg - 3, y: 362 };
    case "太衝": return { ...point, x: 100 + leg + 1, y: 362 };
    default: return point;
  }
}

export function changeOrder(names, name, offset) {
  const index = names.indexOf(name);
  const to = index + offset;
  if (index < 0 || to < 0 || to >= names.length) return names;
  const next = names.slice();
  next.splice(index, 1);
  next.splice(to, 0, name);
  return next;
}

// Portrait artwork uses a 200 x 400 coordinate system. Place interactive name
// plates outside the figure. Balance the two sides, then resolve vertical gaps.
export function mapLayout(points, width, height) {
  const labelWidth = Math.max(65, Math.min(108, Math.floor(width * .245)));
  const scale = Math.min((width - 2 * labelWidth - 20) / 160, (height - 12) / 400);
  const slots = Math.ceil(points.length / 2);
  const rows = [[], []];
  for (const point of [...points].sort((a, b) => a.y - b.y)) {
    const x = width / 2 + (point.x - 100) * scale;
    const y = height / 2 + (point.y - 200) * scale;
    const preferred = point.x === 100 ? Number(rows[0].length > rows[1].length) : Number(point.x > 100);
    const side = rows[preferred].length < slots ? preferred : 1 - preferred;
    rows[side].push({ point, x, y, side, endX: side ? width - labelWidth - 6 : labelWidth + 6 });
  }
  const pitch = Math.min(52, Math.floor(height / Math.max(1, slots)));
  for (const lane of rows) {
    let next = pitch / 2;
    lane.forEach((item, i) => {
      item.endY = Math.min(height - (lane.length - i - .5) * pitch, Math.max(item.y, next));
      next = item.endY + pitch;
    });
  }
  return { scale, labelWidth, pitch, pins: rows.flat() };
}

function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 340, height: 280 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

function MethodIcon({ method }) {
  return jsx("svg", {
    viewBox: "0 0 48 48", "aria-hidden": true, fill: "none", stroke: "currentColor",
    strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round",
    children: method === "hari" ? [
      jsx("path", { d: "M9 39 29 19m-3-3 11-11 6 6-11 11zM19 28l1 6m-7-13 6 1M5 9h12M11 3v12m21 17h9m-4-5v10" }),
      jsx("path", { d: "m33 10 5 5m-8-2 5 5" }),
    ] : [
      jsx("path", { d: "M26 4c3 9-5 10-1 18 5-3 7-6 7-10 7 6 10 14 7 21a16 16 0 0 1-30-1c-3-9 1-13 6-18-1 4 0 7 2 8 0-8 8-11 9-18Z" }),
      jsx("path", { d: "M23 26c1 4-6 6-5 11 1 8 14 7 13-1-1-5-5-5-8-10Z", fill: "currentColor" }),
    ],
  });
}

function Character({ game, view, className, children }) {
  const { figure, face, sex } = game.caseDef;
  return jsx(Portrait, { className, figure: { ...figure, posture: "straight" }, tone: face,
    sex, view, still: true, undressed: true, mood: game.mood, children });
}

function Guidance({ game, points }) {
  const level = game.skill("keiraku");
  const branch = game.branch("keiraku");
  if (game.selfJudge || !level || points.length < 2) return null;
  const relevant = points.filter(item => item.effectiveness >= 2);
  const center = key => relevant.reduce((sum, item) => sum + item[key], 0) / relevant.length;
  return jsx("g", {
    "aria-hidden": true, children: [
      jsx("polyline", {
        points: [...points].sort((a, b) => a.y - b.y).map(p => p.x + "," + p.y).join(" "),
        stroke: "#ffc964", fill: "none", strokeWidth: 2, opacity: level >= 2 ? .6 : .25,
        className: level >= 2 && branch === "flow" ? "meridian-flow" : "",
      }),
      (level >= 3 || (level >= 2 && branch === "point")) && relevant.length > 0 &&
        jsx("circle", { cx: center("x"), cy: center("y"), r: 60, fill: "#ffd76c66", className: "glow-disc", style: { filter: "blur(10px)" } }),
    ],
  });
}

function MapSurface({ game, points }) {
  const [ref, { width, height }] = useSize();
  const { pins, pitch, labelWidth, scale } = mapLayout(points, width, height);
  const selected = game.chosen.map(name => pins.find(pin => pin.point.name === name)).filter(Boolean);
  const blocked = name => game.chosen.length === 5 && !game.chosen.includes(name);
  const inspect = event => {
    const rect = event.currentTarget.getBoundingClientRect();
    const distance = pin => Math.hypot(event.clientX - rect.left - pin.x, event.clientY - rect.top - pin.y);
    const nearby = pins.filter(pin => distance(pin) < 22 && !blocked(pin.point.name))
      .sort((a, b) => distance(a) - distance(b));
    if (nearby.length) game.pickPoint(nearby[0].point, nearby.map(pin => pin.point.name));
  };
  return jsx("div", {
    className: "body-map", ref, style: { minHeight: Math.ceil(points.length / 2) * 46 + 4 },
    children: [
      jsx("div", { className: "map-figure", style: { height: scale * 400, width: scale * 200 },
        children: jsx(Character, { game, view: game.view, className: "map-patient", children: jsx(Guidance, { game, points }) }) }),
      jsx("svg", {
        className: "map-lines", viewBox: [0, 0, width, height].join(" "), onClick: inspect, "aria-hidden": true,
        children: [
          selected.length >= 2 && jsx("polyline", {
            points: selected.map(pin => pin.x + "," + pin.y).join(" "), fill: "none",
            stroke: "#ffe3a4", strokeWidth: 2, strokeDasharray: "4 5", className: "flow-trace",
          }),
          pins.map(({ x, y, endX, endY, point }) => {
            const selected = game.chosen.includes(point.name);
            const method = game.methods[point.name];
            const color = selected ? method === "hari" ? "#a4e6fc" : "#ffce87" : "#c6e8f0";
            return jsx("g", {
              opacity: blocked(point.name) ? .35 : 1, children: [
                jsx("line", { x1: x, y1: y, x2: endX, y2: endY, stroke: "#172d3aab", strokeWidth: 3 }),
                jsx("line", { x1: x, y1: y, x2: endX, y2: endY, stroke: color, strokeWidth: 1.35 }),
                jsx("circle", { cx: x, cy: y, r: selected ? 7.5 : 5.5, fill: color, stroke: "#192938", strokeWidth: 1.7 }),
                jsx("circle", { cx: x, cy: y, r: selected ? 4 : 2, fill: method === "kyu" ? "#a54228" : "#27556e" }),
                selected && jsx("circle", { className: "pin-ripple", cx: x, cy: y, r: 8, fill: "none", stroke: color, strokeWidth: 1.5 }, method),
              ],
            }, point.name);
          }),
        ],
      }),
      pins.map(({ point, endY, side }) => {
        const slot = game.chosen.indexOf(point.name);
        return jsx("button", {
          type: "button", className: "point-tag", "aria-pressed": slot >= 0,
          "data-method": game.methods[point.name],
          "aria-label": point.name + (slot === -1 ? "を選ぶ" : "の施術を編集（" + methodName(game.methods[point.name]) + "）"),
          style: { [side ? "right" : "left"]: 6, top: endY, width: labelWidth, height: Math.min(46, pitch - 2) },
          disabled: blocked(point.name), onClick: () => game.pickPoint(point),
          children: [slot >= 0 && el("b", "", slot + 1), point.name],
        }, point.name);
      }),
    ],
  });
}

export function mapPages(points) {
  const sorted = [...points].sort((a,b)=>a.y-b.y || a.x-b.x);
  const count = Math.max(1, Math.ceil(points.length / 6));
  const size = Math.ceil(points.length / count);
  return Array.from({length:count}, (_,i)=>sorted.slice(i*size,(i+1)*size));
}

function pagesForSide(game, view) {
  const visible = available(game).filter(point => point.view === view)
    .map(point => portraitPoint(point, game.caseDef.figure));
  return mapPages(visible);
}

export function pageForPoint(game, point) {
  return Math.max(0, pagesForSide(game, point.view).findIndex(page => page.some(p => p.name === point.name)));
}

export function PointMap({ game }) {
  const { pages, setPages } = game;
  const sections = pagesForSide(game, game.view);
  const current = pages[game.view] ?? 0;
  const advance = () => {
    playSelect();
    setPages(prev=>({...prev,[game.view]:(current+1)%sections.length}));
  };
  return el("section", "point-map",
    el("div", "map-bar", sections.length > 1 ? jsx("button",{
      type:"button",className:"turn-page",onClick:advance,"aria-label":"次のツボを表示　"+(current+1)+" / "+sections.length,
      children:["次のツボ ",current+1,"/",sections.length," ›"]}) : el("b", "", "配穴図"),
      ["front", "back"].map(view => jsx("button", {
        type: "button", onClick: () => { game.setView(view); playSelect(); },
        "aria-pressed": game.view === view, "aria-label": sideName(view) + "を見る", children: sideName(view),
      }, view))),
    el("div", "map-window", sections[current].length ? jsx(MapSurface, { game, points: sections[current] }, game.view+current) :
      el("p","map-empty","この面には候補がありません。反対側を見よう。")));
}

export function regionFor(point) {
  if (point.y < 80) return "頭・首";
  if (point.y >= 240) return "脚・足";
  if (Math.abs(point.x - 100) >= 48) return "腕・手";
  return point.view === "back" ? "背中・腰" : "胸・お腹";
}

export function PointPlan({ game }) {
  const [byArea, setByArea] = useState(available(game).length > 9);
  const {school, ready} = game.techniqueResult;
  const choices = available(game);
  const groups = byArea ? ["頭・首", "胸・お腹", "背中・腰", "腕・手", "脚・足"] : ["前面", "背面"];
  const locked = game.caseDef.points.filter(p => !unlocked(p.name, game.level));
  return el("div", "point-plan",
    el("div", "plan-title", el("h3", "", "証　", el("strong", "", game.caseDef.patternLabel ?? game.accepted)),
      jsx("span", { role: "status", "aria-label": "選んだツボ " + game.chosen.length + " 点（3〜5点）",
        children: ["配穴　", el("b", "", game.chosen.length), " / 5点"] })),
    el("ol", "slots", Array.from({ length: 5 }, (_, i) => {
      const name = game.chosen[i];
      const method = game.methods[name];
      return jsx("li", { className: name ? method : "empty",
        children: name ? jsx("button", {
          type: "button", onClick: () => game.pickPoint(find(game, name)),
          "aria-label": (i + 1) + "番目の" + name + "（" + methodName(method) + "）を編集",
          children: [el("small", "", i + 1, " ", methodName(method)), el("strong", "", name)],
        }) : el("span", "", i + 1, el("small", "", i < 3 ? "必須" : "任意")) }, i);
    })),
    school && !game.selfJudge && el("p","art-hint",school.name,"・",school.art,"　",ready?"◆ 発動可能":school.rule),
    game.caseDef.methodContext === "heat-awareness" && el("p","plan-help","ほてりや乾燥の訴えがある架空症例。刺激方法を一律に勧めず、灸の奥義加点は行いません。"),
    !game.chosen.length && game.priorPlan?.length > 0 && el("div","plan-help",
      jsx("button",{type:"button",className:"secondary",onClick:game.restorePriorPlan,children:(game.caseDef.visit?.previous?.clinicalOutcome === "deferred" ? "前回の案（未施術）" : !game.caseDef.visit?.previous?.clinicalOutcome ? "前回選んだツボ" : "前回の配穴")+"を仮置き（"+game.priorPlan.length+"点）"}),
      el("small","",(game.caseDef.visit?.previous?.clinicalOutcome === "deferred" ? "前回選んだ方法も案として引き継ぎます。" : !game.caseDef.visit?.previous?.clinicalOutcome ? "施術の有無は未確認です。前回選んだ方法も案として引き継ぎます。" : "前回の方法も引き継ぎます。")+"今日の所見で見直し、変更してください。")),
    !game.tutorial && game.defer && jsx("button",{type:"button",className:"secondary",onClick:()=>game.defer("reassess"),children:"今日は施術を見送る"}),
    el("p", "plan-help", game.chosen.length === 5 ? "5点選択中。入れ替えるには、上の枠から1点外そう。" :
      game.chosen.length ? "選んだ枠をタップで方法・順番の変更や取り消し" : "図か下の一覧から3〜5点。枠をタップで編集。"),
    game.tutorial && el("details", "pattern-guide",
      el("summary", "", "院長のヒント　最初の3点"),
      el("p", "", "この練習で高得点を狙える組み合わせだよ。背面にも注目！"),
      choices.filter(p => p.effectiveness === 3).map(p =>
        el("p", "", game.chosen.includes(p.name) ? "✓ " : "◇ ", sideName(p.view), "　", el("b", "", p.name),
          p.method === "either" ? "鍼・灸どちらでも" : methodName(p.method)))),
    !game.selfJudge && game.caseDef.companion && el("div", "pair-flow", ["main", "support"].map((role, i) =>
      el("span", role, game.chosen.some(name => find(game, name).role === role) ? "◆ " : "◇ ",
        i ? "兼証 " + game.caseDef.companion : "主証 " + game.accepted))),
    !game.selfJudge && game.caseDef.order && (game.chosen.length >= 2 || game.caseDef.companion) && el("p", "flow-hint", game.caseDef.order.note,
      game.order.state === "match" ? "　✓ 流れに合っています" : game.order.state === "mixed" ? "　順番を見直しましょう" : ""),
    choices.length > 9 && el("div", "list-mode", ["前後別", "部位別"].map((label, i) => jsx("button", {
      type: "button", "aria-pressed": byArea === !!i, onClick: () => { setByArea(!!i); playSelect(); }, children: label,
    }, label))),
    groups.map(group => {
      const members = choices.filter(p => (byArea ? regionFor(p) : sideName(p.view)) === group);
      return members.length > 0 && jsx("div", {
      className: "point-group",
      children: [el("h4", "", group + "　" + members.length + "点"),
        el("div", "point-grid", members.map(point => {
          const slot = game.chosen.indexOf(point.name);
          return jsx("button", {
            type: "button", "aria-label": point.name, "aria-pressed": slot >= 0,
            "data-method": game.methods[point.name],
            onClick: () => game.pickPoint(point), disabled: slot === -1 && game.chosen.length === 5,
            children: [slot >= 0 && el("b", "", slot + 1), point.name],
          }, point.name);
        }))],
    }, group);
    }),
    locked.length > 0 && el("details", "locked-points", el("summary", "", "これから使えるツボ　" + locked.length + "点"),
      el("p", "", locked.map(point => point.name + " Lv." + unlockLevel(point.name)).join(" ／ "))),
    game.skill("keiraku") > 0 && el("p", "equipment", "経絡 Lv." + game.skill("keiraku") + (game.selfJudge ? "　自己判断モードでは補助表示なし" : "　図の経絡ライン補助")));
}

// Newly opened confirmation buttons must not inherit the second tap from
// the map or the footer, even if they occupy the same screen position.
function useTapGuard() {
  const [locked, lock] = useState(true);
  useEffect(() => {
    const id = setTimeout(()=>lock(false),280);
    return ()=>clearTimeout(id);
  },[]);
  return locked;
}

export function ConfirmPlan({ game }) {
  const locked = useTapGuard();
  const cancel = () => game.setReviewPlan(false);
  const {school,ready} = game.techniqueResult;
  return jsx(Modal,{className:"method-modal",label:"配穴の最終確認",onCancel:cancel,
    children:el("section","method-panel plan-review",
      el("h2","","配穴の確認"),
      el("p","",game.caseDef.patternLabel ?? game.accepted),
      el("ol","",game.chosen.map((name,i)=>el("li","",el("b","",i+1,"　",name),methodName(game.methods[name])))),
      school && (ready || !game.selfJudge) && el("p","art-hint",school.name,"・",school.art,"　",ready?game.techniqueResult.reward.label:school.rule+"。全点の相性と方法も確認しよう。"),
      ready && jsx("button",{type:"button",className:"primary",disabled:locked,onClick:()=>game.treat(true),children:"奥義「"+school.art+"」を発動"}),
      jsx("button",{type:"button",className:ready?"secondary":"primary",disabled:locked,onClick:()=>game.treat(false),children:ready?"通常の施術にする":"施術を確定する"}),
      jsx("button",{type:"button",className:"secondary",onClick:cancel,children:"戻って選び直す"}))});
}

export function MethodPicker({ game }) {
  const locked = useTapGuard();
  const name = game.pendingPoint;
  const index = game.chosen.indexOf(name);
  const editing = index >= 0;
  const cancel = game.cancelPoint;
  const options = game.nearby;
  if (options.length > 1) return jsx(Modal, {
    className:"method-modal", label:"近くのツボから選ぶ", onCancel:cancel,
    children:el("section","method-panel",el("h2","","どのツボ？"),
      el("p","","近い候補があります。名前で選んでください。"),
      el("div","nearby",options.map(option=>jsx("button",{
        type:"button",disabled:locked,onClick:()=>game.pickPoint(find(game,option)),children:option},option))),
      jsx("button",{type:"button",className:"cancel-method",onClick:cancel,children:"戻る"}))});
  const slot = editing ? index + 1 : game.chosen.length + 1;
  return jsx(Modal, {
    className: "method-modal", label: name + "の方法を選ぶ", onCancel: cancel,
    children: el("section", "method-panel",
      el("span", "cut-label", "配穴　" + slot + "点目　／　" + sideName(game.view)),
      el("h2", "", name),
      find(game, name).code && el("p", "point-code", find(game, name).meridian, "　", find(game, name).code,
        "　／　", regionFor(find(game, name))),
      !game.selfJudge && game.caseDef.order?.lead && find(game, name).role && el("p", "point-focus",
        find(game, name).role === "main" ? "主証のカード　" + game.accepted
          : game.caseDef.companion ? "兼証のカード　" + game.caseDef.companion : "補助のカード"),
      el("p", "", editing ? "方法や順番を変更できます。" : "どちらの方法にする？"),
      el("div", "methods", ["hari", "kyu"].map(method => jsx("button", {
        type: "button", disabled:locked, className: method, onClick: () => game.pickMethod(method),
        "aria-pressed": game.methods[name] === method,
        children: [jsx(MethodIcon, { method }), methodName(method) + "をする"],
      }, method))),
      editing && el("div", "reorder",
        jsx("button", { type: "button", disabled: !index, onClick: () => game.reorder(-1), children: "← 前へ" }),
        jsx("button", { type: "button", disabled: index === game.chosen.length - 1, onClick: () => game.reorder(1), children: "後ろへ →" }),
        jsx("button", { type: "button", disabled:locked, onClick: game.removePoint, children: "外す" })),
      jsx("button", { type: "button", className: "cancel-method", onClick: cancel, children: editing ? "閉じる" : "キャンセル" })),
  });
}

function PointEffect({ point, method, prior, last }) {
  const color = method === "hari" ? "#8de9ff" : "#ffaf59";
  return jsx("g", {
    className: "point-effect " + method, transform: "translate(" + point.x + " " + point.y + ")",
    "aria-hidden": true,
    children: [
      prior && jsx("line", {
        x1: prior.x - point.x, y1: prior.y - point.y, x2: 0, y2: 0, pathLength: 1,
        stroke: color, strokeWidth: 2, className: "route-flash",
      }),
      jsx("circle", { r: 38, className: "point-aura", fill: color }),
      last && jsx("path", { d: "M0 -43 43 0 0 43 -43 0Z M0 -36 36 0 0 36 -36 0Z",
        stroke: "#ffedaf", strokeWidth: 1.2, fill: "none", className: "last-seal" }),
      [0, 1].map(n => jsx("circle", { r: 22, stroke: color, strokeWidth: 2, fill: "none",
        className: "point-ring", style: { animationDelay: n * .13 + "s" } }, n)),
      Array.from({ length: 12 }, (_, n) => {
        const angle = n * Math.PI / 6;
        const distance = 26 + (n % 3) * 11;
        return jsx("path", {
          d: "M0 -5 1 -1 4 0 1 1 0 5 -1 1 -4 0 -1 -1Z", fill: n % 2 ? color : "#fffce0",
          className: "point-spark", style: {
            "--dx": (Math.sin(angle) * distance).toFixed(1) + "px",
            "--dy": (method === "kyu" ? -distance * (1 + Math.cos(angle) * .7) : Math.cos(angle) * distance).toFixed(1) + "px",
            animationDelay: .055 + n % 4 * .022 + "s",
          },
        }, n);
      }),
      method === "hari" ? jsx("path", {
        d: "M0 -48 3 -4 23 0 3 4 0 48 -3 4 -23 0 -3 -4Z", className: "ice-flash", fill: "white",
      }) : jsx("path", {
        d: "M0 -29C5 -20 -6 -16 4 -9Q10 -14 8 -19C28 6 5 12 0 12Q-19 9 -12 -9Q-9 -18 0 -29Z",
        className: "ember", fill: "#ffdb7f", stroke: "#ff985b", strokeWidth: 2,
      }),
      jsx("circle", { r: 6, fill: "#fffadd", stroke: color, strokeWidth: 2.5 }),
    ],
  });
}

// Each school draws its crest behind the portrait, on the same beat as the point.
function Crest({ school, step }) {
  const wind = school.id === "wind";
  const sun = school.id === "sun";
  const count = wind ? 3 : sun ? 12 : 2;
  const stroke = wind ? "M-176 58Q-93 -16 172 -55Q-60 -4 -176 58Z"
    : sun ? "M0 -87Q-27 -126 0 -171Q27 -126 0 -87ZM0 -100Q-13 -125 0 -149Q13 -125 0 -100Z"
    : "M-147 0A147 147 0 0 1 147 0C119 -123 -115 -154 -147 0Z";
  return jsx("svg", {
    viewBox: "-180 -180 360 360", className: "art-crest " + school.id, "aria-hidden": true,
    children: [
      jsx("circle", { r: 117, fill: "none", stroke: "currentColor", strokeWidth: 4, strokeDasharray: "1 8" }),
      jsx("circle", { r: 111, fill: "none", stroke: "currentColor" }),
      jsx("g", { transform: "rotate(" + (wind ? -8 : step * (sun ? 15 : 45)) + ")", children:
        Array.from({length: count}, (_, i) => jsx("g", {
          transform: wind ? "translate(0 " + (i - 1) * 39 + ")" : "rotate(" + 360 * i / count + ")",
          children: jsx("path", { d: stroke, className: "crest-stroke", fillRule: "evenodd",
            fill: !sun && i === 1 ? "#fff7d7" : "currentColor",
            style: { animationDelay: (sun ? i % 3 : i) * 45 + "ms" } }),
        }, i)),
      }, step),
    ],
  });
}

export function beatDuration(index, count, art, reduced, short = false) {
  if (short) return 140;
  if (reduced) return 500;
  if (index === count - 1) return 900;
  if (index === 0) return art ? 960 : 810;
  return 720;
}

// The reveal is presentation only. In particular, skipping and finishing the
// last beat use the same single transition to the patient's response.
export function TreatmentShow({ game }) {
  const [step, setStep] = useState(0);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const count = game.chosen.length;
  const [skipped, setSkipped] = useState(false);
  const finished = skipped || step >= count;
  const route = game.chosen.map(name => portraitPoint(find(game, name), game.caseDef.figure));
  const current = Math.min(step, count - 1);
  const last = current === count - 1;
  const school = game.techniqueResult.active ? game.techniqueResult.school : null;
  const schoolId = school?.id;
  const point = route[current];
  const name = point?.name;
  const method = game.methods[name];
  const callbackRef = useRef(game.resolveTreatment);
  useEffect(() => { callbackRef.current = game.resolveTreatment; }, [game.resolveTreatment]);
  useEffect(() => {
    if (finished) {
      const timer = setTimeout(() => callbackRef.current(), game.shortAnimation ? 0 : 220);
      return () => clearTimeout(timer);
    }
    playPoint(method, step, schoolId, last);
    vibrate(last ? 32 : method === "hari" ? 14 : 24);
    const timer = setTimeout(() => setStep(i => Math.min(i + 1, count)), beatDuration(step, count, !!schoolId, reduced, game.shortAnimation));
    return () => clearTimeout(timer);
  }, [count, step, method, finished, reduced, schoolId, last, game.shortAnimation]);
  const done = () => setSkipped(true);
  const previous = route.slice(0, current).filter(item => item.view === point.view);
  return jsx(Modal, {
    className: "performance " + method + (game.shortAnimation ? " short-show" : "") + (finished ? " ending" : ""), label: "施術の演出", onCancel: done,
    children: el("div", "performance-stage",
        el("div", "show-top", el("span", "cut-label", (school ? school.name + " 奥義" : "施術") + "　" + (current + 1) + " / " + count),
          jsx("button", { type: "button", className: "skip", onClick: done, disabled: finished, children: "演出をスキップ ≫" })),
        el("div", "show-art", school && jsx("div", {
          className:"art-flash "+school.id, style:{"--ink":school.color},
          children: [el("i","",school.mark),el("b","",school.art)] }),
          school && jsx(Crest, { school, step: current }),
          el("div", "orbit"),
          jsx(Character, { game, view: point.view, className: "stage-figure",
            children: [
              previous.map(item => jsx("circle", { cx: item.x, cy: item.y, r: 6, stroke: game.methods[item.name] === "hari" ? "#8de9ff" : "#ffc669", strokeWidth: 2, fill: "#fffbe0" }, item.name)),
              jsx(PointEffect, { point, prior: previous.at(-1), method, last }, current),
            ],
          })),
        jsx("div", { className: "point-title", role: "status", children: [
          jsx(MethodIcon, { method }), el("div", "", el("small", "", sideName(point.view) + "　" + methodName(method)), el("strong", "", name)),
        ] }, current),
        el("ol", "show-progress", game.chosen.map((item, i) => jsx("li", {
          "aria-current": i === current ? "step" : undefined,
          className: game.methods[item] + (i < current ? " played" : ""),
          children: [i < current && "✓ ", item],
        }, item)))),
  });
}

export function Adjustment({ game }) {
  const feel = game.adjustmentPlan;
  if (!feel) return null;
  const response = game.treatmentResponse;
  return jsx(Modal, {
    className: "method-modal", label: feel.prompt, onCancel: () => game.adjust(null),
    children: el("section", "method-panel adjust-panel",
      el("span", "cut-label", "患者さんの反応"),
      el("div", "adjust-line",
        jsx(Portrait, { figure: game.caseDef.figure, tone: game.caseDef.face, sex: game.caseDef.sex, mood: feel.warning ? "anxiety" : "hopeful", still: true, bust: true }),
        el("p", "", feel.reaction)),
      el("details","",el("summary","","今回の施術（"+response.history.length+"点）"),
        el("ol","",response.history.map(item=>el("li","",item.name,"（",methodName(item.method),"）")))),
      feel.warning && el("p","adjust-warning","追加せず、患者さんの状態と必要な対応を確認します。"),
      el("h2", "", feel.prompt),
      el("p", "", feel.record ? "次の診察に向けて、記録を一つ選びます。" : "反応を確かめ、追加の要否を判断しましょう。"),
      el("div", "adjust-picks", feel.options.map((option, i) => jsx("button", {
        type: "button", "aria-label": option.label, onClick: () => game.adjust(option),
        children: [jsx("span", { "aria-hidden": true, children: i + 1 }), option.label],
      }, option.id))),
      !feel.options.some(item=>item.id === feel.cancel.id) && jsx("button", { type: "button", className: "cancel-method", onClick: () => game.adjust(null),
        "aria-label": feel.cancel.label, children: feel.cancel.label })),
  });
}
