import { landmarkChoice } from "./LandmarkInteraction";
import styles from "./AtlasLandmarkInteraction.module.css";

type Reference = readonly [key: string, name: string, terms: readonly string[]];
const forearm: readonly Reference[] = [
  ["palmarisLongus", "① 長掌筋の腱", ["①長掌筋腱", "長掌筋の腱", "長掌筋腱", "①"]],
  ["flexorCarpiRadialis", "② 橈側手根屈筋の腱", ["②橈側手根屈筋腱", "橈側手根屈筋の腱", "橈側手根屈筋腱", "②"]],
  ["wristCrease", "手首のしわ", ["手首のしわ", "手首の横じわ"]],
];
const passages: Readonly<Partial<Record<string, readonly Reference[]>>> = {
  pc4: forearm, pc5: forearm, pc6: forearm, pc7: forearm,
  li4: [
    ["index-bone", "① 人差し指の中手骨", ["人差し指につながる骨", "人差し指の中手骨", "①"]],
    ["thumb-bone", "② 親指の中手骨", ["親指の中手骨", "②"]],
  ],
  st36: [
    ["patella", "① 膝蓋骨", ["①膝蓋骨", "膝蓋骨", "ひざのお皿", "①"]],
    ["tibia", "② 脛骨", ["②脛骨", "脛骨", "すねの骨", "②"]],
    ["tibialisAnterior", "③ 前脛骨筋", ["③前脛骨筋", "前脛骨筋", "③"]],
  ],
  lr3: [
    ["ray1", "① 第1中足骨", ["①親指につながる骨", "親指につながる骨", "第1中足骨", "①"]],
    ["ray2", "② 第2中足骨", ["②隣の指につながる骨", "その隣の指につながる骨", "第2中足骨", "②"]],
    ["dorsalArtery", "足の甲の動脈", ["足の甲の動脈"]],
  ],
};

export default function LandmarkPassage({ code, text }: { code?: string; text: string }) {
  const references = code && passages[code];
  if (!references) return text;
  const terms = new Map(references.flatMap(([key, name, words]) =>
    words.map(word => [word, { key, name }] as const)));
  const expression = new RegExp(`(${[...terms.keys()].sort((a, b) => b.length - a.length).join("|")})`, "g");
  return text.split(expression).map((part, index) => {
    const match = terms.get(part);
    return match
      ? <a key={index} href="#acupoint-diagram" {...landmarkChoice(match.key, match.name)}
          data-landmark-passage="" className={`atlas-source-link ${styles.passage}`}>{part}</a>
      : part;
  });
}
