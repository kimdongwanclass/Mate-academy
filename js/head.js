/* 맨 위 메뉴 (모든 페이지 공용) — <script src="js/head.js" data-p="home" data-b="mokdong"></script> 를 body 맨 앞에 둠
   data-p: 지금 페이지(home=관 홈페이지, winter, allcare, matelab) / data-b: 관(홈페이지에만)
   마지막으로 본 관을 기기에 기억해 두고, 다른 페이지의 '강사진·시간표' 메뉴가 그 관으로 가게 함 */
(function(){
  var me=document.currentScript,p=me.dataset.p,b=me.dataset.b||'',KEY='mate_b',C={mokdong:['목동','#125E32'],gimpo:['김포','#0C357F']};
  try{if(b)localStorage.setItem(KEY,b);else b=localStorage.getItem(KEY)||''}catch(e){}
  if(!C[b])b='';
  var k=b||'mokdong',home=p==='home',at=home?'':k+'.html';
  /* 겨울특강 메뉴는 2월 말까지만 보임 (한국 시간) */
  var win=Date.now()<=new Date('2027-02-28T23:59:59+09:00').getTime();
  var M=[win&&['winter.html?b='+k,'겨울특강','winter'],[at+'#teachers','강사진'],[at+'#curriculum','커리큘럼'],[at+'#schedule','시간표'],[at+'#reviews','수강 후기'],['allcare.html','올케어','allcare'],['matelab.html','메이트랩','matelab'],[at+'#consult','상담']];
  var svg='<svg viewBox="0 0 2000 1765" aria-hidden="true"><circle cx="845" cy="187" r="187" fill="#EA5514"/><circle cx="1458" cy="187" r="187" fill="currentColor"/><path d="M506 498H1120L989 820H801L466 1125H678L425 1765H0Z" fill="#EA5514"/><path d="M1120 498H2000L1870 820H1415L1039 1765H613L989 820Z" fill="currentColor"/><path d="M1542 940L1870 1765H1445L1329 1465Z" fill="currentColor"/></svg>';
  if(b)document.documentElement.style.setProperty('--g',C[b][1]);
  me.insertAdjacentHTML('beforebegin','<header class="mh'+(home?' fix':'')+'"><div class="mh-in">'
    +'<a class="mh-logo'+(b?'':' all')+'" href="'+(b?b+'.html':'index.html')+'" aria-label="메이트'+(b?' '+C[b][0]+'관':'학원')+' 첫 화면">'+svg+'<i>메이트</i><span>'+(b?C[b][0]:'학원')+'</span></a>'
    +'<nav class="mh-gw" aria-label="관 고르기">'+['mokdong','gimpo'].map(function(x){return '<a href="'+x+'.html"'+(home&&x===b?' aria-current="page"':'')+'>'+C[x][0]+'관</a>'}).join('')+'</nav>'
    +'<nav class="mh-tabs" aria-label="주 메뉴">'+M.filter(Boolean).map(function(m){return '<a href="'+m[0]+'"'+(m[2]===p?' class="on" aria-current="page"':'')+'>'+m[1]+'</a>'}).join('')+'</nav></div></header>');
  if(!home){var on=document.querySelector('.mh-tabs .on');if(on)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+on.offsetWidth/2}
  window.MATE={b:k,win:win};
})();
