// Screen-only upgrade for the unlisted trial. The original lesson markup and
// the owner/review envelopes remain unchanged.
export const readerStyle = String.raw`
@media screen {
html.method-reader { scroll-padding-top: 86px; --method-paper:#fbf8f0; --method-ink:#203c35; --method-sage:#dbe8db; --method-gold:#9a5c2d; }
html.method-reader body { background:radial-gradient(ellipse at 45% -120px,#f1e6cd,transparent 620px),var(--method-paper); color:var(--method-ink); }
.method-reader #top { padding:26px 0 18px; border-bottom:1px solid #c6cbbc; }
.method-reader #top b { font-size:21px; }
.method-reader #top span { font-weight:650; color:#45655a; }
.method-reader #bar { display:none; }
.method-reader main > details:first-child { margin:9px 0 11px; border:0; background:transparent; padding:0; }
.method-reader main > details:first-child summary { padding:8px 4px; color:#4d615a; font-size:.82rem; }
.method-reader #roomTools { position:sticky; top:0; z-index:8; gap:5px; min-height:64px; margin:0 0 18px; padding:8px 7px; background:#fffdf7; border:1px solid #bccdbf; border-radius:0 0 12px 12px; box-shadow:0 8px 20px #203c3511; }
.method-reader #roomTools button { min-height:44px; }
.method-reader #roomTools #roomIndex { flex:none; padding:6px 8px; gap:6px; border:1px solid #b3c5b9; background:#edf4e9; border-radius:6px; white-space:nowrap; }
.method-reader #roomTools #roomIndex:before { width:13px; height:12px; flex:none; }
.method-reader #roomCount { font-size:11px; color:#405b51; }
.method-reader #methodMobileCode { display:none; padding-inline:4px; background:#dceadb; border-radius:4px; color:#214d3e; font-size:11px; font-weight:700; font-variant-numeric:tabular-nums; }
.method-reader #methodTitle { flex:1; min-width:0; font-size:13px; font-weight:650; padding-inline:6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.method-reader #methodSection { margin-inline-start:auto; background:transparent; border-color:transparent; }
.method-reader #methodMeter { position:absolute; inset:auto 10px 0; height:2px; background:#e4ebde; overflow:hidden; pointer-events:none; }
.method-reader #methodMeter i { display:block; height:100%; background:#446958; transform:scaleX(0); transform-origin:left; }
.method-reader #methodResume { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; margin-bottom:14px; padding:8px 12px; color:#255348; background:#e8f1e7; border-color:#b8cbbb; text-align:left; font-size:.86rem; }
.method-reader #methodResume span:last-child { color:#4d615a; font-size:.75rem; flex:none; }
.method-reader main :is(#hero,.cover) { background:linear-gradient(145deg,#153f35,#205749 60%,#1b4439); border-radius:18px 18px 10px 10px; outline-offset:-9px; outline-color:#e1c79175; box-shadow:0 13px 28px #233d2e19; }
.method-reader main :is(#hero,.cover) small { color:#f2d59e; }
.method-reader main :is(#hero,.cover) .meta { font-variant-numeric:tabular-nums; }
.method-reader main nav { margin:20px 0 28px; padding:10px 16px; gap:0 16px; background:#edf2e7; border:1px solid #d3dfce; border-radius:10px; }
.method-reader main nav a { color:#245145; border-color:#c5d5c6; }
.method-reader main nav a[aria-current=location] { color:#123f33; background:#dbe8db; }
.method-reader main .method-target { scroll-margin-top:0!important; }
.method-reader main h2 { color:#183d32; text-wrap:pretty; }
.method-reader main figure { box-shadow:0 5px 15px #173d3010; }
.method-reader #roomEnd { border-color:#b8cbbb; }
.method-reader #roomForward:not(:disabled) { background:#225547; color:#fffdf7; }
.method-reader #methodRail { display:none; }
.method-reader #methodDialog { margin:auto; border:1px solid #a7bcad; padding:0; max-height:min(86dvh,760px); width:min(680px,calc(100vw - 24px)); max-width:none; border-radius:14px; background:#fffcf6; color:#203c35; box-shadow:0 20px 80px #102a2452; overscroll-behavior:contain; }
.method-reader #methodDialog::backdrop { background:#102c25a8; }
.method-reader #methodDialogHead { position:sticky; top:0; z-index:2; display:flex; justify-content:space-between; align-items:center; padding:10px 15px; background:#eef4e9; border-bottom:1px solid #c4d4c4; font-weight:750; }
.method-reader #methodClose { min-width:66px; }
.method-reader #methodDialog .switcher { display:block; margin:0; background:transparent; border:0; padding:10px 14px 18px; }
.method-reader #methodDialog .switcher input { width:100%; min-height:44px; color:#163c31; background:#fff; border:1px solid #8eaa98; border-radius:6px; padding:8px 11px; font-size:16px; }
.method-reader #methodDialog .switcher [role=status] { display:block; color:#4d615a; font-size:13px; margin:5px 0 8px; }
.method-reader #methodDialog .switcher details { border:1px solid #cad7c9; margin:6px 0; background:#fffdf7; border-radius:8px; }
.method-reader #methodDialog summary { padding:10px 12px; color:#225547; font-weight:700; cursor:pointer; }
.method-reader #methodDialog .leaf { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2px; border-top:1px solid #e0e8dc; padding:3px 7px; }
.method-reader #methodDialog .leaf button { min-height:44px; min-width:0; line-height:1.45; font-size:14px; padding:6px 9px; text-align:left; }
.method-reader #methodDialog .leaf button[aria-pressed=true] { background:#225547; color:#fff; }
.method-reader #methodDialog .subs { grid-column:1/-1; display:grid; }
.method-reader #methodDialog .subs button { border-color:transparent; background:#f4f7ef; margin:2px 0; }
.method-reader :where(a,button,input):focus-visible { outline:2px solid #9a5c2d!important; outline-offset:2px; }
@media(min-width:1120px){
.method-reader :is(main,#top,footer) { width:746px; margin-left:max(32px,calc((100% - 1080px)/2)); }
.method-reader #methodSection,.method-reader main nav[aria-label="この講の中の目次"] { display:none; }
.method-reader #methodRail { display:block; position:fixed; top:118px; left:max(810px,calc((100% - 1080px)/2 + 784px)); width:268px; max-height:calc(100dvh - 150px); overflow:auto; padding:18px; border:1px solid #c4d1c2; border-radius:11px; background:#f1f5eb; overscroll-behavior:contain; }
.method-reader #methodRail small { display:block; color:#6b502f; font-size:11px; letter-spacing:.08em; }
.method-reader #methodRail b { display:block; margin:2px 0 9px; color:#234b3d; line-height:1.55; }
.method-reader #methodRail a { color:#315047; display:block; padding:8px 7px; min-height:40px; text-decoration:none; border-top:1px solid #d7e2d4; font-size:13px; line-height:1.55; }
.method-reader #methodRail a[aria-current=location] { background:#dceadb; font-weight:750; }
.method-reader #methodRail a:hover { text-decoration:underline; }
}
@media(max-width:620px){
.method-reader main,.method-reader #top,.method-reader footer { width:calc(100% - 24px); }
.method-reader #top { padding:16px 0 10px; }
.method-reader #methodTitle,.method-reader #roomTools #roomCount { display:none; }
.method-reader #roomTools #methodMobileCode { display:inline-block; }
.method-reader #roomTools { padding-inline:4px; gap:2px; min-height:57px; margin-bottom:12px; }
.method-reader #roomTools #roomIndex { padding-inline:5px; font-size:12px; gap:4px; }
.method-reader #roomTools #roomIndex:before { display:none; }
.method-reader #roomTools #roomSize { padding-inline:5px; font-size:12px; }
.method-reader #roomTools .step { width:32px; padding-inline:3px; }
.method-reader #methodSection { padding-inline:5px; font-size:12px; white-space:nowrap; }
.method-reader main nav { margin:14px 0 22px; padding:5px 9px; gap:0 10px; }
.method-reader main nav a { line-height:1.45; font-size:12px; }
.method-reader #methodResume { gap:6px; }
}
}

#studyIntro,#studyHub {font:15px/1.7 system-ui,sans-serif;color:#183e34;padding:16px;background:#e6efe6;border-radius:12px;margin:12px 0}
#studyIntro b,#studyHub b {display:block;font: bold 20px/1.55 serif;margin:4px 0}
#studyHub {margin:12px}
#studyHub button,#studyIntro button {font:inherit;min-height:44px;border:1px solid #99b6a7;border-radius:8px;padding:6px 11px;background:#fffef9;color:#174538;margin:4px 4px 0 0}
#studyHub button:hover,#studyIntro button,#studyHub button[aria-pressed=true]{background:#20584a;color:white}
#studyHub .graph {background:#fffef9;border-radius:10px;padding:14px;margin:12px 0;font-size:14px}

.method-reader .trialPlot {background:#fffef9;color:#183e34;border:1px solid #c7d8cd;border-radius:14px;padding:clamp(10px,3vw,22px);margin:18px 0;font:15px/1.65 system-ui,sans-serif;break-inside:avoid;scroll-margin-top:86px}
.method-reader .trialPlot small {color:#506e63;font-size:13px}
.method-reader .trialPlot b {display:block;font:bold 19px/1.55 serif;margin:5px 0 12px}
.method-reader .trialPlot .scaleTitle {font-size:14px;font-weight:650;margin:10px 0 2px}
.method-reader .trialPlot svg {display:block;width:100%;height:auto;max-width:490px;margin:0 auto;background:transparent}
.method-reader .trialPlot svg text {font:15px system-ui,sans-serif;fill:#193c33;font-variant-numeric:tabular-nums}
.method-reader .trialPlot .reading {background:#edf4ee;padding:10px 12px;border-left:3px solid #307864;font-size:14px}
#studyPanel .trialPlot {margin:12px -6px;padding:11px}
#studyHub small,#studyIntro small{color:#476359;font-size:13px}
#studyHub [hidden]{display:none!important}
@media screen {
.caseMode main > :not(#roomTools,#studyIntro,#methodResume,details),.caseMode #methodRail,.caseMode #roomTools :is(#roomSize,#roomPrev,#roomNext,#methodTitle,#methodSection,#methodMobileCode,#roomCount,#methodMeter),html:not(.caseMode) #studyIntro {display:none!important}
html.method-reader.caseMode body main,html.method-reader.caseMode #top,html.method-reader.caseMode footer{margin-inline:auto!important;max-width:none;width:min(940px,calc(100% - 24px))}
.caseMode #roomTools:after{content:"症例演習　／　全7例";font-size:13px;margin-left:auto;color:#45655a}
#caseReturn>div{width:100%;font:16px/1.7 system-ui,sans-serif}#caseReturn small{color:#426758;font-weight:bold}#caseReturn{padding:14px;background:#e4eee6;border-radius:12px;display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
#caseReturn button,#studyIntro button{border:1px solid #b1cabb;color:#225548;background:#fffdf8;border-radius:8px;font:600 14px/1.5 system-ui,sans-serif;min-height:44px;padding:8px 12px;cursor:pointer}
#studyIntro button:hover,#caseReturn button:hover,#studyIntro button[aria-pressed=true],#caseNext button:last-child{color:white;background:#20584a}
#studyIntro {background:transparent;padding:0;font:16px/1.85 system-ui,sans-serif}
#studyIntro p{margin:8px 0;font:inherit;color:inherit}
#studyIntro #methodLead{background:#163f36;color:#fffaf0;padding:clamp(18px,4vw,38px);border-radius:18px}
#studyIntro #methodLead small{color:#d4e7da;letter-spacing:.12em}
#studyIntro h1,#studyIntro h2{font:bold clamp(24px,3.5vw,34px)/1.5 "Yu Mincho",serif;color:inherit;letter-spacing:.015em;margin:8px 0}
#methodLead p{max-width:43em}
#methodFlow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 16px;margin:20px 0}
#methodFlow span{display:flex;align-items:center;gap:9px;border-top:1px solid #ffffff45;padding-top:6px;font-size:14px}
#methodFlow strong{font:20px Georgia,serif;color:#f6ce8d}
#studyIntro .reasonMap{padding:14px;margin:18px 0;border:1px solid #becfc3;background:#fffefa;border-radius:12px;scroll-margin-top:86px;font-size:15px}
.reasonMap summary{cursor:pointer;font-weight:bold;color:#184f44}
.theoryNodes{display:grid;grid-template-columns:repeat(5,1fr);margin:12px 0}
#studyIntro .theoryNodes button{margin:1px;padding:6px 2px;font-size:13px;line-height:1.4}
#studyIntro .theoryNodes svg{display:block;width:100%;max-width:68px;margin:auto;background:none;height:auto}
#studyIntro .mapDetail p{background:#e6f0e8;padding:12px;border-left:3px solid #397460}
#studyIntro #bodyGuide,#studyIntro .fieldLab{background:#fffef9;padding:clamp(14px,3vw,26px);border:1px solid #c9d8cb;border-radius:14px;margin:16px 0;scroll-margin-top:86px}
#studyIntro #bodyGuide svg{display:block;width:100%;height:auto;max-width:460px;margin:12px auto}
#bodyGuide summary{cursor:pointer;font-weight:bold;color:#215e4b;padding:12px 0;border-top:1px solid #cbd9cb}
#bodyGuide li{margin:10px 0}
#studyIntro .fieldLab .exercise{background:#e6efe7;padding:14px;border-radius:10px;margin:10px 0}
#studyIntro .fieldLab .guard{font-size:14px;border-left:3px solid #90693d;padding-left:10px}
#studyIntro .fieldLab .record{font-size:13px;color:#416252}
#studyIntro .levels button{font-size:13px;padding:6px}
#methodPicker{padding:20px 0 14px;scroll-margin-top:86px}
#studyIntro .caseStory{padding:18px 22px;background:#e3ede3;border-radius:14px 14px 0 0;border-top:4px solid #377961}
#studyIntro .caseStory h2{font-size:clamp(21px,3vw,27px)}
.methodRows{background:#fffef9;border:1px solid #d5dfd6;padding:0 clamp(12px,3vw,30px);border-radius:0 0 14px 14px}
.caseRow{display:grid;grid-template-columns:36px 1fr;gap:10px;padding:17px 0}
.caseRow+.caseRow{border-top:1px solid #dce7dd}
.caseRow span{display:grid;place-items:center;background:#e2ede3;color:#235949;width:34px;height:34px;border-radius:50%;font:17px Georgia,serif}
#studyIntro .caseRow b{font:700 16px/1.6 system-ui,sans-serif;color:#276253;margin:2px 0 4px}
#studyIntro .caseRow strong,#caseFeedback strong{display:block;font-size:18px;margin-bottom:6px}
#casePractice{background:#f3e9d7;border-radius:14px;padding:18px;margin:20px 0}
#caseFeedback:not(:empty){padding:14px 0 0}
#caseNext{border-top:1px solid #bfcdbf;padding:12px 0;margin-top:18px}
#studyHub .graph b{font-size:17px}
@media(max-width:650px){#methodFlow{grid-template-columns:1fr 1fr;gap:7px}#methodFlow span{font-size:12px;gap:4px;line-height:1.5}#methodFlow strong{font-size:15px}.caseRow{grid-template-columns:28px 1fr;gap:7px}.caseRow span{width:27px;height:27px;font-size:14px}#studyIntro .caseStory{padding:14px}}
}
#beautyLab{width:min(750px,96vw);height:92dvh;max-height:96dvh;padding:0;margin:auto;background:#fbfaf5;color:#193e38;border:0;border-radius:18px;overscroll-behavior:contain;font:16px/1.8 system-ui,sans-serif}
#beautyLab::backdrop{background:#0c2e2ad9}
#beautyLab header{position:sticky;top:0;background:#1c4941;color:white;display:flex;justify-content:space-between;align-items:center;padding:9px 14px;z-index:1}
#beautyLab .beautyWrap{padding:clamp(13px,4vw,32px)}
#beautyLab button,#beautyLab label{font:600 14px/1.55 system-ui,sans-serif;padding:10px;border-radius:9px;color:#224d43;background:#fff;border:1px solid #bfcfc5;min-height:44px;margin:3px;cursor:pointer}
#beautyLab button:disabled{opacity:.45;cursor:default}
#beautyLab label{display:flex;align-items:center;gap:9px;margin:10px 0}
#beautyLab input{width:20px;height:20px;flex:none;accent-color:#286554}
#beautyLab .beautyMenu{display:grid;grid-template-columns:repeat(3,1fr);margin:10px 0 20px}
#beautyLab .beautyMenu button{padding:5px}
#beautyLab button[aria-pressed=true],#beautyLab button:hover{background:#215f52!important;color:white!important}
#beautyLab header{width:100%;max-width:none;margin:0;box-sizing:border-box}
#beautyLab small{color:#416659;letter-spacing:0;font-size:13px}
#studyIntro #beautyEntry{background:#f4d8ae;color:#403018}
#beautyLab .beautyHero,#beautyLab blockquote,#beautyReport{padding:18px;background:#e3eee6;border-radius:14px;margin:14px 0}
#beautyLab h2{font:bold 24px/1.55 serif;margin:10px 0;color:#183f37}
#beautyLab h3{font-size:18px;color:#235549;margin:18px 0 6px}
#beautyLab summary{cursor:pointer;color:#20564b;font-weight:bold;padding:10px 0}
#beautyLab details{border-bottom:1px solid #d3dcd1;padding:6px}
#beautyLab svg{width:100%;height:auto;display:block;margin:12px auto;max-width:430px;background:none;font:13px system-ui;fill:#17392f}
#beautyLab svg.face{max-width:195px}
#beautyLab hr{margin:24px 0;border:0;border-top:1px solid #c4d4c8}
@media print{
body:has(#beautyLab[open])>*:not(#beautyLab),#beautyLab[open] header,#beautyLab[open] .beautyWrap>*:not(.beautyContent),#beautyLab[open] .beautyContent>*:not(#beautyReport){display:none!important}
#beautyLab[open]{position:static!important;display:block!important;height:auto;max-height:none;overflow:visible;width:100%}
#beautyLab[open]::backdrop{background:white}
#beautyLab[open] .beautyContent{font-size:0}
#beautyReport:not(.approved){display:none!important}
#beautyReport{font-size:16px;print-color-adjust:exact}
}

@media print{#caseReturn{display:none!important}}

@media print { #studyIntro,#methodDialog,#methodRail,#methodResume { display:none!important } }
`;

