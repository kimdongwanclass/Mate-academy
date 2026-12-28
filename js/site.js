/* 메이트학원 홈페이지 공통 기능 (index·mokdong·gimpo 공용, 2026-12-28 새 구성)
   내용은 여기 말고 data/ 에서 고친다: 강사 data/mokdong.js·gimpo.js, 후기 data/reviews.js, 커리큘럼 data/curriculum.js
   관마다 다른 주소·카톡·블로그 링크는 각 html 파일에 있음. 맨 위 메뉴는 js/head.js, 블로그 글 받아오기는 js/blog.js */
const SUBJ_ORDER=['국어','수학','영어','사회','과학'];
const $=s=>document.querySelector(s),CFG=document.body.dataset;   /* data-n(목동관) data-f(강사진 제목) data-kakao data-blog */
const ALL_SUBJ=['국어','수학','영어','사회','과학','논술','면접·컨설팅'];
const BGC={국어:'#FBEB8E',수학:'#A9E5BF',영어:'#F9C9DF',사회:'#D3C8FA',과학:'#BFE3F7',논술:'#C3D5F0'};
const narrow=()=>matchMedia('(max-width:760px)').matches;
/* 강사: 숨김(hidden)을 빼고 T_FIRST 순서로 */
const TS=TEACHERS.filter(t=>!t.hidden).map((t,i)=>[T_FIRST.includes(t.name)?T_FIRST.indexOf(t.name):100+i,t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const find=n=>TS.find(t=>t.name===n),nm=t=>t.team?t.name:t.name+'T';
/* 강사가 보여지는 과목: 대표 과목 + 논술(NONSUL에 적힌 사람) + 면접·컨설팅 */
const subs=t=>{const s=[t.subjects[0]];if(s[0]!=='논술'&&NONSUL.some(x=>x[1].some(y=>y[0]===t.name)))s.push('논술');if(t.subjects.includes('면접·컨설팅'))s.push('면접·컨설팅');return s};
const by=s=>TS.filter(t=>s==='전체'||subs(t).includes(s)),SUBJ=ALL_SUBJ.filter(s=>by(s).length);
const photo=(t,alt)=>`<img style="background:${BGC[t.subjects[0]]}" src="${PHOTO_DATA[t.name]||''}" alt="${alt||''}" loading="lazy" width="360" height="360">`;
const go=t=>'#t='+encodeURIComponent(t.name);

/* ── 첫 화면 과목 칸 · 강사진 ── */
let sj='전체';
const card=(t,l)=>`<a href="${go(t)}">${photo(t)}<b>${nm(t)}</b><span>${l||subs(t).map(x=>`<i>${x}</i>`).join(' · ')}</span></a>`;
function tiles(){
  const ns=NONSUL.map(([k,l])=>`<i><em>${k.replace('논술','')}</em>${l.map(x=>nm(find(x[0]))).join(', ')}</i>`).join('');
  $('#R').insertAdjacentHTML('beforeend',SUBJ.map(s=>`<button type="button" data-s="${s}"><b>${s}</b><span>${s==='논술'?ns:by(s).map(nm).join(', ')}</span></button>`).join(''));
}
function list(){
  $('#t-f').innerHTML=['전체',...SUBJ].map(x=>`<button type="button" class="${x===sj?'on':''}" aria-pressed="${x===sj}">${x}</button>`).join('');
  $('#tg').innerHTML=sj==='논술'?NONSUL.map(([a,b])=>`<h3 class="sh3">${a}</h3><div class="tg">${b.map(([n,l])=>card(find(n),l)).join('')}</div>`).join(''):`<div class="tg">${by(sj).map(t=>card(t)).join('')}</div>`;
}
$('#R').onclick=e=>{const b=e.target.closest('[data-s]');if(b){sj=b.dataset.s;list();$('#teachers').scrollIntoView()}};
$('#t-f').onclick=e=>{if(e.target.matches('button')){sj=e.target.textContent;list()}};

/* Schedule — 「메이트 강의목록」 시트(Apps Script 웹 앱)에서 페이지가 열릴 때 읽어 옴
   반·시간표는 여기나 data 파일에 손으로 적지 않는다. 시트만 고치면 5분 안에 반영됨. */
const CLASS_API='https://script.google.com/macros/s/AKfycbyJaGLC1QJplM-Ij3PmnwtXrygEDW8kVNqvuJp6MOQdpUNGszal6AbzbzFYKm3_sb1E/exec?site=home';
const CLASS_CACHE='mate_classes_home';
/* 학년 탭 규칙 (원장님 결정 2026-11-29, 목동·김포 공통)
   시트 '학년' 값: 예비고1·예비고2·예비고3·고1·고2·고3·N수·전학년. '·'으로 이은 값은 나눠서 해당 탭 모두에 넣는다.
   탭 자리는 고정 — 전체 → s1 → s2 → s3 → (s4) → N수 → 방학특강. 수업이 있는 탭만 보이고, 목록에 없는 값은 탭을 만들지 않는다(전체에서만 보임).
   탭 이름은 오늘 날짜(한국 시간)로 정한다:
     11~12월 — 예비고1 → '예비고1·중3', 예비고2 → '예비고2·고1', 예비고3 → '예비고3·고2'.
               고1·고2 값이 남아 있으면 같은 학생들이므로 같은 자리(s2·s3)에 넣고, 예비 값이 없으면 이름은 '고1'처럼 그대로. 고3 값은 s4 '고3'.
     1~10월  — 예비고1·고1 → '고1', 예비고2·고2 → '고2', 예비고3·고3 → '고3' (1·2월은 3월에 올라갈 학년). */
const VAC_KEY='방학특강';   /* 구분이 겨울·여름인 반은 학년과 상관없이 이 버튼 하나로 모음 (시트 수정 불필요) */
const N_KEY='N수';
const TAB_ORDER=['s1','s2','s3','s4',N_KEY,VAC_KEY];
const ALL_GRADE=/^(전\s*학년|전체|공통)$/;   /* 시트 학년 칸이 이 값이면 모든 학년에 표시 */
const kstMonth=now=>new Date((now||Date.now())+9*3600e3).getUTCMonth()+1;   /* UTC → 한국 시간의 월 */
const preSeason=now=>kstMonth(now)>=11;
/* 시트 학년 칸 → 값 목록. '예비고3·N수' → [예비고3, N수], '고1~고3' → [고1, 고2, 고3] */
function gradeTokens(v){
  const out=[];
  String(v||'').split(/[·,\/]/).map(x=>x.replace(/\s/g,'').replace(/^n수$/i,'N수')).filter(Boolean).forEach(t=>{
    const m=t.match(/^(예비)?고([123])[~∼\-](?:예비)?고?([123])$/);
    if(m&&+m[2]<=+m[3]){for(let i=+m[2];i<=+m[3];i++)out.push((m[1]||'')+'고'+i);}else out.push(t);});
  return out;
}
/* 학년 값 하나 → 탭 자리 (없으면 null = 탭 없음) */
function gradeSlot(g,pre){
  const m=g.match(/^(예비)?고([123])$/);
  if(m)return 's'+(m[1]||!pre?+m[2]:+m[2]+1);
  if(g===N_KEY)return N_KEY;
  if(g==='중3'&&pre)return 's1';
  return null;
}
let PRE_SEEN={};            /* 11~12월에 예비 값이 들어온 탭 자리 — 탭 이름에 '예비고2·고1'처럼 같이 적음 */
function gradeLabel(k){
  const m=/^s([1-4])$/.exec(k);if(!m)return k;
  const n=+m[1];if(!preSeason())return '고'+n;
  if(n===4)return '고3';
  const cur=n===1?'중3':'고'+(n-1);
  return PRE_SEEN[k]?'예비고'+n+'·'+cur:cur;
}
/* 카드에 붙는 학년 표시: 1~10월에는 '예비고1' → '고1' */
function gradeChipText(it){return preSeason()?it.gradeText:String(it.gradeText).replace(/예비\s*고/g,'고');}
const KIND_ORDER={'정규':0,'겨울':1,'여름':2};
const SEASON={'겨울':{cls:'s-winter',badge:'<span class="sc-badge sc-winter">겨울방학 특강</span>'},
              '여름':{cls:'s-summer',badge:'<span class="sc-badge sc-summer">여름방학 특강</span>'}};
const SC_S={
  '국어':{bg:'#FEF9C3',text:'#854D0E',border:'#EAB308'},
  '수학':{bg:'#DCFCE7',text:'#166534',border:'#22C55E'},
  '영어':{bg:'#FCE7F3',text:'#9D174D',border:'#EC4899'},
  '사회':{bg:'#EDE9FE',text:'#5B21B6',border:'#7C3AED'},
  '과학':{bg:'#E0F2FE',text:'#075985',border:'#0EA5E9'},
  '논술':{bg:'#E4ECF7',text:'#2F558C',border:'#7C9FD0'},
  '면접·컨설팅':{bg:'#E4E9F1',text:'#1E293B',border:'#334155'},
};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let SCHEDULE={};            /* {학년:[반,…]} — 시트에서 받아 채움 */
let schedState='loading';   /* loading | ok | fail */
let curGrade=null,curSubj='전체';

/* 시트 시간 표기 → 화면 표기: 클 → 클리닉, a10 → 오전 10, 시간 칸이 요일로 시작하면 요일 칸은 생략 */
function timeText(days,time){
  const t=String(time||'').trim().replace(/클(?!리닉)/g,'클리닉').replace(/(^|[^A-Za-z])a(\d)/g,'$1 오전 $2').replace(/\s+/g,' ').trim();
  const d=String(days||'').trim();
  return (!d||/^[월화수목금토일]/.test(t))?t:(t?d+' '+t:d);
}
function toItem(c){
  const ns=(Array.isArray(c.teachers)?c.teachers:String(c.teachers||'').split(/[·,]/)).map(x=>String(x).trim().replace(/T$/,'')).filter(Boolean);
  const grades=gradeTokens(c.grade);
  return {id:c.id,subj:c.subject||'',tnames:ns,teacher:ns.map(n=>n+'T').join(' · '),class_name:c.name||'',
    time:timeText(c.days,c.time),desc:c.intro||'',recommend:c.recommend||'',period:c.period||'',
    status:c.status||'',kind:c.kind||'정규',gradeText:c.grade||'',grades:grades.length?grades:['기타']};
}
/* 방학특강 공개 기간 (원장님 결정 2026-11-13): 겨울 = 11월 15일 ~ 2월 말, 여름 = 7월 1일 ~ 8월 31일.
   기간 밖에는 시트에 있어도 홈페이지에 안 보임. 기간 안이라도 시트 상태가 '종강'이면 숨김. 날짜는 한국 시간 기준 */
const SEASON_OPEN={'겨울':md=>md>=1115||md<=229,'여름':md=>md>=701&&md<=831};
function seasonOpen(kind,now){
  const f=SEASON_OPEN[kind];if(!f)return true;
  const k=new Date((now||Date.now())+9*3600e3);   /* UTC → 한국 시간 */
  return f((k.getUTCMonth()+1)*100+k.getUTCDate());
}
function buildSchedule(data){
  const list=(data&&Array.isArray(data.classes)?data.classes:[])
    .filter(c=>c&&c.branch===BRANCH&&c.status!=='종강').map(toItem).filter(it=>seasonOpen(it.kind));
  const ko=k=>KIND_ORDER[k]==null?9:KIND_ORDER[k],so=s=>{const i=SUBJ_ORDER.indexOf(s);return i<0?99:i;};
  list.sort((a,b)=>ko(a.kind)-ko(b.kind)||so(a.subj)-so(b.subj));
  const out={},every=[],pre=preSeason();
  PRE_SEEN={};
  list.forEach(it=>{if(SEASON[it.kind])(out[VAC_KEY]=out[VAC_KEY]||[]).push(it);
    else if(it.grades.some(g=>ALL_GRADE.test(g)))every.push(it);
    else it.grades.forEach(g=>{const k=gradeSlot(g,pre);if(!k)return;   /* 목록에 없는 값 — 탭을 만들지 않음 */
      if(pre&&/^예비/.test(g))PRE_SEEN[k]=1;
      if(!(out[k]=out[k]||[]).includes(it))out[k].push(it);});});
  /* 학년이 '전학년'인 반은 따로 버튼을 만들지 않고 학년 탭 세 자리 모두에 넣음. 고3(11~12월)·N수 탭은 그 탭에 다른 수업이 있을 때만 같이 넣음 */
  if(every.length){
    if(pre)['s1','s2','s3'].forEach(k=>{PRE_SEEN[k]=1;});
    ['s1','s2','s3'].concat(['s4',N_KEY].filter(k=>out[k])).forEach(k=>{out[k]=(out[k]||[]).concat(every).sort((a,b)=>ko(a.kind)-ko(b.kind)||so(a.subj)-so(b.subj));});
  }
  SCHEDULE=out;ALL_LIST=list;
}
let ALL_LIST=[];            /* 전체 탭 — 탭이 없는 학년 값의 반도 여기에는 나옴 */
function gradeKeys(){return TAB_ORDER.filter(k=>SCHEDULE[k]&&SCHEDULE[k].length);}
function allItems(){return ALL_LIST;}
function setUpdated(iso){
  const d=iso?new Date(iso):null,txt=d&&!isNaN(d)?`${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일 기준`:'';
  document.querySelectorAll('.sched-updated').forEach(el=>{el.textContent=txt||'시간표 확인 중';});
  document.querySelectorAll('.sched-updated-wrap').forEach(el=>{el.style.display=txt?'':'none';});
}
function renderFilters(){
  const gb=document.getElementById('grade-btns'),sb=document.getElementById('subj-btns');
  if(schedState!=='ok'){gb.innerHTML='';sb.innerHTML='';return;}
  if(curGrade&&curGrade!=='전체'&&!gradeKeys().includes(curGrade))curGrade=null;
  gb.innerHTML=['전체',...gradeKeys()].map(g=>`<button type="button" class="sf-btn${curGrade===g?' on':''}" data-g="${esc(g)}">${esc(gradeLabel(g))}</button>`).join('');
  const subs=[];allItems().forEach(it=>{if(it.subj&&!subs.includes(it.subj))subs.push(it.subj);});
  const so=s=>{const i=SUBJ_ORDER.indexOf(s);return i<0?99:i;};subs.sort((a,b)=>so(a)-so(b));
  if(curSubj!=='전체'&&!subs.includes(curSubj))curSubj='전체';
  sb.innerHTML=['전체',...subs].map(s=>`<button type="button" class="ss-btn ${esc(s)}${curSubj===s?' on':''}" data-s="${esc(s)}">${esc(s)}</button>`).join('');
}
/* 배지 (원장님 결정 2026-12-26): 개강예정은 '개강 예정' 대신 개강일만('1/22(금) 개강'), 날짜가 없으면 배지 없음.
   개강대기는 언제든 시작할 수 있는 반이라 진행중과 똑같이 보인다 */
const openDay=it=>{const p=String(it.period||'').trim();return it.status==='개강예정'&&p.length<=14&&/개강$/.test(p)?p:'';};
function badgeOf(it){
  if(it.status==='마감')return '<span class="sc-badge">마감</span>';
  if(openDay(it))return `<span class="sc-badge sc-new">${esc(openDay(it))}</span>`;
  return '';
}
/* 개강·종강 칸: '기간' 머리말 없이 표시. 날짜 하나만 있으면 뒤에 '개강'을 붙인다 */
function periodText(p){p=String(p).trim();if(/개강|종강|~|∼|-\s*\d.*\d/.test(p)&&!/^\d{4}-\d{1,2}-\d{1,2}$/.test(p))return p;return p+' 개강';}
/* 반 카드 한 장 — 시간표·강사 상세 공용 */
function cardHtml(it,o){
  const c=SC_S[it.subj]||{bg:'#f5f5f5',text:'#444',border:'#bbb'},se=SEASON[it.kind];
  const gt=o.gradeChip?`<span class="d-sg">${esc(gradeChipText(it))}</span>`:'';
  const teacher=o.teacher&&it.teacher?`<div class="sc-teacher">${esc(it.teacher)}</div>`:'';
  const extra=(it.period&&!openDay(it)?`<div class="sc-meta">${esc(periodText(it.period))}</div>`:'')+(it.recommend?`<div class="sc-meta"><b>추천</b> ${esc(it.recommend)}</div>`:'');
  return `<div class="s-card${se?' '+se.cls:''}" style="border-left-color:${c.border};${it.status==='마감'?'opacity:.5':''}"><div class="sc-subj" style="color:${c.text}">${esc(it.subj)}${gt}${se?se.badge:''}${badgeOf(it)}</div><div class="sc-class">${esc(it.class_name)}</div>${teacher}${it.time?`<span class="sc-time">${esc(it.time)}</span>`:''}${it.desc?`<div class="sc-desc">${esc(it.desc)}</div>`:''}${extra}</div>`;
}
function renderSchedule(){
  const grid=document.getElementById('sched-grid'),subjBar=document.getElementById('subj-btns');
  renderFilters();
  if(schedState==='loading'){subjBar.style.display='none';grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">시간표를 불러오고 있어요</div>';return;}
  if(schedState==='fail'){subjBar.style.display='none';grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">지금은 시간표를 불러올 수 없어요.<br>전화나 카카오톡으로 문의해 주세요.</div>';return;}
  if(!curGrade){
    subjBar.style.display='none';
    if(!gradeKeys().length){grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">지금 안내 중인 수업이 없어요. 학원으로 문의해 주세요.</div>';return;}
    grid.innerHTML='<div class="sched-pick"><div class="sp-t">학년을 선택해 주세요.</div><div class="sp-row">'+gradeKeys().map(g=>{const n=(SCHEDULE[g]||[]).filter(i=>i.status!=='마감').length;return `<button type="button" class="sp-card" data-pick="${esc(g)}"><span class="sp-g">${esc(gradeLabel(g))}</span><span class="sp-n">${n?'수업 '+n+'개 →':'학원 문의 →'}</span></button>`;}).join('')+'</div></div>';
    grid.querySelectorAll('.sp-card').forEach(c=>c.addEventListener('click',()=>{curGrade=c.dataset.pick;renderSchedule();}));
    return;
  }
  subjBar.style.display='';
  const base=curGrade==='전체'?allItems():(SCHEDULE[curGrade]||[]);
  const items=base.filter(it=>curSubj==='전체'||it.subj===curSubj);
  if(!items.length){grid.innerHTML=`<div class="sched-empty" style="grid-column:1/-1">${base.length?'이 조건에 맞는 수업이 없어요.':'지금 안내 중인 수업이 없어요. 학원으로 문의해 주세요.'}</div>`;return;}
  grid.innerHTML=items.map(it=>cardHtml(it,{teacher:true,gradeChip:(curGrade==='전체'||curGrade===VAC_KEY)&&it.gradeText&&it.gradeText!=='기타'})).join('');
}
function applyClasses(data){buildSchedule(data);schedState='ok';setUpdated(data.updated);renderSchedule();onRoute();}
function loadSchedule(){
  let cached=null;try{cached=JSON.parse(localStorage.getItem(CLASS_CACHE)||'null');}catch(e){}
  if(cached&&Array.isArray(cached.classes))applyClasses(cached);   /* 지난번 내용 먼저 보여 주고 */
  else{setUpdated(null);renderSchedule();}
  const ctl=window.AbortController?new AbortController():null,timer=setTimeout(()=>ctl&&ctl.abort(),12000);
  fetch(CLASS_API,ctl?{signal:ctl.signal}:{}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})
    .then(data=>{clearTimeout(timer);if(!data||!Array.isArray(data.classes))throw new Error('format');
      try{localStorage.setItem(CLASS_CACHE,JSON.stringify(data));}catch(e){}
      applyClasses(data);})                                          /* 새 내용으로 바꿔 그림 */
    .catch(()=>{clearTimeout(timer);if(schedState!=='ok'){schedState='fail';setUpdated(null);renderSchedule();}});
}
document.getElementById('grade-btns').addEventListener('click',e=>{const btn=e.target.closest('.sf-btn');if(!btn)return;curGrade=curGrade===btn.dataset.g?null:btn.dataset.g;renderSchedule();});
document.getElementById('subj-btns').addEventListener('click',e=>{const btn=e.target.closest('.ss-btn');if(!btn)return;curSubj=btn.dataset.s;renderSchedule();});

/* ── 블로그 글 ──
   ① data 파일의 blogLinks(고정) + ② 두 블로그 최근 글 중 제목에 강사 이름이 들어간 글(자동, 새 글부터 최대 6개)
   제목에 '후기'·'합격수기'가 있으면 수강 후기로, 나머지는 강사 소개의 '블로그 글'로 간다. */
const AUTO_MAX=6;
let POSTS=[];   /* [{title,link,date,blog}] — js/blog.js 가 채움 */
const isReview=s=>/후기|합격\s*수기/.test(s);
const postNo=u=>(String(u).match(/(\d{9,})\/?(?:[?#].*)?$/)||[,String(u)])[1];
function linksOf(t){
  const fixed=(t.blogLinks||[]).map(b=>({t:b.title,u:b.url})),seen=new Set(fixed.map(b=>postNo(b.u)));
  const auto=POSTS.filter(p=>p.title.includes(t.name)&&!seen.has(postNo(p.link))).slice(0,AUTO_MAX).map(p=>({t:p.title,u:p.link,d:p.date}));
  return fixed.concat(auto);
}
const day=d=>{const x=new Date(d);return isNaN(x)?'':x.toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})};
const post=x=>`<a class="po" target="_blank" rel="noopener" href="${esc(x.u)}"><b>${esc(x.t)}</b><span>${x.d?day(x.d):'블로그'}</span></a>`;
/* 같은 과목 새 글 3개: 다른 강사 이름이 든 글·시간표·휴무 공지는 뺌 */
const KW={국어:/국어|문법|문학|시가/,수학:/수학|대수|확률|확통/,영어:/영어/,사회:/사회|사탐|윤리/,과학:/과학|과탐|물리|화학|생명/,논술:/인문\s*논술|남매논술/};
function subjPosts(t,mine){
  const s=t.subjects[0],have=new Set(mine.map(x=>postNo(x.u)));
  return POSTS.filter(p=>p.blog===CFG.blog&&KW[s].test(p.title)&&(s==='논술'||!/논술/.test(p.title))&&!/시간표|휴무|공지/.test(p.title)&&!have.has(postNo(p.link))&&!TEACHERS.some(x=>x.name!==t.name&&p.title.includes(x.name))).slice(0,3).map(p=>({t:p.title,u:p.link,d:p.date}));
}
function news(){const l=POSTS.filter(p=>p.blog===CFG.blog).slice(0,5);$('#news').hidden=!l.length;$('#nl').innerHTML=l.map(p=>post({t:p.title,u:p.link,d:p.date})).join('')}

/* ── 수강 후기 ── */
const RV=REVIEWS.filter(x=>!(x.n||[]).length||x.n.some(find));   /* 이 관에 없는 선생님 후기는 뺌 */
let rs='전체',more=false;
/* 제목에서 이름·과목이 되풀이되는 말을 덜어 냄: '[후기] 국어 김소진T 수강후기' → '국어 수강 후기' */
const short=(s,t)=>s.replace(/^\[.*?\]\s*/,'').replace(t.name+'T','').replace(/수강\s*후기/,'수강 후기').replace('약술 논술','약술논술').replace('합격생 합격수기','합격수기').replace(' (학생 후기 포함)','').replace(/\s+/g,' ').trim();
const reviewsOf=t=>linksOf(t).filter(x=>isReview(x.t)).map(x=>({...x,s:/논술/.test(x.t)?['논술',t.subjects[0]]:[t.subjects[0]]}));
const quote=x=>`<div><b>${x.w}</b><span>${x.s.join(' · ')}${(x.n||[]).length?' · '+x.n.map(n=>n+'T').join(', '):''}</span><p>${x.t}</p></div>`;
function revs(){
  const seen=new Set(),R=TS.map(t=>[t,reviewsOf(t).filter(x=>{const n=postNo(x.u);return !seen.has(n)&&seen.add(n)})]),S=ALL_SUBJ.filter(s=>RV.some(x=>x.s.includes(s))||R.some(r=>r[1].some(x=>x.s.includes(s))));
  if(!S.includes(rs))rs='전체';
  $('#rs').innerHTML=['전체',...S].map(x=>`<button type="button" class="${x===rs?'on':''}" aria-pressed="${x===rs}">${x}</button>`).join('');
  const ok=x=>rs==='전체'||x.s.includes(rs),q=RV.filter(ok),max=narrow()?2:4,mine=t=>RV.filter(x=>ok(x)&&(x.n||[]).includes(t.name)).length,T=R.map(([t,l])=>[t,l.filter(ok)]).filter(x=>x[1].length||mine(x[0]));
  $('#rv').innerHTML=(q.length?`<div class="qs">${(more?q:q.slice(0,max)).map(quote).join('')}</div>`:'')+(!more&&q.length>max?`<button type="button" class="btn l" id="rm">후기 ${q.length-max}개 더 보기</button>`:'')
    +(T.length?`<h3 class="sh3">선생님별 후기</h3><div class="tr">${T.map(([t,l])=>`<div>${photo(t)}<div><b>${nm(t)}</b>${l.map(x=>`<a target="_blank" rel="noopener" href="${esc(x.u)}">${esc(short(x.t,t))}</a>`).join('')}${mine(t)?`<a href="${go(t)}">학생 후기 ${mine(t)}개 보기</a>`:''}</div></div>`).join('')}</div>`:'');
}
$('#rs').onclick=e=>{if(e.target.matches('button')){rs=e.target.textContent;more=false;revs()}};
$('#rv').onclick=e=>{if(e.target.id==='rm'){more=true;revs()}};

/* ── 강사 소개 화면: 주소 뒤 #t=이름 ── */
const TITLE=document.title;
function prof(t){
  const L=linksOf(t),mine=L.filter(x=>!isReview(x.t)),R=L.filter(x=>isReview(x.t)),Q=REVIEWS.filter(x=>(x.n||[]).includes(t.name)),sub=subjPosts(t,L);
  const C=allItems().filter(it=>it.tnames.includes(t.name)),i=TS.indexOf(t),nx=TS[(i+1)%TS.length],pv=TS[(i-1+TS.length)%TS.length];
  const sec=(a,b)=>b?`<section><h2>${a}</h2>${b}</section>`:'',li=a=>`<ul>${a.map(c=>`<li>${c}</li>`).join('')}</ul>`;
  $('#tp').innerHTML=`<div class="w"><a class="bk2" href="#teachers">← ${CFG.f} 강사진</a><div class="pf"><aside>${photo(t,nm(t)+' 사진')}<div class="pa"><span>${subs(t).join(' · ')}</span><h1>${nm(t)}</h1><p>${t.msg||''}</p><a class="btn k" target="_blank" rel="noopener" href="${CFG.kakao}">카톡으로 상담하기</a></div></aside><div class="pm">`
    +sec('이력',t.careerGroups?t.careerGroups.map(x=>`<h3>${x.name}T</h3>${li(x.items)}`).join(''):t.career.length?li(t.career):'')
    +sec('수업',li((t.classes||[t.subjects_teach.join(' · '),t.target&&'대상 '+t.target]).filter(Boolean)))
    +sec('시간표',C.length?`<div class="pc">${C.map(it=>cardHtml(it,{teacher:it.tnames.length>1,gradeChip:!SEASON[it.kind]})).join('')}</div>`:'')
    +sec('강의 영상',(t.videos||[]).length?`<div class="vd">${t.videos.map(v=>`<a target="_blank" rel="noopener" href="https://youtu.be/${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="270"><b>${v.title}</b></a>`).join('')}</div>`:'')
    +sec('수강 후기',Q.length||R.length?(Q.length?`<div class="rv"><div class="qs">${Q.map(quote).join('')}</div></div>`:'')+(R.length?`<div class="pl">${R.map(x=>post({...x,t:x.t.replace(/^\[.*?\]\s*/,'')})).join('')}</div>`:''):'')
    +sec('블로그 글',mine.length?`<div class="pl">${mine.map(post).join('')}</div>`:'')
    +sec(CFG.n+' '+(t.subjects[0]==='논술'?'인문논술':t.subjects[0])+' 소식',sub.length?`<div class="pl">${sub.map(post).join('')}</div>`:'')
    +`<nav class="pn" aria-label="다른 선생님"><a href="${go(pv)}">← ${nm(pv)}</a><a href="${go(nx)}">${nm(nx)} →</a></nav></div></div></div>`;
  document.title=nm(t)+' | '+TITLE;
}
const hashT=()=>{let m=null;try{m=decodeURIComponent(location.hash).match(/^#t=(.+)/)}catch(e){}return m&&find(m[1])};
/* 시간표·블로그 글이 늦게 도착했을 때 열려 있는 강사 소개만 다시 그림 */
function onRoute(){const t=ready&&hashT();if(t)prof(t)}
let back=0,ready=false;
function route(){
  const t=hashT(),was=document.body.classList.contains('pfon');
  if(t&&!was)back=scrollY;
  document.body.classList.toggle('pfon',!!t);$('#tp').hidden=!t;
  const to=y=>scrollTo({top:y,behavior:'instant'});
  if(t){prof(t);to(0)}
  else{document.title=TITLE;
    if(was&&(!location.hash||location.hash==='#teachers')){to(back)}
    else if(/^#[\w-]+$/.test(location.hash)){const e=$(location.hash);if(e&&was)e.scrollIntoView({behavior:'instant'})}}
}
addEventListener('hashchange',route);

/* ── 시작 ── */
if(!MATE.win)document.querySelectorAll('.win-only').forEach(e=>e.remove());else document.querySelectorAll('.win-off').forEach(e=>e.remove());
tiles();list();revs();ready=true;route();
document.addEventListener('mate-blog',e=>{POSTS=e.detail;news();revs();onRoute()});
/* 지금 보고 있는 칸을 맨 위 메뉴에 표시 */
{const A=[...document.querySelectorAll('.mh-tabs a[href^="#"]')];
addEventListener('scroll',()=>{let c=null;if(!document.body.classList.contains('pfon')&&scrollY>120){A.forEach(a=>{if($(a.hash).getBoundingClientRect().top<innerHeight*.35)c=a});if(innerHeight+scrollY>document.body.scrollHeight-60)c=A.at(-1)}
  A.forEach(a=>a.classList.toggle('on',a===c));if(c){const n=c.parentNode;if(n.scrollWidth>n.clientWidth)n.scrollLeft=c.offsetLeft-n.clientWidth/2+c.offsetWidth/2}},{passive:true});}

/* ══ 커리큘럼 (data/curriculum.js) ══ */
(function(){
 const root=document.getElementById('cu-root');if(!root||typeof CURRICULUM==='undefined')return;
 const SUBJ_COLOR={국어:['#FEF9C3','#854D0E','#EAB308'],수학:['#DCFCE7','#166534','#22C55E'],영어:['#FCE7F3','#9D174D','#EC4899'],사회:['#EDE9FE','#5B21B6','#7C3AED'],과학:['#E0F2FE','#075985','#0EA5E9'],논술:['#E4ECF7','#2F558C','#7C9FD0']};
 const ORDER=['국어','수학','영어','사회','과학','논술'],GORDER=['고1','고2','고3 (수능+내신)','고3·N수 (수능)'];
 const LINK=typeof CURRICULUM_BOOK_LINK!=='undefined'?CURRICULUM_BOOK_LINK:{};
 const list=CURRICULUM.slice().sort((a,b)=>ORDER.indexOf(a.subj)-ORDER.indexOf(b.subj));
 let si=0,gk='고1';
 const bk=t=>t.replace(/「[^」]+」/g,m=>`<b class="cu-bk">${m}</b>`);
 const ul=a=>`<ul>${a.map(t=>`<li>${bk(t)}</li>`).join('')}</ul>`;
 const dots=n=>`<div class="cu-dots">${Array.from({length:n},(_,j)=>`<i class="${j?'':'on'}"></i>`).join('')}</div>`;
 function row(r){
  const body=r.g?r.g.map(x=>`<h5>${x[0]}</h5>${ul(x[1])}`).join(''):(r.t?`<h5>${r.t}</h5>`:'')+ul(r.items);
  const side=r.aim?`<em>수업 중심 목표</em>${r.aim}`:`<em>클리닉</em>${r.clinic}`;
  return `<div class="cu-row ${r.k}"><div>${r.w?`<div class="cu-when">${r.w}</div>`:''}<span class="cu-tag">${r.tag}</span></div><div>${body}</div><div class="cu-aim">${side}</div></div>`;
 }
 function render(){
  const c=list[si],[bg,fg,ln]=SUBJ_COLOR[c.subj],gs=Object.keys(c.grades).sort((a,b)=>GORDER.indexOf(a)-GORDER.indexOf(b));
  const k0=gs.includes(gk)?gk:gs[0],g=c.grades[k0];
  root.style.cssText=`--sb:${bg};--sc:${fg};--sl:${ln}`;
  const main=g.tbd?`<div class="cu-tbd"><b>${c.subj} ${k0} 커리큘럼을 준비하고 있어요</b>자세한 내용은 상담에서 안내해 드려요.</div>`:`
   <div class="cu-head"><small>${c.subj} · ${k0}</small><div class="cu-slogan">${g.slogan}</div>${g.sub?`<div class="cu-course">${g.sub}</div>`:''}</div>
   <div class="cu-body">
    <div class="cu-sub">학습 단계</div>
    <div class="cu-steps">${g.steps.map(s=>`<div><b>${s[0]}</b><strong>${s[1]}</strong><span>${s[2]}</span></div>`).join('')}</div>
    <div class="cu-sub">수업 목표</div>
    <div class="cu-goals">${g.goals.map(x=>`<div class="cu-goal"><h4>${x[0]}</h4><p>${x[1].join(' ')}</p></div>`).join('')}</div>${dots(g.goals.length)}
    <div class="cu-sub">${c.road||'연간 로드맵'}</div>
    <div class="cu-tl">${g.rows.map(row).join('')}</div>${dots(g.rows.length)}
    <div class="cu-sub">관리 시스템</div>
    <div class="cu-care">${g.care.map(x=>`<span>${x}</span>`).join('')}</div>
   </div>`;
  root.innerHTML=`<div class="cu-tabs">${list.map((x,i)=>{const s=SUBJ_COLOR[x.subj];return `<button type="button" class="cu-tab${i===si?' on':''}" style="--sb:${s[0]};--sc:${s[1]};--sl:${s[2]}" data-s="${i}">${x.subj}</button>`}).join('')}</div>
  <div class="cu-box">${gs.length>1?`<div class="cu-grades">${gs.map(k=>`<button type="button" class="cu-gbtn${k===k0?' on':''}" data-g="${k}">${k}</button>`).join('')}</div>`:''}
  ${main}
  <div class="cu-foot"><span>${c.foot||'내신 대비 기간은 학교별 학사일정에 따라 달라져요. 반은 레벨테스트 뒤에 정해요.'}</span><div class="cu-foot-btns">${LINK[c.subj]?`<a class="lab" href="${LINK[c.subj]}">${c.subj} 자체 교재 보기 →</a>`:''}<a href="#schedule">${c.subj} 시간표 보기 →</a></div></div></div>`;
  root.querySelectorAll('.cu-goals,.cu-tl').forEach(f=>f.addEventListener('scroll',()=>{const st=f.children,w=st[0].offsetWidth+10,n=Math.min(Math.round(f.scrollLeft/w),st.length-1);f.nextElementSibling.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===n))}));
 }
 root.addEventListener('click',e=>{const t=e.target.closest('.cu-tab');if(t){si=+t.dataset.s;render();return}
  const g=e.target.closest('.cu-gbtn');if(g){gk=g.dataset.g;render()}});
 render();
})();

$('#cu-more').onclick=e=>{const o=$('#cu-root').classList.toggle('min');e.target.textContent=o?'로드맵·관리까지 모두 보기':'접기';e.target.setAttribute('aria-expanded',!o);if(o)$('#curriculum').scrollIntoView()};
loadSchedule();
