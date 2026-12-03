/* 카카오톡 채널 상담 버튼 (모든 페이지 공용) — 화면 오른쪽 아래에 떠 있음
   <script src="js/kakao.js" data-b="mokdong|gimpo"> : 그 관 채널로 바로 연결
   data-b 가 없으면 누를 때 목동관/김포관을 고르는 작은 창이 뜸
   다른 스크립트에서 window.mateKakao.set('mokdong'|'gimpo'|'') 로 바꿀 수 있음 */
(function(){
  var CH={mokdong:['목동관','http://pf.kakao.com/_AALWX/chat'],gimpo:['김포관','http://pf.kakao.com/_xfAZaX/chat']};
  var me=document.currentScript,cur=(me&&me.getAttribute('data-b'))||'';
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#191919" d="M12 3.5c-5.2 0-9.4 3.3-9.4 7.4 0 2.6 1.7 4.9 4.3 6.2l-.9 3.3c-.1.4.3.7.6.4l3.9-2.6c.5.1 1 .1 1.5.1 5.2 0 9.4-3.3 9.4-7.4S17.2 3.5 12 3.5z"/></svg>';
  var css='#kk-fab{position:fixed;right:16px;bottom:calc(var(--kk-b,18px) + env(safe-area-inset-bottom,0px));z-index:690;font-family:inherit}'
    +'#kk-btn{display:flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border:0;border-radius:99px;background:#FEE500;color:#191919;font:800 15px/1 inherit;font-family:inherit;letter-spacing:-.02em;cursor:pointer;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.22);transition:transform .15s,box-shadow .15s}'
    +'#kk-btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,0,0,.26)}#kk-btn svg{width:26px;height:26px;flex:none}'
    +'#kk-menu{position:absolute;right:0;bottom:62px;min-width:190px;background:#fff;border-radius:14px;padding:8px;box-shadow:0 10px 34px rgba(0,0,0,.24);border:1px solid #E4E4E4}'
    +'#kk-menu[hidden]{display:none}#kk-menu p{font-size:12.5px;font-weight:700;color:#666;padding:6px 10px 8px}'
    +'#kk-menu a{display:flex;align-items:center;justify-content:space-between;min-height:46px;padding:0 12px;border-radius:9px;font-size:15.5px;font-weight:800;color:#191919;text-decoration:none}'
    +'#kk-menu a:hover{background:#FFF7C2}#kk-menu a span{font-size:12px;font-weight:700;color:#888}'
    +'@media print{#kk-fab{display:none}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var box=document.createElement('div');box.id='kk-fab';
  function draw(){
    if(CH[cur]){
      box.innerHTML='<a id="kk-btn" href="'+CH[cur][1]+'" target="_blank" rel="noopener" aria-label="'+CH[cur][0]+' 카카오톡 채널로 문의하기">'+ICON+'문의하기</a>';
    }else{
      box.innerHTML='<div id="kk-menu" hidden><p>어느 관에 문의하시나요?</p>'
        +['mokdong','gimpo'].map(function(k){return '<a href="'+CH[k][1]+'" target="_blank" rel="noopener">'+CH[k][0]+'<span>카톡 채널 →</span></a>'}).join('')
        +'</div><button type="button" id="kk-btn" aria-haspopup="true" aria-expanded="false" aria-label="카카오톡 채널로 문의하기">'+ICON+'문의하기</button>';
      var b=box.querySelector('#kk-btn'),m=box.querySelector('#kk-menu');
      b.addEventListener('click',function(e){e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))});
    }
  }
  document.addEventListener('click',function(e){var m=document.getElementById('kk-menu');if(m&&!m.hidden&&!box.contains(e.target)){m.hidden=true}});
  document.addEventListener('keydown',function(e){var m=document.getElementById('kk-menu');if(m&&e.key==='Escape')m.hidden=true});
  function mount(){draw();document.body.appendChild(box)}
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
  window.mateKakao={set:function(b){cur=b||'';draw()},channels:CH};
})();
