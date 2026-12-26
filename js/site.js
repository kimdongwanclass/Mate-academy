/* 메이트 학원 지점 페이지 공통 기능 (목동·김포 공용) */
const SUBJ_ORDER=['국어','수학','영어','사회','과학'];
{const base=TEACHERS.filter(t=>!t.hidden).map((t,k)=>{const si=SUBJ_ORDER.indexOf(t.subjects[0]);return {t,k:T_FIRST.includes(t.name)?T_FIRST.indexOf(t.name):100+(si<0?99:si)*100+k};});
 base.sort((a,b)=>a.k-b.k);TEACHERS.splice(0,TEACHERS.length,...base.map(x=>x.t));}
/* 여러 과목 강사는 과목 색을 섞어 보여 줌 */
function gradOf(cols,deg){if(cols.length===1)return cols[0];const n=cols.length;return 'linear-gradient('+(deg||135)+'deg,'+cols.map((c,i)=>c+' '+(i/n*100).toFixed(2)+'% '+((i+1)/n*100).toFixed(2)+'%').join(',')+')';}
function darkOf(hex){const h=hex.replace('#','');const m=i=>Math.round(parseInt(h.substr(i,2),16)*.32+17*.68);return 'rgb('+m(0)+','+m(2)+','+m(4)+')';}
const BG_SUBJ={'안호수':'수학'};
function sCols(t,key){if(key==='bg'&&BG_SUBJ[t.name])return [SC[BG_SUBJ[t.name]].bg];return [(SC[t.subjects[0]]||SC['국어'])[key]];}

function renderTeachers(filter){
  const grid=document.getElementById('t-grid');
  grid.innerHTML=TEACHERS.map((t,idx)=>{
    const hidden=(filter!=='전체'&&!t.filters.includes(filter))?'hidden':'';
    const roleHtml=t.role?`<span class="t-role">${t.role}</span>`:'';
    const ps=PHOTO_DATA[t.name]||'';
    const primaryC=SC[BG_SUBJ[t.name]||t.subjects[0]]||SC['국어'];
    const ph=ps?`<img src="${ps}" alt="${t.name}" loading="lazy"/>`
      :`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:rgba(255,255,255,.9);background:${primaryC.avatar}">${t.name.charAt(0)}</div>`;
    const badgesHtml=t.subjects.map(s=>{const c=SC[s]||{bg:'#eee',text:'#444'};return `<span class="t-badge" style="background:${c.bg};color:${c.text}">${s}</span>`;}).join('');
    return `<div class="t-card" ${hidden} style="--sc:${primaryC.avatar};--sc-lt:${primaryC.bg};--sc-grad:${gradOf(sCols(t,'avatar'))};--sc-lt-grad:${gradOf(sCols(t,'bg'))}" onclick="openTeacher(${idx})">
      <div class="t-photo">${ph}</div>
      <div class="t-info">
        <div class="t-badges">${badgesHtml}</div>
        <div class="t-name-row"><div class="t-name">${t.name}</div>${roleHtml}</div>
        ${t.msg?`<div class="t-msg">${t.msg}</div>`:''}
        <div class="t-more">상세 프로필 →</div>
      </div>
    </div>`;
  }).join('');
}
renderTeachers('전체');
/* 보이는 강사가 없는 과목 버튼은 숨김 — 강사를 다시 켜면 버튼도 자동으로 보임 */
document.querySelectorAll('.t-filter-btn').forEach(b=>{if(b.dataset.f!=='전체'&&!TEACHERS.some(t=>t.filters.includes(b.dataset.f)))b.style.display='none';});
/* 강사진 미리보기(탭 밖, 항상 보임) — 2026-11-22 */
(function(){const row=document.getElementById('tp-row');if(!row)return;
  row.innerHTML=TEACHERS.map((t,idx)=>{const c=SC[t.subjects[0]]||SC['국어'];const ps=PHOTO_DATA[t.name]||'';
    const ph=ps?`<img src="${ps}" alt="" loading="lazy"/>`:`<span class="tp-ini" style="background:${c.avatar}">${t.name.charAt(0)}</span>`;
    return `<button type="button" class="tp-card" onclick="openTeacher(${idx})" aria-label="${t.name} 선생님 프로필"><span class="tp-ph" style="background:${c.bg}">${ph}</span><span class="tp-sub" style="color:${c.text}">${t.subjects[0]}</span><span class="tp-name">${t.name}</span></button>`;}).join('');
  const step=()=>Math.max(row.clientWidth*.8,160);
  const upd=()=>{document.querySelector('.tp-prev').disabled=row.scrollLeft<4;document.querySelector('.tp-next').disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-4;};
  document.querySelector('.tp-prev').onclick=()=>row.scrollBy({left:-step(),behavior:'smooth'});
  document.querySelector('.tp-next').onclick=()=>row.scrollBy({left:step(),behavior:'smooth'});
  row.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();})();