export const readerScript = String.raw`
(() => {
  const id = s => document.getElementById(s);
  const tools = id('roomTools'), menu = id('roomMenu'), index = id('roomIndex');
  if (!tools || !menu || !index || !document.createElement('dialog').showModal) return;
  const buttons = [...menu.querySelectorAll('.leaf > button[id^="go"]')];
  const chapters = [...document.querySelectorAll('main > section[id], main > #one')]
    .filter(chapter => chapter.querySelector('h1'));
  if (!buttons.length || !chapters.length) return;
  document.documentElement.classList.add('method-reader');
  const dialog = document.createElement('dialog');
  dialog.id = 'methodDialog';
  dialog.setAttribute('aria-labelledby','methodDialogTitle');
  dialog.innerHTML = '<div id="methodDialogHead"><span id="methodDialogTitle">講義目次</span><button id="methodClose" type="button">閉じる</button></div>';
  document.body.append(dialog);
  dialog.append(menu);
  index.setAttribute('aria-haspopup','dialog');
  index.setAttribute('aria-controls',dialog.id);
  const mobileCode = document.createElement('span');
  mobileCode.id = 'methodMobileCode';
  mobileCode.setAttribute('aria-hidden','true');
  index.append(mobileCode);
  const priorClose = () => { if (!menu.hidden) index.click(); };
  id('methodClose').onclick = priorClose;
  id('roomAll').onclick = () => index.click();
  dialog.addEventListener('cancel', e => { e.preventDefault(); priorClose(); });
  let restoreOverflow = '';
  let locked = false;
  const syncDialog = () => {
    if (!menu.hidden && !dialog.open) {
      dialog.showModal();
      restoreOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      locked = true;
      const input = menu.querySelector('input');
      if (menu.style.display!=='none' && matchMedia('(pointer:fine)').matches) input?.focus();
      else id('methodClose').focus();
    } else if (menu.hidden && dialog.open) {
      dialog.close();
      if (locked) document.documentElement.style.overflow = restoreOverflow;
      locked = false;
    }
  };
  new MutationObserver(syncDialog).observe(menu,{attributes:true,attributeFilter:['hidden']});
  const title = document.createElement('span');
  title.id = 'methodTitle';
  tools.insertBefore(title,id('roomSize'));
  const sectionButton = document.createElement('button');
  sectionButton.type = 'button'; sectionButton.id = 'methodSection'; sectionButton.textContent = 'この講';
  sectionButton.setAttribute('aria-label','この講の中の目次へ');
  tools.insertBefore(sectionButton,id('roomSize'));
  const meter = document.createElement('span');
  meter.id = 'methodMeter'; meter.setAttribute('aria-hidden','true'); meter.innerHTML = '<i></i>'; tools.append(meter);
  const rail = document.createElement('aside');
  rail.id = 'methodRail'; rail.setAttribute('aria-label','この講の中の目次');
  rail.innerHTML = '<small>この講の中</small><b></b><div></div>';
  document.body.append(rail);
  const resume = document.createElement('button');
  resume.id = 'methodResume'; resume.type = 'button'; resume.hidden = true;
  resume.innerHTML = '<span></span><span>読む位置のみ保存</span>';
  tools.after(resume);
  const key = 'haritaro-trial-reader-position-v1';
  let initial;
  try { initial = JSON.parse(localStorage.getItem(key) || 'null'); } catch {}
  let active = -1, points = [], links = [], chapterNav = null, dismissResume = false, frame = 0, stored = '';
  let holdPosition = false;
  const button = i => buttons[i];
  let currentChapter = null;
  const chapterLabel = i => (button(i)?.textContent || '').trim();
  function findTarget(name, chapter) {
    const node = name && id(name);
    return node && chapter?.contains(node) ? node : null;
  }
  const resumeIndex = initial?.lessonId ? buttons.findIndex(b => b.id===initial.lessonId) : initial?.i;
  function savedTarget() {
    if (!Number.isInteger(resumeIndex) || !button(resumeIndex)) return null;
    for (const chapter of chapters) {
      const match = findTarget(initial?.anchor,chapter);
      if (match) return match;
    }
    return null;
  }
  function paintResume() {
    const node = savedTarget();
    resume.hidden = !node || dismissResume;
    if (node) resume.firstElementChild.textContent = '続きから読む：'+chapterLabel(resumeIndex);
  }
  resume.onclick = () => {
    const node = savedTarget();
    if (!node) return;
    dismissResume = true;
    resume.hidden = true;
    if (active!==resumeIndex) button(resumeIndex)?.click();
    requestAnimationFrame(() => {
      if (!currentChapter?.contains(node)) return;
      const heading = node.querySelector('h2') || node;
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      scrollTo(0, scrollY + node.getBoundingClientRect().top - 86);
    });
  };
  function setup() {
    const next = buttons.findIndex(b => b.getAttribute('aria-pressed')==='true');
    const chapter = chapters.find(node => !node.hidden);
    if ((next===active && chapter===currentChapter) || next<0 || !chapter) return;
    active = next;
    currentChapter = chapter;
    chapterNav = chapter.querySelector('nav');
    if (!chapterNav) {
      const sections = Array.from(chapter.querySelectorAll('section[id]')).filter(section => section.querySelector(':scope > h2'));
      const cover = chapter.querySelector('#hero,.cover');
      if (sections.length && cover) {
        chapterNav = document.createElement('nav');
        for (const section of sections) {
          const a = document.createElement('a');
          a.href = '#'+section.id;
          a.textContent = section.querySelector('h2').textContent.trim();
          chapterNav.append(a);
        }
        cover.after(chapterNav);
      }
    }
    title.textContent = chapterLabel(active);
    const label = chapterLabel(active);
    document.title = "はり太郎メソッド｜" + label;
    const lessonCode = label.match(/^\d+[A-Z]?(?=\s|$)/)?.[0];
    frameLesson(lessonCode);
    mobileCode.textContent = lessonCode || String(active+1);
    index.setAttribute('aria-label','講義目次。現在：'+label+'。全'+buttons.length+'項目中'+(active+1)+'番目');
    rail.querySelector('b').textContent = chapterLabel(active);
    rail.lastElementChild.replaceChildren();
    points = [];
    links = [];
    if (chapterNav) {
      chapterNav.setAttribute('aria-label','この講の中の目次');
      chapterNav.tabIndex = -1;
      for (const original of chapterNav.querySelectorAll('a[href^="#"]')) {
        const target = findTarget(original.getAttribute('href').slice(1),chapter);
        if (!target) continue;
        target.classList.add('method-target');
        const a = original.cloneNode(true);
        a.removeAttribute('id');
        rail.lastElementChild.append(a);
        points.push(target); links.push([original,a]);
      }
    }
    rail.hidden = sectionButton.hidden = !points.length;
    queue();
  }
  sectionButton.onclick = () => {
    chapterNav?.scrollIntoView({block:'start'});
    chapterNav?.focus({preventScroll:true});
  };
  function sync() {
    if (active<0 || document.documentElement.classList.contains('caseMode')) return;
    const c = currentChapter.getBoundingClientRect();
    const scrollable = Math.max(1,c.height-innerHeight+110);
    meter.firstElementChild.style.transform='scaleX('+Math.max(0,Math.min(1,-c.top/scrollable))+')';
    let current = -1;
    points.forEach((p,i) => { if (p.getBoundingClientRect().top <= 145) current=i; });
    links.forEach((pair,i) => pair.forEach(a => i===current ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current')));
    if (current>=0 && scrollY>280 && !dialog.open && !holdPosition) {
      const value=JSON.stringify({lessonId:button(active).id,anchor:points[current].id});
      if (value!==stored) {
        stored=value;
        try { localStorage.setItem(key,value); } catch {}
      }
    }
  }
  function queue() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame=0; sync(); });
  }
  new MutationObserver(setup).observe(menu,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  id('roomSize').addEventListener('click', () => {
    const anchor = [...points].reverse().find(p => p.getBoundingClientRect().top <= 145);
    if (!anchor) return;
    const y = anchor.getBoundingClientRect().top;
    holdPosition = true;
    requestAnimationFrame(() => {
      scrollTo(0, scrollY + anchor.getBoundingClientRect().top - y);
      requestAnimationFrame(() => { holdPosition = false; queue(); });
    });
  }, true);
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);

  const intro=document.createElement('div');
  intro.id='studyIntro';
  resume.after(intro);
  const hub=document.createElement('div');
  hub.id='studyHub';
  hub.innerHTML='<small>はり太郎メソッド ｜ '+buttons.length+'講</small><b>何から学びますか？</b><div id="studyTabs"></div><div id="studyPanel"></div>';
  menu.before(hub);
  id('methodDialogTitle').textContent='学習一覧';
  index.firstChild.textContent='一覧 ';
  const panel=id('studyPanel');
  const actions=(root,text,fn)=>{
    const el=document.createElement('button');
    el.type='button'; el.textContent=text; el.onclick=fn; root.append(el);
    return el;
  };
  function jump(root,num,text,anchor){
    actions(root,text,()=>{
      id('go'+num).click();
      priorClose();
      requestAnimationFrame(()=>{
        const dest=id(anchor)||tools;
        dest.tabIndex=-1;
        dest.focus({preventScroll:true});
        scrollTo(0,scrollY+dest.getBoundingClientRect().top-(anchor?86:0));
      });
    });
  }
  // Case-first route through the original lecture library. Section references
  // point to the source reasoning, not a fixed protocol for a diagnosis.
  const cases=[
    {
      label:'腰痛',kind:'局所取穴',ref:[33,'s333'],theory:[26,'s262','本治と標治'],
      title:'朝食を作る途中で、腰を休めたくなる。',
      story:'右腰が重く、台所に立つと10分で座りたくなる。医療機関で評価を受けた慢性腰痛。本人は腰への穏やかな刺激を希望している。',
      safety:'前回の医療評価から変化がないか、脚の症状や排尿の異常などを確認する。新しい異常があれば施術の判断を止める。',
      goal:'朝食を作る20分間、途中で座らずに済むこと。',
      reason:'本人が示す右腰の一点が、立っているときのつらさと重なる。局所が関わる可能性と、長く立ち続ける作業の負担を分けて考える。',
      plan:'右腰の阿是穴を一つの候補にする',
      why:'阿是穴は、本人の訴えと重なる反応点を手掛かりにする選び方。今回は目の前のつらさを和らげる「標治」として考える。腎兪と位置が重なっても二重に数えず、訴えのない正中の腰陽関は保留する。',
      agree:'作業を分ける案も示す。局所への刺激を希望し適応が確認できれば、合意した範囲と実際に試した内容を分けて記録する。',
      review:'翌朝、同じ朝食の準備で最初に座るまでの時間を聞く。直後の痛みが軽くても10分のままなら、作業条件と見立てを見直す。',
      change:'腰に触られるのは不安だと言われたら？',options:['腰の刺激を弱くして続ける','局所案を外して相談する'],answer:1,
      explain:'本人が避けたいのは腰に触れること。刺激の強さを変えても解決しない。椅子を使う案や今回は見送る案を相談する。'
    },
    {
      label:'肩の痛み',kind:'配穴の組み立て',ref:[26,'s263'],theory:[26,'s261','治則・治法・配穴'],
      title:'袖は通せる。布を広げると肩が痛い。',
      story:'仕立職人。朝の着替えは楽になったが、仕事で大きな生地を広げると肩がつらい。手のツボを加える意味を聞かれた。',
      safety:'新しく指が動かしにくくなったなどの変化を確認する。変化があれば配穴の検討を中断し、医療評価を優先する。',
      goal:'作業台で生地を広げる動作を、途中でやめずに済むこと。',
      reason:'局所の負担に注目する見方と、手陽明大腸経のつながりから肩と手を関連づける伝統的な見方を比べる。',
      plan:'肩髃と合谷に、それぞれの役割を持たせる',
      why:'仕事の動作を優先するのが治則。滞りを仮定し、経絡の通りをよくして痛みを和らげる「通絡止痛」が治法の例。配穴では肩髃を局所、同じ経の合谷を遠隔の候補とする。経が共通することだけで併用は決めない。',
      agree:'本人が局所を希望する場合は、まず局所案について相談する。手の候補を足す前に、何がまだ困るのか、追加をやめる条件は何かを決める。',
      review:'同じ広さの生地で同じ動作を比べる。着替えの変化は別に聞く。',
      change:'肩には触れず、手なら相談したいと言われたら？',options:['合谷だけを候補に戻す','肩髃と合谷を組み合わせる'],answer:0,
      explain:'肩髃は本人の希望に合わない。合谷は手陽明のつながりを根拠とする仮説。遠隔でも目的が今の痛みなら標治と考えられる。'
    },
    {
      label:'首・肩こり',kind:'遠隔取穴',ref:[34,'s342'],theory:[276,'s2761','遠隔を選ぶ理由'],
      title:'首には触れずに、振り向きやすくしたい。',
      story:'午後の伝票入力で肩が重い。腕を机で支えると楽になる。右を向くと首の後ろが痛いが、首への直接刺激は避けたい。',
      safety:'手先が急に使いづらくなったり、歩行が変わったりしていないかを確認。新しい異常があれば施術を見合わせる。',
      goal:'仕事中に後ろを振り向けること。入力を続けられる時間も別に聞く。',
      reason:'作業姿勢による負担と、首の後面を手太陽小腸経の走行から読む仮説を置く。腕を支えたとき、どちらの訴えが残るかを聞く。',
      plan:'後面の動作痛が残るなら後谿を遠隔候補に',
      why:'首を避けたい希望があり、手への刺激なら検討できる場合の例。後谿は手太陽のつながりを手掛かりに選ぶ。側頸部を手少陽で考える外関や、局所の肩井を一律に加えない。',
      agree:'最初に腕の支え方を相談する。遠隔の提案にも本人の同意を得て、仕事環境の変更と施術を別々に記録する。',
      review:'直後は無理なく右を向けるか。翌週は同じ時間帯に入力を続けられたか。片方だけ変わったときも区別する。',
      change:'腕を支えるだけで、二つの困りごとが消えたら？',options:['予定通り後谿を使う','支え方を続けて様子を見る'],answer:1,
      explain:'すでに目標を満たすなら、追加で施術する目的を再確認する。残る課題がなければ終了も選べる。'
    },
    {
      label:'膝の痛み',kind:'手技鍼と鍼通電',ref:[275,'s2750'],theory:[275,'s2754','通院負担と刺激方法'],
      title:'階段を下りるとき、電気を加えたらもっと楽？',
      story:'変形性膝関節症で手技鍼を受け、少し楽になった。鍼通電への切り替えを考えているが、通えるのは月2回。',
      safety:'膝の状態の変化と医療機関での方針を確認。通電の適否を判断できない段階では切り替えない。',
      goal:'通勤で使う階段を下りるときのつらさを減らす。',
      reason:'手技鍼で目的に近づいているのか、負担に見合う変化が足りないのか。平地の歩きやすさと下り階段を分けて聞く。',
      plan:'手技鍼を続ける案と通電に替える案を比べる',
      why:'手技鍼では施術者が鍼を操作し、鍼通電では電気刺激を反復する。刺激を規則的に加えられることと、手技鍼から替えてさらに楽になることは別の問い。手技鍼との差を確かめる。',
      agree:'通院時間、費用、刺激の好みを確認。今の方法に満足しているなら通電の追加を急がず、見直す日を決める。',
      review:'普段の階段で感じる負担と、日常でできることを聞く。通う負担が利益を上回れば継続を再検討する。',
      change:'週3回の試験の結果を、月2回で約束できる？',options:['条件の違いを説明する','同じ通電なら同じと伝える'],answer:0,
      explain:'回数と間隔が違う。試験の条件を説明し、本人が無理なく通える範囲で選び直す。'
    },
    {
      label:'片頭痛',kind:'予防と医療連携',ref:[35,'s351'],theory:[35,'s352','局所と遠隔の組み合わせ'],
      title:'頭には触れず、片頭痛の予防を相談したい。',
      story:'医療機関で片頭痛の診断を受け、発作のない日に相談に来た。頭部への刺激に抵抗があり、手足なら検討したい。',
      safety:'いつもと違う経過を先に確認する。突然で数分以内に最悪となる頭痛なら、施術を止め、日本では119番で救急対応を求める。',
      goal:'4週間のうち、片頭痛で予定を変える日を減らす。',
      reason:'発作の回数が負担なのか、一回の発作が長く続くことが負担なのか。頭痛日誌で分ける。',
      plan:'担当医と予防方針を確認し、手足の候補を検討する',
      why:'第35講の試験では手の合谷と足の太衝を遠隔として、頭部や後頸部の点と組み合わせている。手足だけの案は本人の希望に沿う一方、試験の配穴とは異なる。',
      agree:'自己判断で薬を中止せず、担当医と相談する。希望と通院負担を確認し、鍼を追加しない案も残す。',
      review:'同じ4週間で頭痛日、予定を変えた日、薬を使った日を比べる。',
      change:'発作が月4回から2回に減ったら、頭痛の日数も半分？',options:['半分と記録する','一回何日続いたかを聞く'],answer:1,
      explain:'前月は各1日、今月は各3日なら、重なりがなければ4日から6日。何を数えたかで評価が変わる。'
    },
    {
      label:'冷え・睡眠',kind:'症状の順序',ref:[36,'s363'],theory:[24,'s243','四診と問診の順番'],
      title:'足が冷えて眠れない。先に起きたのはどちら？',
      story:'布団に入ると足の冷たさが気になり、寝つけない。本人は鍼を希望しているが、電気刺激は望んでいない。',
      safety:'強い痛み、新たな色の変化や急な左右差があれば医療評価を優先。続く不眠で日中も困る場合は医療相談を勧める。',
      goal:'布団に入ってから眠るまでの時間を短くしたい。',
      reason:'冷えが寝つきを妨げるのか、眠れずにいる間に足の冷たさに気づくのか。室温や寝具と一緒に、気づいた順を聞く。',
      plan:'寝具を見直し、三陰交を検討する理由を絞る',
      why:'三陰交は冷えを扱った試験で使われた候補。次髎への通電を含む試験でも十分な利益は確認されず、三陰交単独で睡眠が変わるとも言えない。',
      agree:'本人が望まない通電は外す。まず寝具の工夫を相談し、冷えと寝つきを分けて記録する。',
      review:'1週間後、足の冷たさと入眠時間を照合。寝つきが変わらなければ睡眠についての仮説を立て直す。',
      change:'明け方に目覚めて、初めて冷えに気づいたら？',options:['中途覚醒について聞く','冷えが原因と決める'],answer:0,
      explain:'冷えを自覚したのは覚醒後。目が覚める状況と翌日の生活への影響を先に確かめる。'
    },
    {
      label:'美容鍼',kind:'見送りの判断',ref:[47,'s472'],theory:[40,'s404','本人が選ぶ評価方法'],
      title:'撮影は来週。ほうれい線が気になる。',
      story:'一度で目立たなくしたい。顔写真を保管されることには抵抗がある。撮影が一番大切な予定だという。',
      safety:'小さな出血やあざが撮影日まで残る可能性を伝え、受け入れられる負担を確認する。',
      goal:'撮影当日、口元を気にせず話せること。',
      reason:'見た目の変化を求めているのか、人前での気がかりを減らしたいのか。変化をどう確かめたいかも聞く。',
      plan:'撮影を優先し、今回は顔への施術を見送る',
      why:'眉間を複数回で評価した研究から、ほうれい線が一回で消えるとは言えない。今回の期限と、あざを避けたい希望が判断を左右する。',
      agree:'写真を断れることを伝え、撮影後に改めて相談するか本人に選んでもらう。',
      review:'本人が望めば、話すことに集中できた場面を一つ聞く。形の評価とは分けて扱う。',
      change:'写真がなければ振り返れない？',options:['撮影への同意を求め続ける','会話中の気がかりを本人に聞く'],answer:1,
      explain:'目標は話すことへの集中。本人の経験を聞けば目標に沿った評価ができる。形の変化までは判断しない。'
    }
  ];

  const principles=[
    ['身体の見方','何を見ているか','体の動きや感覚は観察できる事実。経絡や証は、所見を整理する伝統的な枠組み。経の走行と神経の分布を同一視せず、どの見方を使ったかを書く。',[24,'s241','四診に戻る']],
    ['病態の仮説','別の説明はあるか','筋・筋膜への負荷、神経症状、温度や睡眠などを分ける。冷えだけで循環不全や気血の不足を決めず、時間の順序と別の説明を残す。',[24,'s242','病因と病機']],
    ['評価と弁証','何が違えば判断が変わるか','本人の訴え、動作で再現すること、触れて分かったことを分ける。伝統的な見立てには整合する所見と矛盾する所見を両方書く。安全上の疑問が残れば施術を保留する。',[25,'s250','八綱と弁証']],
    ['施術の設計','なぜその方法か','治則は優先する課題、治法は働きかけ方、配穴は各穴の役割。本治・標治は目的の違い、局所・遠隔は位置の違い。刺激方法はさらに別に選び、追加する理由がなければ増やさない。',[26,'s261','治則・治法・配穴']],
    ['再評価','何をもって考え直すか','初回に決めた生活場面を同じ条件で比べる。目標達成なら終了を相談。変化がなければ仮説を改め、条件が違えば判断を保留。新たな異常はどの段階でも安全確認に戻す。',[45,'s454','判断を変える条件']]
  ];
  // Each row follows the same five questions as the theory map.
  const bridges=[
    ['朝食の準備で10分立つと右腰が重い。','局所の反応か、立ち続ける負担か。','椅子を使うと作業は続くか。座った時間と自力で作れた範囲を分ける。','右腰の反応点を標治の候補に。正中に訴えがないため腰陽関を加えない。','20分作業できても家族が準備を代行したら、自立の達成とは分ける。'],
    ['上着の袖は通せるが、生地を広げると痛い。','肩の局所負担と、手陽明の経に沿った見方を並べる。','腕を上げる検査と布を横に広げる仕事で、同じ困難が出るか。','肩髃は局所、合谷は同経の遠隔。局所を断られたら肩髃を外す。','同じ布で確認。残る課題がなければ配穴を増やさない。'],
    ['入力中の重さと振り向いたときの痛み。','腕の支持不足か、後面に残る動作痛か。','腕を支えた状態で二つの訴えを別々に聞く。','後面が残り遠隔を望む場合に後谿を検討。側面を想定した外関は保留。','支持だけで解消すれば追加施術を見送る。'],
    ['平地は歩けても階段の下りがつらい。','現行の方法で生活目標に近づいているか、負担だけが増えているか。','普段の下り階段と通院の負担を聞く。','手技鍼から鍼通電への変更に必要なのは両者の直接比較。刺激の強さから選ばない。','階段の変化と費用を比較し、変更を続ける意味を相談する。'],
    ['診断済みの片頭痛で予定を変える。','発作が多いのか、一回が長いのか。','同じ4週間で発作数、頭痛日、服薬日を照合する。','担当医と予防方針を確認。手足だけの配穴は試験の組み合わせと区別する。','予定の変更が減っても服薬が増えたら両方を共有する。'],
    ['就床時に足が冷たく感じる。','冷えが先か、眠れない時間が先か。','冷えを自覚した時刻と就床・覚醒の順を聞く。','寝具の調整から相談。冷えの研究だけで三陰交を不眠の処方にしない。','温かくても眠れなければ睡眠の評価へ戻る。'],
    ['撮影が迫り口元が気になる。','形を変えたいのか、会話に集中したいのか。','撮影までの期限と許容できない不利益を確認。','あざを避ける希望を優先し施術を延期。眉間の研究は転用しない。','会話への集中は自己評価できる。形の変化を推定しない。']
  ];
  function theoryMap(host,i){
    const wrap=document.createElement('div');
    wrap.className='reasonMap';
    wrap.innerHTML='<b>はり太郎メソッドの理論地図</b>五つの視点で考え、六段階で実践します。数字を選ぶと、この症例での使い方が分かります。<div class="theoryNodes"></div><div class="mapDetail" aria-live="polite"></div>';
    host.append(wrap);
    const nav=wrap.children[1],out=wrap.children[2];
    function select(j){
      const [title,q,why,ref]=principles[j];
      [...nav.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(j===k)));
      out.innerHTML='<small>理論 '+(j+1)+'　／　実践 '+['①安全・②目標','③仮説','①安全・③仮説','④比較・⑤合意','⑥再診'][j]+'</small><b>'+q+'</b>'+why+'<p><strong>'+cases[i].label+'の例</strong>　'+bridges[i][j]+'</p>';
      routeButton(out,ref,ref[2]+' →');
      if(j<4)actions(out,'次の視点 →',()=>select(j+1));
    }
    principles.forEach(([name],j)=>{
      actions(nav,'',()=>select(j));
      nav.lastChild.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 36"><path d="M0 18H60" stroke="currentColor"/><circle cx="30" cy="18" r="15" stroke="currentColor" fill="white"/><text x="30" y="23" text-anchor="middle" fill="#164e42" font-size="15">'+(j+1)+'</text></svg>'+name;
    });
    select(0);
  }
  function transfer(host){
    const box=document.createElement('details');
    box.className='reasonMap';
    box.innerHTML='<summary>修了演習 ｜ 初めての症例で判断する</summary><p>架空例。花屋で花束を包むと肩が重い。首には触れてほしくない。今日は「腕を台に置けば仕事ができる」と話す。</p><div></div>';
    host.append(box);
    const questions=[
      ['施術の候補を出す前に？','新たな手の使いづらさや歩行の変化を聞く','肩の硬さから使う穴を決める',0,'新しい異常があれば施術を見合わせ、医療評価を優先する。'],
      ['新しい異常はない設定。何を目標にする？','肩の硬さをなくす','いつもの花束を途中で休まず包む',1,'本人が取り戻したい仕事を比較の単位にする。'],
      ['二つの見方をどう分ける？','腕の支持で変わる重さと、振り向くと残る痛みを分ける','どちらも同じ経の問題と決める',0,'仕事の負担と首の動作痛を別々に確かめる。'],
      ['腕を支えると症状が消えた。次の提案は？','後谿を必ず追加','支持を続け、追加施術は見送る案を相談',1,'遠隔を選べることと、今その施術が必要なことは別。'],
      ['本人は支持だけを希望。記録は？','提案した遠隔案も施術済みとする','提案と実際に合意した工夫を分ける',1,'実施したことを明確に残す。'],
      ['翌週は仕事量が半分。楽だったら？','同じ仕事量で確認するまで判断を保留','施術効果が続いたと判定',0,'仕事量が異なるうえ、この例では鍼を実施していない。']
    ];
    const page=box.lastChild;
    page.setAttribute('aria-live','polite');
    const missed=[];
    function render(n){
      if(n===0)missed.length=0;
      if(n===questions.length){
        page.innerHTML='<b>初回正答 '+(6-missed.length)+' / 6</b>'+(missed.length?'復習する項目　'+missed.join('、'):'六段階を一通り確認できました。')+'<p>最後に、選んだ案、外した案、考えを変える条件を自分の言葉で説明してください。得点はこの演習内の理解度です。</p>';
        actions(page,'もう一度解く',()=>render(0));return;
      }
      const [q,a,b,key,note]=questions[n];
      page.innerHTML='<small>問 '+(n+1)+' / 6</small><b>'+q+'</b>';
      [a,b].forEach((label,k)=>actions(page,label,()=>{
        if(k!==key)missed.push(methodSteps[n]);
        page.innerHTML='<b>'+(k===key?'正解':'見直すポイント')+'　'+methodSteps[n]+'</b>'+note+'<br>';
        actions(page,n===5?'結果を見る':'次の問いへ',()=>render(n+1));
      }));
    }
    render(0);
  }

  const root=document.documentElement;
  const brand='はり太郎メソッド';
  const methodSteps=['安全を確認する','生活の目標を決める','二つの見方を比べる','施術と見送りを比べる','合意して記録する','再診で見直す'];
  const routeButton=(rootNode,ref,text)=>jump(rootNode,ref[0],text,ref[1]);
  id('top').innerHTML='<b>はり太郎メソッド</b><span>鍼灸の臨床判断を学ぶ　／　試読版</span>';
  intro.innerHTML='<div id="methodLead"><small>はり太郎メソッド　／　症例演習</small><h1>同じ痛みでも、選ぶ施術は変わる。</h1><p>一つの場面を選び、条件を変えて反応を読む。一穴ごとに理由を持ち、その場と暮らしの二度、確かめる。</p><div id="methodFlow"></div><div id="principles"></div></div><div id="methodPicker"><b>症例から学ぶ</b><div id="caseChoices"></div></div><div id="workedCase"></div>';
  id('methodFlow').innerHTML=methodSteps.map((label,i)=>'<span><strong>0'+(i+1)+'</strong>'+label+'</span>').join('');
  actions(id('principles'),'身体観と施術原則',()=>id('bodyGuide').scrollIntoView());
  actions(id('principles'),'症例で練習',()=>id('methodPicker').scrollIntoView());
  routeButton(id('principles'),[45,'s451'],'六段階の考え方を読む →');
  actions(id('principles'),'理論から学ぶ',()=>{choose(3);index.click()});
  actions(id('principles'),'症例の理論地図',()=>intro.querySelector('.reasonMap').scrollIntoView());
  actions(id('principles'),'修了演習',()=>{const box=intro.querySelector('details.reasonMap');box.open=true;box.scrollIntoView()});
  // Teaching model, not a diagnostic classification. Each pair changes one
  // condition of the same fictional case. Keep the reasoning with the choice.
  const comparisons=[
    ['立つ時間','いつもの朝食を用意する','右腰の重さ','最初に座るまでの時間',
      ['右腰に普段のつらさと重なる場所があり、本人も局所を希望。','局所を検討','右腰の阿是穴を標治の候補に絞る。','本人が示す場所と訴えが重なる。正中に訴えがないので腰陽関は保留。'],
      ['同じ場所を示すが、腰には触れてほしくない。','作業を調整','腰への刺激を外し、座って下ごしらえをする案を相談。','局所の所見は同じでも同意の範囲が違う。遠隔を自動で代用せず、立ち続けることと朝食を完成することのどちらを優先するか聞く。'],
      '直後は軽い。翌朝も10分で座った。','局所の感覚だけが変化。立ち仕事の時間は変わらない。作業を分ける案を再検討する。'],
    ['触れてよい場所','作業台で生地を広げる','広げる途中のつらさ','同じ幅の布を扱えるか',
      ['肩周囲だけがつらく、本人は肩への施術を希望。','局所を検討','肩髃を局所の候補とし、合谷は保留。','治則は仕事の支障を減らすこと。局所に絞ると、何を試したかが明確になる。'],
      ['同じ動作がつらい。肩を避け、手なら検討したい。','遠隔を検討','手陽明大腸経のつながりから合谷を候補にする。','通絡止痛という伝統的な治法から立てる仮説。肩髃との併用が必要とまでは言えない。'],
      '上着は着られたが、布を広げる作業は中断した。','改善した動作と仕事の目標が違う。作業台の高さや布の幅を確かめ、同じ仕事で再評価する。'],
    ['腕の支え','伝票入力中に右を振り向く','振り向くときの痛み','次の勤務で休憩までの時間',
      ['腕を支えると重さは消えたが、首の後ろはまだ痛い。首への刺激は避けたい。','遠隔を検討','手への刺激を希望するなら、後谿を候補に残す。','首の後面と手太陽のつながりを仮定。側面を想定した外関を足す根拠は乏しい。'],
      ['同じ姿勢で腕を支えると、重さも後ろの痛みも消えた。','環境を調整','腕の支持を続け、追加施術を見送る案を相談。','仕事の条件を変えるだけで目的を満たせるか確かめる。'],
      '振り向きやすいが、翌日の入力は25分で休憩した。','回旋の変化を勤務全体へ広げて解釈しない。入力時間が課題なら環境と休憩を再検討する。'],
    ['通院の負担','通勤で階段を下りる','下り始めのつらさ','いつもの階段で休む回数',
      ['手技鍼での変化に満足し、通院を増やしたくない。','変更を保留','通電を加えず、今の方法の終了時期も相談。','目的を満たすなら刺激を増やす理由を改めて問う。'],
      ['手技鍼では階段がつらいまま。ほかの方法を比較したい。','方法を再検討','手技鍼と鍼通電を直接比べた資料と、通える頻度を照合。','偽鍼との差だけでは切り替えの利益は分からない。適否と費用、希望を確かめるまで変更しない。'],
      '院内では楽だったが、翌週はエレベーターだけを利用した。','階段を試す機会がなかった。改善も無効も決めず、普段の機会に確認する。'],
    ['発作の長さ','予定を変えずに過ごす','日誌で確認した発作数','4週間の頭痛日と予定変更日',
      ['前月は1日ずつ4回。今月は1日ずつ2回。','日数の減少を記録','頭痛日は4日から2日。予定の変更と服薬日も聞く。','発作の日が重ならない設定。頭痛日数は減ったが予防方針は担当医と確認。'],
      ['前月は同じ。今月は3日ずつ2回。','負担を再評価','頭痛日は4日から6日。日誌を担当医と共有する。','回数は半減しても日数は増加。薬を自己判断で変えず、鍼の追加も改めて相談。'],
      '頭痛の日数は同じで、欠勤は減り、薬を使う日は増えた。','三つの経過を別々に記録。欠勤の変化だけで薬を減らせるとは判断しない。'],
    ['気づいた順序','布団に入ってから眠る','足先の冷たさ','寝つくまでの時間と翌日の眠気',
      ['入床直後から足の冷えが気になり寝つけない。','就床条件を確認','室温や寝具と冷たさの関係を聞く。','冷えが先でも原因とは限らない。三陰交を睡眠の定型配穴にしない。'],
      ['寝ついた後で目が覚め、その時初めて冷たさに気づいた。','覚醒を評価','中途覚醒と日中の困りごとを優先して聞く。','覚醒より先に冷えが生じた証拠がない。冷えへの刺激を増やす根拠にはならない。'],
      '冷たさは軽くなったが入眠には前より5分長くかかった。','睡眠の目標を再確認。生活への影響が続くなら医療相談も選択肢にする。'],
    ['大切な予定','撮影で話すことに集中する','本人が気にする口元','会話に集中できた場面',
      ['大切な撮影は来週。あざが残るのは避けたい。','延期を相談','撮影を優先して、今回は見送る。','あざが残らない保証はできない。写真も同意なく残さない。'],
      ['撮影は終了。写真を残さず、今後の方針を考えたい。','希望を再確認','外見の変化と会話中の気がかりのどちらが目標か確認。','期限の制約が消えても同意は別。一度の施術で形が変わると約束しない。'],
      '形の変化は分からないが、会話に集中できた。','本人の生活上の変化として記録する。しわの変化や施術の因果関係は推定しない。']
  ];
  const guide=document.createElement('div');
  guide.id='bodyGuide';
  id('methodLead').after(guide);
  guide.innerHTML='<small>はり太郎の身体観　／　試読稿</small><b>身体は、場面と条件の中で変わる。</b>同じ肩でも、腕を机に置くだけで重さが消える人がいます。はり太郎は「どこがつらいか」に「何をしているときか」「何を変えると違うか」を重ねて、その人の身体を読みます。'+
  '<svg role="img" aria-label="場面を決め、条件を一つ変え、反応を見て場面に戻る" viewBox="0 0 320 105"><defs><marker id="bodyTip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#966431"/></marker></defs><path d="M91 32H112 M206 32H226 M274 58V82H47V59" stroke="#966431" stroke-width="2" fill="none" marker-mid="url(#bodyTip)" marker-end="url(#bodyTip)"/>'+
  [['場面','伝票入力'],['条件','腕を支える'],['反応','重さが消える']].map(([a,b],i)=>'<g transform="translate('+(2+i*113)+' 6)"><rect width="90" height="52" rx="9" fill="#dfede1"/><text x="45" y="21" text-anchor="middle" font-weight="bold" fill="#143f35">'+a+'</text><text x="45" y="40" text-anchor="middle" font-size="12" fill="#204f41">'+b+'</text></g>').join('')+'<rect x="74" y="70" width="172" height="25" fill="#fffef9"/><text x="160" y="86" font-size="13" text-anchor="middle" fill="#825525">次の勤務でも確かめる</text></svg>'+
  '<details><summary>三つの視点で、同じ訴えを読む</summary><p><strong>構造</strong>　腕をどこで支え、どの動作で肩に負担がかかるか。体の位置と動きを観察します。</p><p><strong>機能と時間</strong>　仕事の開始から何分で重くなり、休むとどう変わるか。疲れ方や回復の経過を追います。</p><p><strong>東洋医学</strong>　四診の情報から証を考え、経の走行から配穴候補を挙げます。経絡と神経は区別し、観察と理論が合わないときは仮説を保留します。</p></details>'+
  '<details><summary>施術を決める五つの原則</summary><ol><li><strong>安全と同意が先。</strong> 新しい危険な変化や拒否があれば、どの段階でも立ち止まる。</li><li><strong>一場面に絞る。</strong> 困る動作と本人が取り戻したいことを一文にする。</li><li><strong>変える条件は一つずつ。</strong> 局所の所見と環境の影響を比較する。反応だけで原因を断定しない。</li><li><strong>一穴ごとに役割を書く。</strong> 局所は訴えとの一致、遠隔は選ぶ理論と希望、全身への提案は複数の所見を根拠にする。理由が重なる穴は増やさない。</li><li><strong>二つの時点で確かめる。</strong> その場の反応と後日の生活を分ける。変わらなければ強さや本数を増やす前に見立てを戻す。</li></ol></details>'+
  '<details><summary>この教材の成り立ちと限界</summary>整動鍼の動きへの着眼、マッケンジー法の反応に基づく再評価、公文式の小さな段階で学ぶ考え方を参考に編集しました。三者の公式講座・認定ではありません。この身体観は臨床判断を練習するための教育仮説です。独自の治療効果や診断精度は未検証です。</details>';
  const progress=cases.map(()=>[0,0,0]);
  function workshop(area,i){
    const [condition,task,now,later,a,b,result,review]=comparisons[i];
    const card=document.createElement('div');
    card.className='fieldLab';
    area.querySelector('.caseStory').after(card);
    card.innerHTML='<small>判断の練習　／　架空例</small><b>「'+condition+'」が変わると、選択はどう変わる？</b><p class="guard"></p><div class="levels"></div><div class="exercise" aria-live="polite"></div><div class="record"></div>';
    card.querySelector('.guard').textContent=cases[i].safety;
    const nav=card.querySelector('.levels'),out=card.querySelector('.exercise'),record=card.querySelector('.record');
    function paint(){
      [...nav.children].forEach((btn,n)=>btn.textContent=(progress[i][n]?'✓ ':'')+['1 観察','2 選択','3 再評価'][n]);
      record.textContent='この画面での達成　'+progress[i].filter(Boolean).length+' / 3　・　全症例 '+progress.flat().filter(Boolean).length+' / 21';
    }
    function lesson(n){
      [...nav.children].forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===n)));
      out.replaceChildren();
      const scenarios=[
        ['目標は「'+task+'」。後日の生活で何を記録する？',[later,now],0,'その場の所見は「'+now+'」。生活での変化は「'+later+'」で確かめる。'],
        [b[0],[a[1],b[1]],1,b[2]+b[3]],
        [result,['結果が出たので同じ方針を続ける','条件と目標を照合し直す'],1,review]
      ];
      const [q,opts,correct,why]=scenarios[n];
      out.innerHTML=(n===1?'<p><strong>条件Ａ</strong>　'+a[0]+'<br>'+a[2]+a[3]+'</p>':'')+'<b>'+['観察する指標','条件Ｂならどうする？','再診の記録'][n]+'</b>'+q+'<br>';
      const feedback=document.createElement('div');
      for(const k of (i+n)%2?[1,0]:[0,1])actions(out,opts[k],()=>{
        feedback.replaceChildren();
        if(k!==correct){feedback.textContent=['その場の反応と翌日の生活を分けてみましょう。','条件Ａから変わった言葉を探してください。','目標を確かめる機会があったかも確認します。'][n];return}
        progress[i][n]=1;paint();
        feedback.innerHTML='<p><strong>判断の根拠</strong>　'+why+'</p>';
        if(n<2)actions(feedback,'次の練習 →',()=>lesson(n+1));
        else feedback.insertAdjacentHTML('beforeend','<strong>引き継ぎの例</strong><br>目標　'+task+'<br>条件Ｂでの提案　'+b[2]+'<br>見直す指標　'+later+'<br><small>実施の有無と同意は別に記録します。</small>');
      });
      out.append(feedback);paint();
    }
    for(let n=0;n<3;n++)actions(nav,'',()=>lesson(n));
    lesson(0);
  }

  const homeShortcut=document.createElement('div');
  homeShortcut.id='caseReturn';
  intro.after(homeShortcut);
  const readerLabel=()=>brand+'｜'+chapterLabel(active);
  function toReader(){
    root.classList.remove('caseMode');
    document.title=readerLabel();
    frameLesson(chapterLabel(active).split(/\s/)[0]);
    index.setAttribute('aria-label','一覧を開く。現在：'+chapterLabel(active));
    queue();
  }
  buttons.forEach(b=>b.addEventListener('click',toReader));
  resume.addEventListener('click',toReader,true);
  // Keep fictional exercise choices only for the life of this page.
  const caseAnswersInView=new Map();
  let currentCase=0;
  function enterCase(i,initial=false){
    priorClose();
    currentCase=i;
    root.classList.add('caseMode');
    const item=cases[i];
    document.title=brand+'｜'+item.label+'の症例';
    index.setAttribute('aria-label','症例と講義の一覧を開く');
    [...id('caseChoices').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const area=id('workedCase');
    const rows=[item.safety,item.goal,item.reason,'<strong>'+item.plan+'</strong>'+item.why,item.agree,item.review];
    area.innerHTML='<div class="caseStory"><small>架空症例 0'+(i+1)+'　／　'+item.kind+'</small><h2>'+item.title+'</h2><p>'+item.story+'</p></div>'+
      '<div class="methodRows">'+rows.map((content,k)=>'<div class="caseRow"><span>0'+(k+1)+'</span><div><b>'+methodSteps[k]+'</b>'+content+'</div></div>').join('')+'</div>'+
      '<div id="casePractice"><small>条件を変えて考える</small><b>'+item.change+'</b><div id="caseAnswers"></div><div role="status" id="caseFeedback"></div></div>'+
      '<div id="caseSources"><b>この判断の背景を読む</b></div><div id="caseNext"></div><small>鍼灸学生・施術者向けの架空演習です。専門家による査読前の教材で、配穴例は個別の施術指示や効果の保証ではありません。</small>';
    function showCaseAnswer(j){
      [...id('caseAnswers').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
      id('caseFeedback').innerHTML='<strong>'+(j===item.answer?'この例で選ぶ理由':'もう一度考える手掛かり')+'</strong>'+item.explain;
    }
    item.options.forEach((text,j)=>actions(id('caseAnswers'),text,()=>{
      caseAnswersInView.set(i,j);
      showCaseAnswer(j);
    }));
    if(caseAnswersInView.has(i))showCaseAnswer(caseAnswersInView.get(i));
    routeButton(id('caseSources'),item.ref,'症例の詳しい解説 →');
    routeButton(id('caseSources'),item.theory,item.theory[2]+' →');
    workshop(area,i);
    theoryMap(area,i);
    id('casePractice').before(area.lastChild);
    transfer(area);
    id('caseNext').before(area.lastChild);
    const next=(i+1)%cases.length;
    actions(id('caseNext'),'症例一覧',()=>{choose(1);index.click()});
    actions(id('caseNext'),'次の症例　'+cases[next].label+' →',()=>enterCase(next));
    if(!initial)requestAnimationFrame(()=>{
      const picker=id('methodPicker');
      picker.tabIndex=-1;picker.focus({preventScroll:true});
      scrollTo(0,scrollY+picker.getBoundingClientRect().top-80);
    });
  }
  cases.forEach((item,i)=>actions(id('caseChoices'),item.label,()=>enterCase(i)));
  // Give each reference lesson a concrete task in the case curriculum.
  function frameLesson(code){
    const n=Number.parseInt(code,10);
    const prompts=[
      [1,0,'痛みが軽くなっても、朝食の途中で座る時間が変わらなかったら、どこまで改善と伝えますか。'],
      [3,2,'肩に硬いところがあっても、施術を見合わせるのはどんなときですか。'],
      [8,3,'手技鍼から鍼通電に替える相談です。どの二群を比較すれば、本人の質問に答えられますか。'],
      [11,1,'生地を広げるとき、腕のどの動きで困るのか。解剖の知識から次に聞くことを一つ選びましょう。'],
      [18,0,'刺激した場所で起こり得る反応と、台所に立ち続けられることの間に、まだ確かめていないことはありますか。'],
      [20,5,'足の冷たさと寝つきを別々に聞くと、どの説明を見直す必要がありますか。'],
      [22,5,'「冷え」という一語から見立てを決める前に、どの所見を追加で確かめますか。'],
      [23,2,'首の後面と側面で、候補にする経と穴をどう変えますか。'],
      [25,5,'夜に目が覚めた後で冷えを感じる場合、最初の仮説をどう書き直しますか。'],
      [26,1,'肩髃を選ぶ理由と合谷を加える理由を、一つずつ分けて説明できますか。'],
      [27,0,'本人がつらいと指した場所と、触れて気づいた硬さがずれたとき、どちらを手掛かりにしますか。'],
      [32,0,'この人に提案する案と、見送る案を一つずつ挙げ、いつ判断を変えるか決めましょう。'],
      [33,0,'正中の腰陽関を加えず、右腰の阿是穴に絞る判断を、本人の言葉から説明できますか。'],
      [34,2,'腕を支えても振り向くときの痛みが残ったら、遠隔を選ぶ理由は何ですか。'],
      [35,4,'予防の相談を続けてよい経過と、施術を止める変化を分けてください。'],
      [36,5,'冷えは軽くなり、寝つきは変わらない。次回は何を聞き直しますか。'],
      [41,6,'次の撮影までに本人が望む変化と、こちらが引き受けられる範囲を分けて伝えてください。'],
      [42,5,'「自律神経が整った」という説明を、本人が確かめられる生活場面に言い換えてください。'],
      [44,6,'一度で変わると期待している人に、約束できる範囲をどう伝えますか。'],
      [46,0,'仮説を二つ残し、再診でどの情報が加われば提案を変えるかを決めましょう。'],
      [47,6,'撮影の予定と本人の希望を踏まえて、見送る理由を説明してみましょう。'],
      [48,4,'発作の回数と頭痛の日数で判断が変わる例を考えてください。']
    ];
    const supplements={
      '27D':[5,'証を立てる前に、本人に聞いた事実と、まだ確認していない所見を分けてみましょう。'],
      '27E':[3,'手技鍼から替える利点を説明するには、何と何を比べる必要がありますか。'],
      '27F':[2,'本人の希望と経の走行は、それぞれ遠隔を選ぶ理由にどう関わりますか。'],
      '27G':[0,'研究で扱った痛みの変化から、朝食の準備時間についてどこまで言えますか。'],
      '27H':[2,'新しい神経症状が出たとき、どこで施術の検討を止めるか考えてください。'],
      '27I':[6,'眉間のしわを調べた研究は、ほうれい線の相談にそのまま使えますか。'],
      '27J':[6,'複数回の施術後の変化から、一度の施術について何を伝えられますか。']
    };
    const [i,question]=supplements[code]||prompts.find(row=>n<=row[0])?.slice(1)||[0,'本人の目標にどう結びつきますか。'];
    homeShortcut.innerHTML='<div><small>症例に当てはめる　／　'+cases[i].label+'</small><br>'+question+'</div>';
    actions(homeShortcut,cases[i].label+'の演習へ',()=>enterCase(i));
    if(i!==currentCase)actions(homeShortcut,'前の症例に戻る',()=>enterCase(currentCase));
    actions(homeShortcut,'六段階の全体像',()=>{enterCase(currentCase,true);scrollTo(0,0)});
  }

  const paths=[
    ['見立てをつくる','問診から得た事実と、それを説明する仮説を分ける。',[[24,'s241','四診'],[25,'s250','八綱と弁証'],[274,'s2741','経絡治療']]],
    ['施術を組み立てる','何を優先し、局所と遠隔にどんな役割を持たせるか。',[[26,'s261','治則・治法・配穴'],[26,'s262','本治と標治'],[276,'s2761','遠隔取穴']]],
    ['判断を振り返る','追加の情報で施術を変える理由と、終了する条件を決める。',[[45,'s451','六段階'],[46,'s464','反対の情報'],[48,'s480','修了課題']]]
  ];

  // Inline and index views share a single chart. Match the source paragraph
  // before rendering so a missing section never attaches to another lesson.
  const figures=[];
  function plot([heading,unit,max,rows]){
    const height=rows.length*35+30;
    const x=v=>84+172*v/max;
    const summary=rows.map(([name,v,lo,hi])=>name+' '+v+unit+(lo==null?'':'（'+lo+'〜'+hi+'）')).join('、');
    let svg='<svg role="img" aria-label="'+heading+'。'+summary+'" viewBox="0 0 332 '+height+'">';
    for(const v of [0,max/2,max]){
      svg+='<path stroke="#d3dfd8" stroke-dasharray="'+(v?'3 3':'0')+'" d="M'+x(v)+' 4V'+(height-26)+'"/><text x="'+x(v)+'" y="'+(height-8)+'" text-anchor="middle">'+v+'</text>';
    }
    rows.forEach(([name,v,lo,hi],i)=>{
      const y=19+i*35;
      svg+='<text x="0" y="'+(y+5)+'">'+name+'</text><text font-weight="700" x="330" text-anchor="end" y="'+(y+5)+'">'+v+unit+'</text>';
      if(lo==null){
        svg+='<rect x="84" y="'+(y-7)+'" width="'+(x(v)-84)+'" height="14" rx="3" fill="'+(/通常ケア|偽鍼|模擬鍼|初回|前月|先週|^前$/.test(name)?'#947040':'#217667')+'"/>';
      }else{
        svg+='<path stroke="#27675b" stroke-width="2" d="M'+x(lo)+' '+y+'H'+x(hi)+'M'+x(lo)+' '+(y-5)+'v10M'+x(hi)+' '+(y-5)+'v10"/><circle cx="'+x(v)+'" cy="'+y+'" r="6" fill="#17594e"/>';
      }
    });
    return '<div class="scaleTitle">'+heading+'</div>'+svg+'</svg>';
  }
  function figure(anchor,match,caption,title,sets,note){
    const p=[...(id(anchor)?.querySelectorAll('p')||[])].find(el=>el.textContent.includes(match));
    if(!p)return;
    const card=document.createElement('div');
    card.className='trialPlot';
    card.id='plot-'+anchor;
    card.innerHTML='<small>'+caption+'</small><b>'+title+'</b>'+sets.map(plot).join('')+'<div class="reading">'+note+'</div>';
    p.before(card);
    figures.push({card,num:anchor.slice(1,-1)});
  }
  figure('s332','個別鍼4.4点','第33講　研究｜Cherkinら・638人','腰痛で難しかった動作は、どれだけ楽になった？',[
    ['8週後の生活障害スコアの改善幅（原尺度 0〜23点）','点',5,[['個別鍼',4.4],['標準鍼',4.5],['模擬鍼',4.4],['通常ケア',2.1]]]
  ],'棒が長いほど改善幅が大きい。個別鍼と模擬鍼はともに4.4点。個別にツボを選ぶ利点は、この比較では明確になりませんでした。');
  figure('s354','頭痛日数は8日','第35講　架空例','頭痛の日数と欠勤日数を分ける',[
    ['頭痛があった日','日',8,[['前',8],['後',8]]],['仕事を休んだ日','日',8,[['前',3],['後',1]]]
  ],'欠勤は2日減りました。頭痛は同じ日数で、薬を使う日は増えています。');
  figure('s364','45分から50分','第36講　架空例','冷えが軽くなれば、早く眠れる？',[
    ['冷えの強さ（10段階）','点',10,[['初回',8],['1週後',4]]],['寝つくまでの自己推定','分',60,[['初回',45],['1週後',50]]]
  ],'寝つくまでの時間は5分延びています。本人が望んだ睡眠の改善は確認できません。');
  figure('s331','20.32点','第33講　研究｜Cochraneレビュー','腰痛の差は、何と比べるかで変わる',[
    ['治療直後に鍼群の痛みが低かった幅（100点換算）','点',24,[['無治療比',20.32],['偽鍼比',9.22]]]
  ],'偽鍼との差は9.22点（95％信頼区間 4.61〜13.82点）。このレビューの重要差の目安は15点です。');
  figure('s353','2.1日大きい','第35講　研究｜17〜20週','片頭痛の日数はどれだけ多く減った？',[
    ['手技鍼と模擬鍼の調整後平均差・線は95％信頼区間','日',4,[['手技鍼',2.1,1.2,2.9]]]
  ],'4週間の減少幅の差は2.1日（1.2〜2.9日）。発作が治まるまでの時間は分かりません。');
  figure('s2744','83.0％','第27D講　研究｜278人','食後愁訴症候群の4週後の反応',[
    ['全体として治療に反応した推定割合','％',100,[['鍼','83.0'],['偽鍼',51.6]]]
  ],'推定割合の差は31.4ポイント（95％信頼区間 20.3〜42.5ポイント）。');
  figure('s2752','91/151','第27E講　研究｜8週後','膝の試験で反応した人の割合',[
    ['反応者数を各群の人数で割った概算','％',100,[['鍼通電',60.3],['手技鍼',58.6],['偽鍼',47.3]]]
  ],'鍼通電91/151人、手技鍼85/145人、偽鍼69/146人。手技鍼と偽鍼の差の97.5％信頼区間はゼロを含みます。');
  figure('s2753','鍼通電43％','第27E講　予備試験｜60人','別の試験でみた8週後の反応',[
    ['反応割合','％',100,[['鍼通電',43],['手技鍼',30]]]
  ],'この試験のオッズ比の95％信頼区間は1を含みます。他の試験とは反応の定義が違います。');
  figure('s2771','1.6点（97.5','第27G講　研究｜12週後','通常ケアより多く軽減した痛み',[
    ['平均の低下幅の差・線は97.5％信頼区間','点',3,[['耳鍼',1.6,1,2.1],['鍼通電',1.9,1.4,2.4]]]
  ],'耳鍼は1.0〜2.1点、鍼通電は1.4〜2.4点の区間です。終了時の痛みそのものはこの図から求められません。');
  figure('s2792','安静時で約64','第27I講　研究｜鍼群のみ','眉間のしわの評価と表情',[
    ['安静時の改善割合（概算）','％',100,[['7週',64],['12週',69]]],['眉を最大限寄せたとき（概算）','％',100,[['7週',72],['12週',57]]]
  ],'7週は36人、12週は35人。各時点の割合から、同じ人に改善が続いたかは分かりません。');
  figure('s461','1/5、今週','第46講　架空例','一人で朝食を用意できた日',[
    ['各週5日間の記録','日',5,[['先週',1],['今週',4]]]
  ],'椅子を使う工夫も始めています。鍼だけの効果とは判断できません。');
  figure('s481','発作4回','第48講　架空例','発作は減っても、頭痛の日は増えた',[
    ['発作の回数','回',6,[['前月',4],['今月',2]]],['片頭痛の日数','日',6,[['前月',4],['今月',6]]]
  ],'今月の発作は1回につき3日続く設定です。休んだ日はどちらの月も1日でした。');

  function choose(tab){
    panel.replaceChildren();
    [...id('studyTabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===[1,3,0,2][i])));
    menu.style.display=tab?'none':'';
    if(tab===1)cases.forEach((item,i)=>{
      const row=document.createElement('div');
      row.className='graph';
      row.innerHTML='<small>0'+(i+1)+'　'+item.kind+'</small><b>'+item.title+'</b>';
      actions(row,item.label+'の症例を開く →',()=>enterCase(i));
      panel.append(row);
    });
    if(tab===3)for(const [heading,summary,refs] of paths){
      const row=document.createElement('div');
      row.className='graph';
      row.innerHTML='<b>'+heading+'</b>'+summary+'<br>';
      refs.forEach(ref=>routeButton(row,ref,ref[2]));
      panel.append(row);
    }
    if(tab===2)for(const {card,num} of figures){
      const copy=card.cloneNode(true);
      copy.removeAttribute('id');
      panel.append(copy);
      jump(copy,num,'本文で読む →',card.id);
    }
    dialog.scrollTop=0;
  }
  ['症例演習','理論体系','全講義','数値とグラフ'].forEach((t,i)=>actions(id('studyTabs'),t,()=>choose([1,3,0,2][i])));
  choose(1);
  setup(); paintResume();
  // Trial only. Fixed fictional visits, no patient input, persistence or network.
  const beauty=document.createElement('dialog');
  beauty.id='beautyLab';
  beauty.setAttribute('aria-label','はり太郎 美容鍼メソッド');
  document.body.append(beauty);
  beauty.innerHTML='<header><strong>美容鍼メソッド</strong><button type="button">一覧に戻る ×</button></header><div class="beautyWrap"><small>SOLO 連携を想定した架空演習　／　試読 0.1</small><div class="beautyMenu"></div><div class="beautyContent"></div></div>';
  const page=beauty.querySelector('.beautyContent'),tabs=beauty.querySelector('.beautyMenu');
  const zones=['額','眉間','目周囲','頬','口周囲','顎・輪郭'];
  const examples=[
    {title:'会議で眉間が気になる',zone:1,side:'中央',wish:'オンライン会議で、眉間を気にせず相手の話を聞きたい。',seen:'安静時と眉を寄せた時で線の見え方が違う。',ask:'画面に自分が映らないときも気になりますか？',alt:'自分の映像を隠すと集中できた。表示条件と表情の影響を分ける。',goal:'会議で相手の話に集中できたか',scores:[8,6,5],after:4,voice:'今日は少し気にならない。',later:'前回より会議に集中できた。今回は自分の映像を隠した。',note:'表示条件が変わったため、次は同じ設定で聞く。',flag:'本人は変化を感じても、眉間の形が変わったとは判定できません。'},
    {title:'撮影前に口元が気になる',zone:4,side:'両側',wish:'来週の撮影までにほうれい線を消したい。写真を残すのは嫌です。',seen:'口元を両側とも気にしている。形の比較は行わない。',ask:'撮影までにあざが残る可能性をどう感じますか？',alt:'撮影を最優先。今回は相談のみとし、再相談するかは撮影後に決める。',goal:'撮影で口元を気にせず話せたか',scores:[7,null,6],after:null,voice:'相談だけで安心した。',later:'撮影中は会話に集中できた。',note:'施術は行っていない。撮影後の希望を確認する。',flag:'施術のない期間にも気がかりは変わります。未測定をゼロに置き換えません。'},
    {title:'夕方の輪郭が気になる',zone:5,side:'右',wish:'夕方、鏡を見ると右の輪郭ばかり気になってしまう。',seen:'本人が示すのは右の顎周囲。左右差の原因は未評価。',ask:'朝と夕方、照明と顔の向きが同じ時にも気になりますか？',alt:'来院直後と自宅では時刻も照明も異なる。本人の評価を同じ夕方にそろえる。',goal:'夕方に鏡を見た後、気持ちを切り替えられたか',scores:[6,5,7],after:3,voice:'今は気がかりが軽くなった。',later:'夕方には前より気になる日があった。',note:'継続をいったん保留し、新しい変化と負担を聞き直す。',flag:'直後と後日の評価が逆向きです。刺激を増やす根拠にはなりません。'}
  ];
  const lessons=['考え方','相談','部位評価','来院記録','経過','患者説明'];
  const dates=['11/06','11/20','12/04'];
  const states=examples.map(x=>({region:x.zone,side:x.side,checks:[],fields:[true,false,false],confirmed:false}));
  let selected=0,stage=0;
  const scale='本人の気がかり　0＝全く気にならない、10＝最も気になる';
  const val=v=>v==null?'未測定':v+'点';
  function trend(x){
    return '<svg class="beautyGraph" role="img" aria-label="来院時の気がかり。'+x.scores.map(val).join('、')+'" viewBox="0 0 320 174">'+[0,5,10].map(n=>'<path stroke="#d4dfd6" d="M29 '+(128-n*10)+'h280"/><text x="3" y="'+(133-n*10)+'">'+n+'</text>').join('')+x.scores.map((v,j)=>{
      const cx=74+94*j;
      return '<g text-anchor="middle" transform="translate('+cx+' 0)">'+(v==null?'': '<rect width="36" x="-18" y="'+(128-v*10)+'" height="'+v*10+'" rx="4" fill="'+(j===2?'#206455':'#79a298')+'"/>')+'<text y="'+(v==null?90:119-v*10)+'">'+val(v)+'</text><text y="148">'+['初回','前回','今回'][j]+'</text><text y="166">'+dates[j]+'</text></g>';
    }).join('')+'</svg>';
  }
  const face='<svg viewBox="0 0 200 206" class="face" role="img" aria-label="顔の評価範囲の模式図。刺鍼位置ではありません"><path d="M30 79Q25 7 100 7T170 79Q165 171 100 197Q35 171 30 79" fill="#f6ede0" stroke="#87694e" stroke-width="2"/>'+
    ['M49 48Q100 2 151 48L145 57H55Z','M87 58H113L109 83H91Z','M44 69H84V95H44Z M116 69H156V95H116Z','M43 99H82V125H54Z M118 99H157L146 125H118Z','M69 128H131V157H69Z','M59 146Q100 184 141 146Q100 220 59 146'].map((d,j)=>'<path data-zone="'+j+'" fill="#dfd6c9" d="'+d+'"/>').join('')+
    '<path d="M49 66Q66 59 84 66M116 66Q134 59 151 66M50 80Q66 87 81 80M119 80Q134 87 150 80M99 91L94 114L104 114M80 141Q100 147 120 141" fill="none" stroke="#624d3f" stroke-width="2"/></svg>';
  function tick(parent,text,on,fn){
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.checked=!!on;input.onchange=()=>fn(input.checked);
    label.append(input,text);parent.append(label);return input;
  }
  function openBeauty(n=0){if(!beauty.open)beauty.showModal();renderBeauty(n)}
  function renderBeauty(n){
    stage=n;
    const x=examples[selected],s=states[selected],skip=selected===1;
    [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
    page.replaceChildren();
    const add=html=>page.insertAdjacentHTML('beforeend',html);
    const group=()=>{const el=document.createElement('div');page.append(el);return el};
    const source=(num,anchor,title)=>{
      actions(page,title+' ↗',()=>{beauty.close();id('go'+num).click();requestAnimationFrame(()=>id(anchor)?.scrollIntoView())});
    };
    if(!n){
      add('<div class="beautyHero"><small>はり太郎の美容鍼　／　基礎</small><h2>鏡に映る顔と、<br>人と話すときの気持ち。</h2>形、表情、本人の気がかりを分けて聞く。変えたい場面を一つ選び、次の生活で確かめます。</div><p>わたから鍼灸院の30分枠を想定。美顔器・電気鍼を使わない構想です。実患者の入力や写真の保存はできません。施術手順は未承認のため収録していません。</p><h3>一人の相談を三つの角度から読む</h3>');
      for(const [title,body] of [
        ['形と表情を分ける','安静時にも見えるのか、眉を寄せた時にだけ目立つのか。同じ部位でも表情が違えば比較条件は変わる。顔の層や筋の働きは観察の手掛かり。見た目だけで原因や施術部位は決めない。'],
        ['本人の言葉と見立てを分ける','「疲れて見える」は本人の表現。生活時間や体調を問診し、東洋医学の証を考えるときも、顔の一所見から決めず、根拠と未確認事項を分ける。'],
        ['直後と生活を分ける','直後の感想はその場の記録。次回は同じ時間帯・表情・場面で聞き直す。形の評価、満足度、気がかりを一つの点数にまとめない。']
      ])add('<details><summary>'+title+'</summary>'+body+'</details>');
      add('<h3>架空の相談を選ぶ</h3>');
      examples.forEach((e,i)=>actions(page,'0'+(i+1)+'　'+e.title+' →',()=>{selected=i;renderBeauty(1)}));
      add('<h3>よくある質問</h3><details><summary>写真がなくても評価できる？</summary>会話への集中など本人の目標を追えます。形の変化を証明する資料にはなりません。</details><details><summary>一回で変わると言える？</summary>部位・回数・期間の違う研究から、個人の一回の結果は約束できません。</details>');
      source(40,'s400','第40講　美容相談');source(47,'s472','第47講　撮影前の判断');
    }else{
      add('<small>架空例 0'+(selected+1)+'　／　2026年・同じ患者の来院記録</small><h2>'+x.title+'</h2>');
      if(n===1){
        add('<blockquote>「'+x.wish+'」</blockquote><h3>最初に聞く一問</h3><p>'+x.ask+'</p><details open><summary>返答から変わる方針</summary>'+x.alt+'</details><h3>本人と共有する目標</h3>'+x.goal+'<p>説明例　「希望する変化や期限を確認し、施術をしない案も一緒に考えます。小さな出血やあざの可能性もあります。写真は撮りません。」</p>');
        const quiz=group();
        quiz.innerHTML='<h3>この人にどう説明しますか？</h3>';
        const response=group();response.setAttribute('role','status');
        const [left,right,key,reason]=[
          ['眉間の線が変われば会議にも集中できます','自分の映像を隠した場合も比べましょう',1,'気がかりと眉間の形は別の評価です。画面の設定を記録すると、会議での変化を解釈しやすくなります。'],
          ['撮影後に改めて相談できます','来週までにあざは消えます',0,'予定を優先するなら見送りも選べます。写真を断っても、会話への集中という目標を本人の言葉で振り返れます。'],
          ['直後の点数だけで継続を決めましょう','同じ時間帯の困りごとを聞き直しましょう',1,'照明や向きが違うと比較できません。新しい異常や体調変化があれば美容の判断を止め、必要な医療評価を優先します。']
        ][selected];
        [left,right].forEach((t,i)=>actions(quiz,t,()=>{response.textContent=(key===i?'この例で選ぶ理由　':'考え直すポイント　')+reason}));
        source(47,'s473','写真を使わない評価');
      }
      if(n===2){
        add('<p>「'+x.wish+'」</p>本人が気にする範囲を選びます。色は記録範囲だけを示します。'+face);
        const map=group(),side=group(),output=group();
        function mark(){
          page.querySelectorAll('[data-zone]').forEach((e,i)=>e.setAttribute('fill',i===s.region?'#77b8a3':'#dfd6c9'));
          [...map.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===s.region)));
          [...side.children].forEach(el=>el.setAttribute('aria-pressed',String(el.textContent===s.side)));
          output.innerHTML='<p>選択　'+zones[s.region]+'・'+s.side+'</p><strong>カルテの記載例</strong>　'+zones[x.zone]+'・'+x.side+'　'+x.seen+'<p>左右は本人から見た側。図は左右を合わせた概略です。練習の選択は記載例を変更しません。</p>';
        }
        zones.forEach((z,i)=>actions(map,z,()=>{s.region=i;mark()}));
        ['中央','右','左','両側'].forEach(z=>actions(side,z,()=>{s.side=z;mark()}));mark();
      }
      if(n===3){
        add('<strong>今回 12/04　記載の確認練習</strong><p>提案と実施を分けます。チェックは記録を読んだ印です。施術の可否を判定する機能はありません。</p>');
        const status=group();
        const items=['主訴と所見　'+x.seen,'注意事項と同意　予定、体調変化、説明の理解、断れることを確認。'+(skip?'相談のみ希望。':'実施への同意ありという設定。'),'実施記録　'+(skip?'見送り。施術時間・鍼種・本数・手技・部位は該当なし。':'実施ありの架空例。時間・鍼種・本数・手技・部位は例示せず、院長が実施事実を記入する項目。'),'本人の声　「'+x.voice+'」','安全と対応　'+(skip?'施術なし。':'直後に新しい訴えなし。後日の状況は未確認。')+' 異常時は記録より安全確保と必要な医療対応を優先し、発生時刻・対応・連絡を残す。','次回方針　'+x.note];
        const update=()=>status.textContent='確認した記載　'+s.checks.filter(Boolean).length+' / '+items.length;
        items.forEach((t,k)=>tick(page,t,s.checks[k],v=>{s.checks[k]=v;update()}));update();
        add('<p>来院枠と実施時間は別項目です。この演習は実カルテの確定・保存を行いません。</p>');
      }
      if(n===4){
        add('<h3>初回・前回・今回の来院時</h3>'+scale+trend(x)+'<p>2026年、各来院時に本人が回答。低いほど気がかりが軽い。欠測は未測定のまま残します。</p><h3>今回の中での比較</h3>来院時 '+val(x.scores[2])+'　→　'+(skip?'施術なし・終了時未測定':'直後 '+val(x.after))+'<blockquote>'+x.later+'</blockquote><strong>どう読む？</strong><p>'+x.flag+'</p>'+x.note);
      }
      if(n===5){
        add('説明に使う項目を選び、内容を確認します。院内のメモや安全確認の詳細は含みません。');
        const opts=group(),report=group(),approve=group();
        report.id='beautyReport';
        const review=tick(approve,'院長役として選択内容を確認した',false,()=>refresh());
        const print=actions(page,'印刷・PDF保存',()=>{if(!print.disabled)window.print()});
        function refresh(){
          const any=s.fields.some(Boolean);
          report.classList.toggle('approved',any && review.checked);review.disabled=!any;print.disabled=!any||!review.checked;
          report.innerHTML=any?'<small>架空デモ　／　2026年12月4日</small><h2>ご相談の振り返り</h2>'+(s.fields[0]?'<p>次に確かめたいこと　'+x.goal+'</p>':'')+(s.fields[1]?'<p>'+scale+'（各来院時・本人）</p>'+trend(x)+'未測定の日は数値がありません。変化の原因はこの図だけでは分かりません。':'')+(s.fields[2]?'<p>今回のお話　'+x.later+'</p>':''):'項目を選択してください。';
        }
        ['目標','来院時の経過','本人の振り返り'].forEach((t,k)=>tick(opts,t,s.fields[k],v=>{s.fields[k]=v;review.checked=false;refresh()}));refresh();
      }
    }
    add('<hr>');
    if(n)actions(page,'← 前へ',()=>renderBeauty(n-1));
    actions(page,n===5?'別の相談を選ぶ':'次へ　'+lessons[n+1]+' →',()=>renderBeauty((n+1)%6));
    beauty.scrollTop=0;
  }
  lessons.forEach((t,i)=>actions(tabs,t,()=>renderBeauty(i)));
  beauty.querySelector('header button').onclick=()=>beauty.close();
  const beautyEntry=actions(id('principles'),'美容鍼メソッドを学ぶ →',()=>openBeauty(stage));
  beautyEntry.id='beautyEntry';id('principles').prepend(beautyEntry);
  actions(id('studyTabs'),'美容鍼メソッド',()=>{priorClose();requestAnimationFrame(()=>openBeauty(stage))});

  enterCase(0,true);
})();
`;

