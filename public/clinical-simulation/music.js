import { jsx, useEffect, useRef, getAudioContext } from "./engine.js";

const preference = "haritaro-clinical-sim:bgm";
export function readMusic() {
  try { return localStorage.getItem(preference) !== "off"; } catch { return true; }
}
export function saveMusic(enabled) {
  try { localStorage.setItem(preference, enabled ? "on" : "off"); } catch { /* Session only. */ }
}

export function MusicSwitch({ music, muted, onToggleMusic }) {
  return jsx("button", {
    type: "button", className: "music-switch", onClick: onToggleMusic,
    "aria-label": muted ? "ゲーム音全体をオンにしてBGMを再生" : "BGMのオン・オフ",
    "aria-pressed": muted ? undefined : music,
    "data-master-muted": muted ? "true" : undefined,
    title: muted ? "ゲーム音全体をオンにしてBGMを再生" : "BGMのオン・オフ",
    children: [jsx("span", { "aria-hidden": true, children: music && !muted ? "♫" : "♪" }), muted ? "音+BGM" : "BGM"],
  });
}

// An original eight-bar theme. Each column is an eighth note. Leave space for
// dialogue, with a second ending and a moving accompaniment during treatment.
const phrases = [
  [76, 0, 79, 81, 0, 79, 76, 0],
  [74, 0, 0, 72, 0, 0, 0, 0],
  [69, 0, 72, 0, 74, 76, 0, 0],
  [79, 0, 0, 0, 76, 0, 74, 0],
  [72, 0, 76, 79, 0, 0, 81, 0],
  [84, 0, 0, 81, 79, 0, 76, 0],
  [74, 0, 76, 0, 72, 0, 69, 0],
  [72, 0, 0, 0, 0, 0, 0, 0],
];
const harmony = [
  [48, 55, 64], [43, 55, 62], [45, 52, 60], [40, 52, 59],
  [41, 53, 60], [48, 55, 64], [38, 53, 57], [43, 55, 62],
];
const ending = [79, 0, 76, 0, 74, 0, 0, 0];
const pitch = note => 440 * 2 ** ((note - 69) / 12);

export function notesAt(step, phase) {
  const bar = Math.floor(step / 8) % 8;
  const tick = step % 8;
  const melody = bar === 7 && step % 128 >= 64 ? ending : phrases[bar];
  const [bass, low, high] = harmony[bar];
  const notes = [];
  if (tick === 0) notes.push([bass, 2.4, .06, "sine", .055]);
  if (tick === 2 || tick === 6) notes.push([tick === 2 ? low : high, 1.4, .027, "triangle", .05]);
  if (phase === "treatment" && tick % 2 === 1) notes.push([tick === 3 ? high : low, .56, .024, "sine", .015]);
  if (phase === "pattern" && tick === 4) notes.push([bass + 12, 1.5, .04, "triangle", .08]);
  const note = melody[tick];
  if (note) {
    const tone = phase === "pattern" ? note - 12 : note;
    notes.push([tone, 1.55, .061, "sine", .014], [tone + 12, .42, .011, "triangle", .008]);
  }
  return notes;
}

function voice(ctx, output, start, note, duration, volume, type = "sine", attack = .012) {
  const osc = ctx.createOscillator();
  const envelope = ctx.createGain();
  osc.type = type;
  osc.frequency.value = pitch(note);
  const gain = envelope.gain;
  gain.setValueAtTime(0, start);
  gain.linearRampToValueAtTime(volume, start + attack);
  gain.exponentialRampToValueAtTime(.0001, start + duration);
  osc.connect(envelope).connect(output);
  osc.start(start);
  osc.stop(start + duration + .02);
}

