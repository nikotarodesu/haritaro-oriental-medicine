import { jsx, useState, useEffect, useQueryClient, playBonus, playSelect, rank, availableSkills, Skills } from "./engine.js";
import { Modal } from "./interlude.js";
import { playReward } from "./music.js";
import { SkillFeedback, Stardust } from "./rewards.js";
import { paths, schools, train, trainingFor, masteryTitle, masteryRank, artReward } from "./mastery.mjs";

const el = (tag,className,...children) => jsx(tag,{className,children});
const button = (label, click, style="secondary") => jsx("button",{type:"button",className:style,onClick:click,children:label});

export function BasicSkills(props) {
  return el("div", props.celebration ? "basic-tree rising-level" : "basic-tree",
    jsx(Skills, props), props.celebration && jsx(Stardust, { wide: true }),
    jsx(SkillFeedback, { player: props.player }));
}

export function Academy({ player, level, onClose, celebration }) {
  const query = useQueryClient();
  const current = trainingFor(player,level);
  const [page, setPage] = useState(level >= 31 && !current.remaining ? "school" : "advanced");
  const [message, say] = useState("");
  const [latest, markLatest] = useState(null);
  const [reset, confirm] = useState(false);
  useEffect(() => { if (celebration) playReward("level"); },[celebration]);
  const spend = async (action,id,text) => {
    try { if (!await train(action,id)) return; }
    catch (error) { say(error instanceof Error ? error.message : "変更できませんでした"); confirm(false); return; }
    markLatest(action === "learn" ? id : null);
    if (action !== "learn") playBonus();
    say(action === "learn" ? "" : text);
    confirm(false);
    query.invalidateQueries({queryKey:["player"]});
  };
  if (page === "basic") return jsx(BasicSkills,{player,level,onClose});
  const nav = (key,label) => jsx("button",{type:"button","aria-pressed":key===page,
    onClick:()=>{setPage(key); markLatest(null); say(""); confirm(false); playSelect();},children:label});
  const advanced = el("section","",
    el("div","dojo-head",el("h2","","上級スキル"),el("b","","残り ",current.remaining," pt")),
    el("p","","Lv.19〜30で毎回1pt。好きな列を上から習得できます。"),
    el("div","branches",paths.map(([title,branch])=>el("section","branch",
      el("h3","",title),
      branch.map(([id,label,effect],i)=>{
        const learned = current.skills.includes(id);
        const open = !i || current.skills.includes(branch[i-1][0]);
        return jsx("button",{ type:"button", disabled:learned || !open || !current.remaining,
          className:learned ? (latest === id ? "learned new-skill" : "learned") : open && current.remaining?"learnable":"",
          onClick:()=>spend("learn",id),
          children:[el("b","",label),el("small","",effect),
            el("span","",learned?"◆ 習得済":!open?"◇ 前段が必要":current.remaining?"＋ 習得 1pt":level<19?"Lv.19〜":"未習得")]},id);
      })))),
    !!current.skills.length && (reset ? el("div","dojo-reset",button("振り直す",()=>spend("reset",null,"上級ポイントを戻しました")),button("やめる",()=>confirm(false)))
      : button("上級だけ振り直す（無料）",()=>confirm(true))));
  const styles = el("section","",
    el("div","dojo-head",el("h2","","流派と奥義"),el("b","",current.school?.name ?? (level<31?"Lv.31 解放":"流派を選ぼう"))),
    el("p","","流派は何度でも変更できます。得意な施術は症例に合ったツボと方法で判定。全点が合うと確認画面で奥義を1回使えます。追加XPはクリア時に獲得。"),
    el("div","schools",schools.map(s=>{
      const marks = player.training?.marks?.[s.id] ?? 0;
      const active = current.school===s;
      return jsx("section",{className:"school-card",style:{"--ink":s.color},"data-active":active,children:[
        el("header","",el("i","",s.mark),el("h3","",s.name),el("span","",masteryTitle(masteryRank(marks))," ",masteryRank(marks),"段")),
        el("p","","得意　",s.specialty,"で ＋",level>=35?4:2,"点"),
        el("b","","奥義　",s.art),el("p","",s.rule,"。",artReward(s,level,masteryRank(marks)).label),
        jsx("progress",{max:10,value:marks%10,"aria-label":s.name+"の熟練度"}),
        el("small","","次の段まで ",10-marks%10," 印"),
        jsx("button",{type:"button",disabled:active||level<31,className:active?"primary":"secondary",
          onClick:()=>spend("school",s.id,s.name+"に入門しました"),children:active?"◆ 選択中":level<31?"Lv.31 解放":s.name+"を選ぶ"}),
      ]},s.id);
    })),
    el("h3","","修業の道のり"),
    [[35,"得意な施術が ＋4点"],[40,"得意な施術で ＋10 XP"],[45,"奥義がさらに ＋2点"],[50,"奥義でさらに ＋15 XP"],[51,"開業後の熟練度が毎回 ＋1印"]].map(([lv,line])=>
      el("p","milestone",level>=lv?"◆ ":"◇ ","Lv.",lv,"　",line)),
    el("p","dojo-note","開業後、得意な施術でクリアすると1印。奥義・週末の目標達成で各＋1印。10印ごとに昇段して2,000円。奥義の獲得XPは1段ごとに＋3（最大＋15）。Lv.99のあとも昇段は続きます。"));
  return jsx(Modal,{className:"academy",label:"上級スキルと流派",onCancel:onClose,
    children:el("main","dojo",
      el("header","dojo-top",button(celebration?"閉じる":"← 拠点",onClose),el("b","","Lv.",level,"　",rank(level))),
      celebration && el("h1","level-burst", jsx(Stardust,{wide:true}), "LEVEL UP !"),
      jsx(SkillFeedback, { player }),
      el("nav","",nav("basic","基本 "+availableSkills(level,player.skillLevels)+"pt"),nav("advanced","上級 "+current.remaining+"pt"),nav("school","流派・奥義")),
      jsx("div",{role:"status",className:"dojo-message",children:message}),
      page==="school"?styles:advanced)});
}