document.getElementById('t-filter-bar').addEventListener('click',e=>{
  const btn=e.target.closest('.t-filter-btn');if(!btn)return;
  document.querySelectorAll('.t-filter-btn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');renderTeachers(btn.dataset.f);
});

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
const SEASON={'겨울':{cls:'s-winter',badge:'<span class="sc-badge sc-winter">❄ 겨울방학 특강</span>'},
              '여름':{cls:'s-summer',badge:'<span class="sc-badge sc-summer">☀ 여름방학 특강</span>'}};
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
  if(schedState==='loading'){subjBar.style.display='none';grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">시간표를 불러오는 중입니다…</div>';return;}
  if(schedState==='fail'){subjBar.style.display='none';grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">시간표 준비 중입니다.<br>전화 또는 카카오톡으로 문의해 주세요.</div>';return;}
  if(!curGrade){
    subjBar.style.display='none';
    if(!gradeKeys().length){grid.innerHTML='<div class="sched-empty" style="grid-column:1/-1">현재 안내 중인 수업이 없습니다. 학원으로 문의해 주세요.</div>';return;}
    grid.innerHTML='<div class="sched-pick"><div class="sp-t">학년을 선택해 주세요.</div><div class="sp-row">'+gradeKeys().map(g=>{const n=(SCHEDULE[g]||[]).filter(i=>i.status!=='마감').length;return `<button type="button" class="sp-card" data-pick="${esc(g)}"><span class="sp-g">${esc(gradeLabel(g))}</span><span class="sp-n">${n?'수업 '+n+'개 →':'학원 문의 →'}</span></button>`;}).join('')+'</div></div>';
    grid.querySelectorAll('.sp-card').forEach(c=>c.addEventListener('click',()=>{curGrade=c.dataset.pick;renderSchedule();}));
    return;
  }
  subjBar.style.display='';
  const base=curGrade==='전체'?allItems():(SCHEDULE[curGrade]||[]);
  const items=base.filter(it=>curSubj==='전체'||it.subj===curSubj);
  if(!items.length){grid.innerHTML=`<div class="sched-empty" style="grid-column:1/-1">${base.length?'해당 조건의 수업이 없습니다.':'현재 안내 중인 수업이 없습니다. 학원으로 문의해 주세요.'}</div>`;return;}
  grid.innerHTML=items.map(it=>cardHtml(it,{teacher:true,gradeChip:(curGrade==='전체'||curGrade===VAC_KEY)&&it.gradeText&&it.gradeText!=='기타'})).join('');
}
function applyClasses(data){buildSchedule(data);schedState='ok';setUpdated(data.updated);renderSchedule();}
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
loadSchedule();

/* Detail */
const dp=document.getElementById('page-detail');let savedScroll=0;
/* ── 강사 프로필의 블로그 글·수강후기 ──
   ① data 파일의 blogLinks(고정) + ② 두 블로그 최근 글 중 제목에 강사 이름이 들어간 글(자동, 새 글 순 최대 6개)
   제목에 '후기'·'합격수기'가 있으면 '수강후기' 칸, 나머지는 '관련 블로그 링크' 칸에 넣는다.
   data 파일에 reviews:[{txt:'후기 내용',who:'고3 학부모',det:'수강 과목 : 영어'}]를 적으면 후기 글이 카드로 같이 나온다. */
const BLOG_IDS=['edumate_mokdong','yourmate_gimpo'],BLOG_POSTS_KEY='blog_posts_all',AUTO_MAX=6;
let BLOG_POSTS=[],curTeacher=null;
try{BLOG_POSTS=JSON.parse(localStorage.getItem(BLOG_POSTS_KEY)||'[]')||[];}catch(e){}
const postNo=u=>{const m=String(u).match(/(\d{9,})\/?(?:[?#].*)?$/);return m?m[1]:String(u);};
const isReviewTitle=s=>/후기|합격\s*수기/.test(s);
function teacherLinks(t){
  const fixed=(t.blogLinks||[]).map(b=>({title:b.title,url:b.url}));
  const seen=new Set(fixed.map(b=>postNo(b.url)));
  const auto=BLOG_POSTS.filter(p=>p&&p.title&&p.title.includes(t.name)&&/^https:\/\/(m\.)?blog\.naver\.com\//.test(p.link)&&!seen.has(postNo(p.link))&&seen.add(postNo(p.link)))
    .sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,AUTO_MAX).map(p=>({title:p.title,url:p.link}));
  return fixed.concat(auto);
}
function renderTeacherLinks(t){
  const all=teacherLinks(t);
  const btn=b=>`<a href="${esc(b.url)}" target="_blank" rel="noopener" class="blog-link-btn">${esc(b.title)} ↗</a>`;
  const rv=all.filter(b=>isReviewTitle(b.title)),etc=all.filter(b=>!isReviewTitle(b.title));
  const cards=(t.reviews||[]).map(r=>`<div class="d-rv"><p class="d-rv-txt">${esc(r.txt)}</p><div class="d-rv-who">${esc(r.who||'')}${r.det?` <span>${esc(r.det)}</span>`:''}</div></div>`).join('');
  const rt=document.getElementById('d-rv-title'),rb=document.getElementById('d-rv');
  if(rt&&rb){rt.style.display=(cards||rv.length)?'':'none';rb.innerHTML=cards+(rv.length?`<div class="blog-links">${rv.map(btn).join('')}</div>`:'');}
  const bt=document.getElementById('d-blog-title'),bl=document.getElementById('d-blog-links');
  const rest=(rt&&rb)?etc:all;
  bt.style.display=rest.length?'':'none';bl.innerHTML=rest.map(btn).join('');
}
if(location.protocol!=='file:'){
  Promise.all(BLOG_IDS.map(id=>fetch('/api/blog?id='+id).then(r=>r.ok?r.json():{items:[]}).then(d=>d.items||[]).catch(()=>null)))
    .then(rs=>{if(rs.every(r=>r===null))return;
      const fresh=[].concat(...rs.map(r=>r||[]));const got=new Set(fresh.map(p=>postNo(p.link)));
      /* 한쪽 블로그만 실패했을 때는 저장해 둔 글을 그대로 둠 */
      BLOG_POSTS=rs.some(r=>r===null)?fresh.concat(BLOG_POSTS.filter(p=>!got.has(postNo(p.link)))):fresh;
      try{localStorage.setItem(BLOG_POSTS_KEY,JSON.stringify(BLOG_POSTS));}catch(e){}
      if(curTeacher&&dp.classList.contains('open'))renderTeacherLinks(curTeacher);});
}
function openTeacher(idx){
  const t=TEACHERS[idx];const primaryC=SC[BG_SUBJ[t.name]||t.subjects[0]]||SC['국어'];
  {const h=primaryC.avatar.replace('#','');const mix=i=>Math.round(parseInt(h.substr(i,2),16)*.32+17*.68);
   dp.style.setProperty('--dc',primaryC.avatar);dp.style.setProperty('--dc-lt',primaryC.bg);
   dp.style.setProperty('--dh','rgb('+mix(0)+','+mix(2)+','+mix(4)+')');
   dp.style.setProperty('--dh-grad',gradOf(sCols(t,'avatar').map(darkOf),110));dp.style.setProperty('--dc-lt-grad',gradOf(sCols(t,'bg'),135));}
  document.getElementById('d-photo').src=PHOTO_DATA[t.name]||'';
  document.getElementById('d-subject').textContent=t.subjects.join(' · ');
  document.getElementById('d-breadcrumb').textContent=t.name+(t.team?' 프로필':' 강사 프로필');
  document.getElementById('d-name').innerHTML=t.name+(t.role?` <span class="detail-role-badge">${t.role}</span>`:'');
  document.getElementById('d-msg').textContent=t.msg?'"'+t.msg+'"':'';
  document.getElementById('d-tags').innerHTML=t.tags.slice(0,3).map(tg=>`<span class="detail-tag">${tg}</span>`).join('');
  {const st=document.getElementById('d-sch-title'),sb=document.getElementById('d-sched');
   const rows=allItems().filter(it=>it.tnames.includes(t.name));
   if(rows.length){st.style.display='';sb.innerHTML=rows.map(it=>cardHtml(it,{teacher:it.tnames.length>1,gradeChip:!SEASON[it.kind]})).join('');}
   else{st.style.display='none';sb.innerHTML='';}}
  document.getElementById('d-career').innerHTML=t.careerGroups?t.careerGroups.map(g=>`<div class="d-cr-h">${g.name}</div>`+g.items.map(c=>`<div class="d-cr">${c}</div>`).join('')).join(''):t.career.map(c=>`<div class="d-cr">${c}</div>`).join('');
  {const ct=document.getElementById('d-cls-title'),cl=document.getElementById('d-cls'),cs=t.classes||[];
   if(ct&&cl){ct.style.display=cs.length?'':'none';cl.style.display=cs.length?'':'none';cl.innerHTML=cs.map(c=>`<div class="d-cr">${c}</div>`).join('');}}
  curTeacher=t;renderTeacherLinks(t);
  const vt=document.getElementById('d-vid-title');const vl=document.getElementById('d-vid-links');
  if(t.videos&&t.videos.length){vt.style.display='';vl.innerHTML=t.videos.map(v=>`<a href="https://youtu.be/${v.id}" target="_blank" rel="noopener" class="vid-card"><span class="vid-th"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"/><span class="vid-play" aria-hidden="true"></span></span><span class="vid-t">${v.title} <span class="vid-yt">YouTube ↗</span></span></a>`).join('');}
  else{vt.style.display='none';vl.innerHTML='';}
  savedScroll=window.scrollY;document.body.style.overflow='hidden';dp.classList.add('open');dp.scrollTop=0;
}
function closeDetail(){dp.classList.remove('open');document.body.style.overflow='';window.scrollTo(0,savedScroll);}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dp.classList.contains('open'))closeDetail();});

/* Header & scroll */
const hd=document.getElementById('hd');const tb=document.getElementById('topbar');
const mbItems=document.querySelectorAll('.mb-item');
const sections=['teachers','curriculum','schedule','reviews','consult'];
let py=0;
window.addEventListener('scroll',()=>{
  const y=window.scrollY;
  hd.classList.toggle('scrolled',y>10);
  document.getElementById('stb').classList.toggle('on',y>400);
  /* 맨 위 바(지점 버튼)는 제자리에 두고, 메뉴 바만 따라 내려오며 화면 맨 위에 딱 붙는다 */
  hd.style.top=Math.max(0,tb.offsetHeight-y)+'px';
  let cur='';sections.forEach(id=>{const el=document.getElementById(id);if(el&&el.offsetParent!==null&&el.getBoundingClientRect().top<200)cur=id;});
  mbItems.forEach(item=>item.classList.toggle('active',item.getAttribute('href')==='#'+cur));
  py=y;
},{passive:true});
const burger=document.getElementById('burger');const mob=document.getElementById('mob');
burger.addEventListener('click',()=>{burger.classList.toggle('on');mob.classList.toggle('on');document.body.style.overflow=mob.classList.contains('on')?'hidden':'';});
document.querySelectorAll('.ml,.ml2').forEach(l=>l.addEventListener('click',()=>{burger.classList.remove('on');mob.classList.remove('on');document.body.style.overflow='';}));
const obs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');obs.unobserve(e.target);}});},{threshold:.08,rootMargin:'0px 0px -32px 0px'});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));


/* ── POPUP ── */
(function(){
  const KEY=POPUP_KEY,today=new Date().toDateString(),pp=document.getElementById('popup');
  let skip=null;try{skip=localStorage.getItem(KEY);}catch(e){}
  /* data-until="YYYY-MM-DD" — 그날(한국 시간) 밤 12시가 지나면 팝업을 띄우지 않음 */
  const until=pp.dataset.until;
  if(until&&Date.now()>new Date(until+'T23:59:59+09:00').getTime()){pp.remove();return;}
  if(skip!==today)setTimeout(()=>pp.classList.add('show'),500);
  const close=()=>pp.classList.remove('show');
  document.getElementById('pp-close').addEventListener('click',close);
  document.getElementById('pp-today').addEventListener('click',()=>{try{localStorage.setItem(KEY,today);}catch(e){}close();});
  pp.addEventListener('click',e=>{if(e.target===pp)close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
})();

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
  return `<div class="cu-row ${r.k}"><div><div class="cu-when">${r.w}</div><span class="cu-tag">${r.tag}</span></div><div>${body}</div><div class="cu-aim">${side}</div></div>`;
 }
 function render(){
  const c=list[si],[bg,fg,ln]=SUBJ_COLOR[c.subj],gs=Object.keys(c.grades).sort((a,b)=>GORDER.indexOf(a)-GORDER.indexOf(b));
  if(!gs.includes(gk))gk=gs[0];const g=c.grades[gk];
  root.style.cssText=`--sb:${bg};--sc:${fg};--sl:${ln}`;
  const main=g.tbd?`<div class="cu-tbd"><b>${c.subj} ${gk} 커리큘럼을 준비하고 있습니다</b>자세한 내용은 상담에서 안내해 드립니다.</div>`:`
   <div class="cu-head"><small>${c.subj} · ${gk}</small><div class="cu-slogan">${g.slogan}</div>${g.sub?`<div class="cu-course">${g.sub}</div>`:''}</div>
   <div class="cu-body">
    <div class="cu-sub">학습 단계</div>
    <div class="cu-steps">${g.steps.map(s=>`<div><b>${s[0]}</b><strong>${s[1]}</strong><span>${s[2]}</span></div>`).join('')}</div>
    <div class="cu-sub">수업 목표</div>
    <div class="cu-goals">${g.goals.map(x=>`<div class="cu-goal"><h4>${x[0]}</h4><p>${x[1].join(' ')}</p></div>`).join('')}</div>${dots(g.goals.length)}
    <div class="cu-sub">연간 로드맵</div>
    <div class="cu-tl">${g.rows.map(row).join('')}</div>${dots(g.rows.length)}
    <div class="cu-sub">관리 시스템</div>
    <div class="cu-care">${g.care.map(x=>`<span>${x}</span>`).join('')}</div>
   </div>`;
  root.innerHTML=`<div class="cu-tabs">${list.map((x,i)=>{const s=SUBJ_COLOR[x.subj];return `<button type="button" class="cu-tab${i===si?' on':''}" style="--sb:${s[0]};--sc:${s[1]};--sl:${s[2]}" data-s="${i}">${x.subj}</button>`}).join('')}</div>
  <div class="cu-box"><div class="cu-grades">${gs.map(k=>`<button type="button" class="cu-gbtn${k===gk?' on':''}" data-g="${k}">${k}</button>`).join('')}</div>
  ${main}
  <div class="cu-foot"><span>내신 대비 기간은 학교별 학사일정에 따라 조정됩니다. 반 편성은 레벨테스트 후 배정합니다.</span><div class="cu-foot-btns">${LINK[c.subj]?`<a class="lab" href="${LINK[c.subj]}">${c.subj} 자체 교재 보기 →</a>`:''}<a href="#schedule">${c.subj} 시간표 보기 →</a></div></div></div>`;
  root.querySelectorAll('.cu-goals,.cu-tl').forEach(f=>f.addEventListener('scroll',()=>{const st=f.children,w=st[0].offsetWidth+10,n=Math.min(Math.round(f.scrollLeft/w),st.length-1);f.nextElementSibling.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===n))}));
 }
 root.addEventListener('click',e=>{const t=e.target.closest('.cu-tab');if(t){si=+t.dataset.s;render();return}
  const g=e.target.closest('.cu-gbtn');if(g){gk=g.dataset.g;render()}});
 render();
})();
