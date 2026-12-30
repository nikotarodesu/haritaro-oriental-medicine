import { spotZoneIds } from "./exam-spots.mjs";
import {
  jsx, useState, useEffect, useRef, playSelect, vibrate, Portrait, visualClues,
  tongueFor, abdomenFor, pulseFor, pulseStrength, pulseWave, pulseBand,
} from "./engine.js";
import { Modal } from "./interlude.js";
import { TongueArt, PulseArt, AbdomenArt } from "./exam-art.js";

const el = (tag, className, ...children) => jsx(tag, { className, children });
const titles = { tongue: "舌診", pulse: "脈診", abdomen: "腹診", visual: "視診" };
const icons = {
  tongue: "M3 5q9-6 18 0M3 6q0 6 3 7V9q6-3 12 0v4q3-1 3-7M6 12v3a6 6 0 0 0 12 0v-3M12 9v6",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  abdomen: "M6 2c4 8-5 10-1 19m13-19c-4 8 5 10 1 19M8 8q4 2 8 0m-4 6v1M7 19q5-3 10 0",
  visual: "M2 12q10-15 20 0-10 15-20 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
};
export const ExamIcon = ({ kind }) => jsx("svg", {
  className: "exam-icon", viewBox: "0 0 24 24", "aria-hidden": true, fill: "none", stroke: "currentColor",
  strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", children: jsx("path", { d: icons[kind] }),
});

function Exam({ kind, hint, progress, equipment, stage, controls, onDone, onCancel, ready, action }) {
  return jsx(Modal, {
    label: titles[kind], className: "examination " + kind, onCancel,
    children: el("section", "exam-page",
      el("header", "exam-heading",
        el("h2", "", jsx(ExamIcon, { kind }), titles[kind]),
        el("span", "exam-count", progress),
        el("p", "", hint)),
      el("div", "exam-grid",
        el("div", "exam-stage", stage),
        el("div", "exam-controls", controls, equipment && el("p", "equipment", "◆ ", equipment))),
      el("footer", "exam-actions",
        jsx("button", { type: "button", className: "skip", onClick: onCancel, children: "やめる" }),
        jsx("button", { type: "button", className: "primary", disabled: !ready,
          onClick: () => { vibrate(15); onDone(); }, children: action ?? "記録して戻る" })) ),
  });
}

function reading(label, body) {
  return jsx("div", { className: "reading", role: "status", children: [el("strong", "", label), el("p", "", body)] });
}

function SpotExam({ kind, caseDef, level, branch, light, alreadySeen = [], onDone, onCancel }) {
  const [seen, setSeen] = useState(() => [...new Set(alreadySeen)].filter(id=>spotZoneIds(kind,caseDef).includes(id)));
  const [selected, select] = useState(null);
  const tongue = kind === "tongue" && tongueFor(caseDef);
  const detail = Math.min(3, level + (light ? 1 : 0));
  const zones = tongue ? [
    { id: "shape", label: "舌の形", reaction: tongue.shapeLabel },
    { id: "coat", label: "舌苔", reaction: tongue.coatingLabel },
    { id: "edge", label: "辺縁", reaction: tongue.redEdges ? "紅い" : tongue.teeth ? "歯の痕が並ぶ" : "目立つ変化なし" },
    { id: "tip", label: "舌先の色", reaction: tongue.bodyLabel },
  ] : abdomenFor(caseDef);
  const active = zones.find(zone => zone.id === selected);
  const choose = zone => {
    select(zone.id);
    setSeen(ids => ids.includes(zone.id) ? ids : [...ids, zone.id]);
    vibrate(14);
    playSelect();
  };
  const marker = (id, x, y, label) => {
    const index = zones.findIndex(zone => zone.id === id);
    const visit = () => choose(zones[index]);
    return jsx("g", {
      role: "button", tabIndex: 0, "aria-label": label, "aria-pressed": selected === id,
      transform: "translate(" + x + " " + y + ")", className: "spot-marker", onClick: visit,
      onKeyDown: event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); visit(); }
      },
      children: [
        jsx("circle", { r: 27, fill: "transparent" }),
        jsx("circle", { r: 17, fill: seen.includes(id) ? "#205f5c" : "#203c54", stroke: "#ffd57a", strokeWidth: 3 }),
        jsx("text", { textAnchor: "middle", y: 6, fill: "#fff", fontWeight: 700, fontSize: 18, children: index + 1 }),
      ],
    }, id);
  };
  const stage = tongue ? jsx(TongueArt, { tongue, face: caseDef.face, branch, level: detail, marker })
    : jsx(AbdomenArt, { zones, skin: caseDef.face.skin, seen, active, choose, level, branch });
  const picks = el("div", "zone-list", zones.map((zone, i) => jsx("button", {
    type: "button", onClick: () => choose(zone), "aria-pressed": selected === zone.id,
    children: [el("span", seen.includes(zone.id) ? "visited" : "", seen.includes(zone.id) ? "✓" : i + 1), zone.label],
  }, zone.id)));
  const feedback = active ? reading(active.label + "　" + active.reaction,
    [active.detail, seen.length === zones.length ? "すべての部位を確認しました。" : "まだ見ていない部位があります。"].filter(Boolean).join(" "))
    : reading("どこから診る？", "図の中でも、部位の名前でも選べます。");
  return jsx(Exam, {
    kind, onCancel, onDone: () => onDone([...seen], zones.length), stage, ready: !!active,
    action: seen.length < zones.length ? "確認した部位だけ記録" : "記録して戻る",
    progress: "確認 " + seen.length + " / " + zones.length,
    equipment: !level ? titles[kind] + "Lv.1で詳しい所見を記録できます。" : light ? "LED舌診ライト使用中" : null,
    hint: tongue ? "部位をタップして、色や形を見比べよう。" : "部位を押して、お腹の反応を確かめよう。",
    controls: [picks, feedback],
  });
}