// Supplement 27J teaches the difference between scheduled follow-ups and
// observed values. Match the old wording only, so future author edits take precedence.
const abstractOnly = "測定予定と、その時点の実測値を区別しましょう。</p></section>";
const fullTextNote = '<aside data-method-source-note="nasolabial-fig2"><p><strong>本文の図2で実測値を確かめる。</strong> 鼻唇溝の平均の長さは施術前36.47 mm、全6回終了時22.82 mm、終了2週後24.40 mm、終了4週後22.84 mmでした。4週後の測定値はありますが、比較群がないので、鍼による効果が4週間続いたとは言えません。単回施術を調べた研究でもありません。</p><a href="https://doi.org/10.1089/acu.2023.0125">原著本文の図2を見る</a></aside>';
function addTrialEvidenceNote(html: string) {
  return html.replace(/<section id="s2802">[\s\S]*?<\/section>/, section => {
    if (section.includes("22.84") || !section.includes("37.34％") || !section.includes(abstractOnly)) return section;
    return section.replace(abstractOnly, "測定予定と、その時点の実測値を区別しましょう。</p>" + fullTextNote + "</section>");
  });
}

// The studies in supplement 27E use different responder definitions.
const pilotTrialEnd = "小さな試験で有意差がないことを、どちらでも同じという保証には使えません。</p>";
const pilotOutcomeNote = "なお、予備試験は8週でWOMAC合計点が50％以上改善した人を数えています。前の多施設試験とは改善の判定が違うため、割合を横並びにして比べることはできません。";
function clarifyKneeTrialOutcome(html: string) {
  return html.replace(/<section id="s2753"[^>]*>[\s\S]*?<\/section>/, section => {
    if (!section.includes("0.593〜5.162") || section.includes("WOMAC") || !section.includes(pilotTrialEnd)) return section;
    return section.replace(pilotTrialEnd, pilotTrialEnd.replace("</p>", " " + pilotOutcomeNote + "</p>"));
  });
}

export function enhancePreviewReader(html: string) {
  html = clarifyKneeTrialOutcome(addTrialEvidenceNote(html));
  const additions = "<style>" + readerStyle + "</style><script>" + readerScript + "</script>";
  return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, () => additions + "</body>") : html + additions;
}
