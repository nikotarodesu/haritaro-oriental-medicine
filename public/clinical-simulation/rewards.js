import { jsx, useState, useEffect, skillLevel, skillList, vibrate } from "./engine.js";
import { paths } from "./mastery.mjs";
import { playReward } from "./music.js";

export function scoreAward({ total, interrupted, gaveUp }) {
  if (interrupted || gaveUp || total < 90) return null;
  return total === 100 ? "perfect" : "high";
}

// Compare the two player snapshots after storage updates. Opening a tree or
// refunding points should not fire an unlock effect.
export function learnedSkill(before, after) {
  for (const { id, name } of skillList) {
    const level = skillLevel(after.skillLevels, id);
    if (level > skillLevel(before.skillLevels, id)) {
      return { name, detail: "Lv." + level, mastery: level === 3 };
    }
    const branch = after.skillBranches?.[id];
    if (branch && branch !== before.skillBranches?.[id]) {
      return { name, detail: "専門分岐", mastery: false };
    }
  }
  for (const [, branch] of paths) {
    for (const [id, name, detail] of branch) {
      if (after.training?.skills?.includes(id) && !before.training?.skills?.includes(id))
        return { name, detail, mastery: false };
    }
  }
  return null;
}

export function Stardust({ wide = false }) {
  const count = wide ? 20 : 12;
  return jsx("span", { className: "reward-dust", "aria-hidden": true,
    children: Array.from({ length: count }, (_, i) => {
      const angle = i * 2 * Math.PI / count;
      const radius = i % 2 ? 62 : 91;
      return jsx("i", { children: i % 3 ? "✦" : "◆", style: {
        "--x": Math.round(Math.cos(angle) * radius / 2) + "%",
        "--y": Math.round(Math.sin(angle) * radius / 2) + "%",
        animationDelay: (i % 4) * 38 + "ms",
      } }, i);
    }),
  });
}

function SkillNotice({ gain, dismiss }) {
  useEffect(() => {
    playReward(gain.mastery ? "mastery" : "skill");
    vibrate(gain.mastery ? 30 : 16);
    const timer = setTimeout(() => dismiss(null), 1650);
    return () => clearTimeout(timer);
  }, [gain, dismiss]);
  return jsx("div", { className: "skill-notice" + (gain.mastery ? " mastered" : ""), role: "status",
    children: [jsx(Stardust, {}), jsx("b", { children: "✦ " + gain.name + (gain.mastery ? "を極めた！" : "　習得！") }),
      jsx("span", { children: gain.detail })] });
}

export function SkillFeedback({ player }) {
  const [previous, setPrevious] = useState(player);
  const [gain, setGain] = useState(null);
  if (previous !== player) {
    setPrevious(player);
    setGain(learnedSkill(previous, player));
  }
  return gain && jsx(SkillNotice, { gain, dismiss: setGain }, gain.name + gain.detail);
}