export const Tongue = props => jsx(SpotExam, { ...props, kind: "tongue" });
export const Abdomen = props => jsx(SpotExam, { ...props, kind: "abdomen" });

export const cameraStops = [["顔", 46], ["首・肩", 110], ["腹・腰", 176], ["脚", 260], ["足元", 328]];
const clampCamera = value => Math.max(28, Math.min(372, Math.round(value)));

export function Inspection({ caseDef, skillLevel, branch, loupe, alreadyFound, onDone, onCancel }) {
  const [center, setCenter] = useState(46);
  const [found, setFound] = useState(alreadyFound);
  const [drag, setDrag] = useState(null);
  const clues = visualClues(caseDef);
  const radius = loupe ? 48 : 30;
  const level = Math.min(3, skillLevel + (loupe ? 1 : 0));
  const nearby = clues.filter(clue => Math.abs(clue.y - center) <= radius);
  const glow = level >= 2 && clues.some(clue => !found.includes(clue.id)
    && Math.abs(clue.y - center) < (level === 3 ? 110 : 78) * (branch === (clue.y <= 70 ? "face" : "body") ? 1.5 : 1));
  // Include all features in the focus area, even if two share a location.
  const discoveries = nearby.filter(clue => !found.includes(clue.id)).map(clue => clue.id);
  useEffect(() => {
    if (!discoveries.length) return;
    setFound(previous => [...new Set([...previous, ...discoveries])]);
    playSelect();
    vibrate(12);
  }, [discoveries]);
  const zone = center < 90 ? 0 : center < 150 ? 1 : center < 230 ? 2 : center < 310 ? 3 : 4;
  const view = jsx("div", {
    className: "lens" + (glow ? " glow" : ""), "aria-label": "患者さんの姿を上下に動かす",
    onPointerDown: event => {
      if (!event.isPrimary) return;
      setDrag({ y: event.clientY, center });
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: event => {
      if (!drag || !event.isPrimary) return;
      setCenter(clampCamera(drag.center + (drag.y - event.clientY) / 1.5));
    },
    onLostPointerCapture: () => { setDrag(null); },
    onPointerCancel: () => { setDrag(null); },
    children: [
      jsx("div", { className: "subject", style: { transform: "translateY(" + (-center * 1.5) + "px)" },
        children: jsx(Portrait, { figure: caseDef.figure, tone: caseDef.face, sex: caseDef.sex, still: true }) }),
      el("span", "reticle"), el("span", "lens-caption", cameraStops[zone][0]),
    ],
  });
  return jsx(Exam, {
    kind: "visual", onCancel, ready: found.length > 0, onDone: () => onDone([...found], clues.length),
    action: found.length < clues.length ? "発見した所見だけ記録" : "記録して戻る",
    progress: "発見 " + found.length + " / " + clues.length,
    hint: "上下にスワイプして、特徴を探そう。",
    equipment: loupe ? "ルーペで視野が広がっています" : null,
    stage: [view, jsx("input", { type: "range", min: 28, max: 372, value: center, "aria-label": "カメラの位置",
      "aria-valuetext": cameraStops[zone][0], onChange: event => setCenter(Number(event.target.value)) })],
    controls: [
      el("div", "camera-stops", cameraStops.map(([name, y], i) => jsx("button", {
        type: "button", "aria-pressed": zone === i, onClick: () => setCenter(y), children: name,
      }, name))),
      nearby.length ? reading(nearby.map(clue => clue.label).join(" ／ "), nearby.map(clue => clue.body).join(""))
        : reading(glow ? "近くに特徴がありそう" : "視点を動かしてみよう", "部位のボタンでも移動できます。"),
      el("div", "finds", clues.filter(clue => found.includes(clue.id)).map(clue => jsx("button", {
        type: "button", onClick: () => setCenter(clue.y), children: "✓ " + clue.label,
      }, clue.id))),
    ],
  });
}

export const depths = [0.16, 0.5, 0.84];
const bands = ["浮", "中", "沈"];

function Trace({ profile, beats, strength, rhythm }) {
  const path = [];
  const markers = [];
  for (let x = 0; x <= 320; x += 2) {
    const position = x / 90 + beats;
    const cycle = Math.floor(position);
    const phase = position - cycle;
    const irregular = Math.sin(cycle * 13.7) * profile.irregularity;
    const amplitude = pulseWave(phase, profile) * (1 + irregular);
    const y = 52 - 41 * amplitude * Math.min(1, strength * 2.3);
    path.push((x ? "L" : "M") + x + " " + y.toFixed(1));
    if (rhythm && strength > 0 && phase >= 0.14 && phase < 0.16 && Math.abs(irregular) > 0.07) {
      markers.push(jsx("circle", { cx: x, cy: y, r: 4, fill: "#ffd379" }, x));
    }
  }
  return jsx("svg", { viewBox: "0 0 320 64", className: "trace", "aria-hidden": true,
    children: [jsx("path", { d: path.join(" "), stroke: "#8af1d7", fill: "none", strokeWidth: 2.5 }), markers] });
}

export function samplePulse(prev, profile, level, duration, dt, pressure, sampling) {
  // Releasing returns the fingers to the surface without collecting any beats.
  if (!sampling && prev.depth === 0) return prev;
  const signal = pulseStrength(profile, pressure, level >= 2 ? 0.27 : 0.34);
  const band = pulseBand(pressure);
  return {
    depth: pressure, strength: pressure ? signal : 0,
    beats: prev.beats + (dt / 60000) * profile.rate,
    elapsed: sampling && signal > 0.12 ? Math.min(duration, prev.elapsed + dt) : prev.elapsed,
    seen: sampling && signal >= 0.1 && !prev.seen.includes(band) ? [...prev.seen, band] : prev.seen,
  };
}

// An interrupted hand contact is not a continuous press. Preserve the
// measurement already collected, but require a fresh press after leaving the
// tab or window. Explicit depth presets remain available for keyboard use.
export function watchPulseRelease(doc, win, release) {
  const visibility = () => { if (doc.hidden) release(); };
  doc.addEventListener("visibilitychange", visibility);
  win.addEventListener("blur", release);
  return () => {
    doc.removeEventListener("visibilitychange", visibility);
    win.removeEventListener("blur", release);
  };
}

export function Pulse({ caseDef, level, branch, stable, onDone, onCancel }) {
  const [profile] = useState(() => pulseFor(caseDef));
  const [readingState, setReading] = useState({ depth: 0, elapsed: 0, beats: 0, seen: [], strength: 0 });
  const [preset, setPreset] = useState(null);
  const touchRef = useRef(null);
  const updateTouch = next => {
    touchRef.current = next;
  };
  useEffect(() => watchPulseRelease(document, window, () => {
    // Update the ref synchronously, before any subsequent timer tick.
    touchRef.current = null;
  }), []);
  const { depth, elapsed, beats, seen, strength } = readingState;
  const speed = stable ? 0.85 : 1;
  const duration = (level >= 3 ? 2000 : level >= 2 ? 2500 : 3200) * speed;
  const pressTime = (level >= 3 || branch === "depth" ? 1150 : 1500) * speed;
  const complete = elapsed >= duration;
  const captured = seen.includes(pulseBand(profile.depth));
  const ready = complete && captured;
  const percent = Math.min(100, Math.floor(elapsed / duration * 100));
  const current = pulseBand(depth);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (ready) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(100, now - last);
      last = now;
      if (document.hidden) return;
      const touch = touchRef.current;
      setReading(prev => {
        const pressure = touch ? Math.min(1, Math.max(touch.drag, touch.depth + (now - touch.time) / pressTime))
          : preset === null ? Math.max(0, prev.depth - dt / 850) : depths[preset];
        return samplePulse(prev, profile, level, duration, dt, pressure, !!touch || preset !== null);
      });
    }, 50);
    return () => clearInterval(timer);
  }, [preset, ready, duration, level, pressTime, profile]);
  const beat = Math.floor(beats);
  const lastBeatRef = useRef(0);
  useEffect(() => {
    if (beat !== lastBeatRef.current && strength > 0.15) vibrate(strength > 0.5 ? 9 : 5);
    lastBeatRef.current = beat;
  }, [beat, strength]);
  const press = (y, time) => {
    setPreset(null);
    updateTouch({ y, depth, time, drag: depth });
  };
  const release = () => updateTouch(null);
  const signal = !reduced && !ready ? pulseWave(beats % 1, profile) * Math.min(1, strength * 1.6) : 0;
  const sampling = jsx("button", {
    type: "button", className: "pulse-pad", disabled: ready, "aria-label": "指を当てる（長押し）",
    onPointerDown: event => {
      if (!event.isPrimary) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      press(event.clientY, event.timeStamp);
    },
    onPointerMove: event => {
      if (touchRef.current && event.isPrimary) {
        const current = touchRef.current;
        updateTouch({ ...current, drag: Math.min(1, current.depth + (event.clientY - current.y) / 130) });
      }
    },
    onLostPointerCapture: release, onPointerCancel: release, onBlur: release,
    onKeyDown: event => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        press(0, event.timeStamp);
      }
    },
    onKeyUp: release,
    children: [jsx(PulseArt, { caseDef, depth, beat: signal }), el("span", "", ready ? "計測完了" : "ここを長押し")],
  });
  const instruction = ready ? reading("脈をつかんだ！", profile.labels.join(" ／ "))
    : complete ? reading("もう少し！", "別の深さも試して、脈の位置を探そう。")
    : reading(strength > 0.12 ? "脈を感じる…" : "脈を探そう", "「浮・中・沈」を選ぶと、その深さで指を止められます。");
  return jsx(Exam, {
    kind: "pulse", onCancel, ready, onDone: () => onDone(true),
    progress: "計測 " + percent + "％",
    hint: "手首の長押しや深さの選択で脈を探そう。",
    equipment: stable ? "脈枕で手首が安定しています" : null,
    stage: [sampling, jsx(Trace, { profile, beats: reduced ? 0 : beats, strength, rhythm: level >= 2 || branch === "rhythm" })],
    controls: [
      el("div", "pressure", jsx("span", { style: { left: (depth * 100) + "%" } }),
        (level >= 3 || (level >= 2 && branch === "depth")) &&
          jsx("i", { style: { left: (profile.depth * 100) + "%" }, title: "脈を感じやすい深さ" })),
      el("div", "depth-choice", bands.map((name, i) => jsx("button", {
        type: "button", "aria-pressed": i === current && depth > 0, disabled: ready,
        onClick: () => { release(); setPreset(i); playSelect(); },
        children: [name, el("small", "", ["浅く", "中くらい", "深く"][i]), seen.includes(i) && " ✓"],
      }, name))),
      jsx("progress", { max: duration, value: elapsed, "aria-label": "計測の進み具合" }),
      instruction,
    ],
  });
}
