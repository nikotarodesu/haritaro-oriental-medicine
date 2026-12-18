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

  const intro=document.createElement('div');
  intro.id='studyIntro';
  intro.innerHTML='<small>はり太郎の講義を貫く問い</small><b>点数が下がった。暮らしはどう変わった？</b>まず安全を確かめ、本人が取り戻したい動作を聞く。数字は比較相手と経過を見て読み、続けるか、見直すかを一緒に決める。<br><button type="button">症状・グラフから探す →</button>';
  resume.after(intro);
  const hub=document.createElement('div');
  hub.id='studyHub';
  hub.innerHTML='<small>はり太郎の学習室 ｜ '+buttons.length+'講</small><b>何から学びますか？</b><div id="studyTabs"></div><div id="studyPanel"></div>';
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
  const themes=[
    ['腰痛',33,'痛みと、歩ける距離を分けて追う。'],
    ['肩こり・首の痛み',34,'どの動きで困るのかを特定する。'],
    ['頭痛',35,'受診の必要性を先に考え、頭痛日と欠勤日を分ける。'],
    ['冷え・睡眠',36,'温まった感覚と寝つきは別々に記録する。'],
    ['美容の相談',40,'どこがいつまで変わってほしいのかを聞く。']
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
    [...id('studyTabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
    menu.style.display=tab?'none':'';
    if(tab===1)for(const [label,num,hint] of themes){
      const item=document.createElement('div');
      item.className='graph';
      jump(item,num,label+'　→ 第'+num+'講');
      item.append(document.createElement('br'),hint);
      panel.append(item);
    }
    if(tab===2)for(const {card,num} of figures){
      const copy=card.cloneNode(true);
      copy.removeAttribute('id');
      panel.append(copy);
      jump(copy,num,'本文で読む →',card.id);
    }
    dialog.scrollTop=0;
  }
  ['講義一覧','症状別','数値とグラフ'].forEach((t,i)=>actions(id('studyTabs'),t,()=>choose(i)));
  choose(0);
  intro.querySelector('button').onclick=()=>{choose(1);index.click()};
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