// Keep the last note ringing over the open screen, without holding up input.
export function playReward(kind) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = {
    high: [60, 67, 76, 79],
    perfect: [60, 64, 67, 72, 79, 84],
    level: [55, 62, 67, 71, 74, 79],
    skill: [72, 79, 83],
    mastery: [67, 72, 76, 84],
    trial: [60, 67, 72, 76, 79, 84],
    graduation: [55, 62, 67, 69, 71, 74, 72, 79],
    opening: [60, 64, 67, 72, 74, 79, 81, 84],
  }[kind];
  const now = ctx.currentTime;
  notes.forEach((note, i) => {
    const end = i === notes.length - 1;
    const time = now + i * (kind === "graduation" ? .15 : kind === "opening" ? .11 : .075);
    voice(ctx, ctx.destination, time, note, end ? .72 : .35, note >= 80 ? .042 : .067);
    if (end) voice(ctx, ctx.destination, time, note - 12, .65, .045, "triangle", .025);
  });
}

export function playInsight(kind) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Two answering bells resolve together when the two cards meet.
  const notes = kind === "pair" ? [[0, 64], [.08, 76], [.17, 67], [.24, 79], [.33, 60], [.33, 72], [.37, 84]]
    : kind === "ready" ? [[0, 72], [.075, 76], [.15, 84]] : [[0, 72], [.075, 79]];
  for (const [delay, pitch] of notes) voice(ctx, ctx.destination, now + delay, pitch,
    kind === "pair" ? .64 : .33, pitch > 80 ? .026 : .049);
}

export function playPoint(method, index, school, last) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const note = [60, 64, 67, 69, 72][index] ?? 72;
  const now = ctx.currentTime;
  if (school && index === 0) {
    const motif = { wind: [67, 79, 84], sun: [48, 55, 64], moon: [72, 64, 79] }[school];
    motif.forEach((tone, i) => voice(ctx, ctx.destination, now + i * .085, tone, .54, .04));
  }
  if (last) {
    [48, 55, 72].forEach((tone, i) => voice(ctx, ctx.destination, now + .08 + i * .045, tone, .76, .046));
  }
  if (method === "kyu") {
    voice(ctx, ctx.destination, now, note - 12, .95, .085, "triangle", .09);
    voice(ctx, ctx.destination, now + .13, note + 7, .85, .06);
  } else {
    voice(ctx, ctx.destination, now, note + 12, .78, .075);
    voice(ctx, ctx.destination, now + .055, note + 19, .47, .035);
  }
}

// Schedule against audio time. On backgrounding discard queued notes so the
// next visible beat is never a burst of missed notes.
export function startScore(ctx, phase) {
  const bus = ctx.createGain();
  bus.gain.value = .48;
  bus.connect(ctx.destination);
  let step = 0;
  let next = ctx.currentTime + .035;
  function queue() {
    const now = ctx.currentTime;
    if (next < now) next = now + .02;
    while (next < now + .35) {
      const scene = phase();
      for (const note of notesAt(step, scene)) voice(ctx, bus, next, ...note);
      step++;
      next += scene === "treatment" ? .30 : scene === "pattern" ? .34 : .38;
    }
  }
  queue();
  const timer = setInterval(queue, 120);
  return () => {
    clearInterval(timer);
    bus.gain.setTargetAtTime(0, ctx.currentTime, .03);
    setTimeout(() => bus.disconnect(), 160);
  };
}

export function useMusic(phase, enabled) {
  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  const active = enabled && phase !== "result";
  useEffect(() => {
    if (!active) return;
    let stop;
    function pause() { stop?.(); stop = undefined; }
    function resume() {
      if (document.hidden) return pause();
      const ctx = getAudioContext();
      if (ctx && !stop) stop = startScore(ctx, () => phaseRef.current);
    }
    resume();
    document.addEventListener("visibilitychange", resume);
    document.addEventListener("pointerdown", resume, true);
    document.addEventListener("keydown", resume, true);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", resume);
    return () => {
      pause();
      document.removeEventListener("visibilitychange", resume);
      document.removeEventListener("pointerdown", resume, true);
      document.removeEventListener("keydown", resume, true);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", resume);
    };
  }, [active]);
}
