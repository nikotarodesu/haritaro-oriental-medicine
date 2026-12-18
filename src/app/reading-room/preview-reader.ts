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
@media print { #methodDialog,#methodRail,#methodResume { display:none!important } }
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
      if (matchMedia('(pointer:fine)').matches) input?.focus();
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
    document.title = "はり太郎｜臨床を考える " + label;
    const lessonCode = label.match(/^\d+[A-Z]?(?=\s|$)/)?.[0];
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
    if (active<0) return;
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
  setup(); paintResume();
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
