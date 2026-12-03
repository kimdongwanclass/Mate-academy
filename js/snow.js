/* 눈 내리기 (모든 페이지 공용) — 화면 왼쪽 아래 ❄ 버튼으로 켰다 껐다. 고른 값은 기기에 기억됨.
   2027-02-28(한국 시간)이 지나면 자동으로 사라짐. 움직임 줄이기를 켠 기기에서는 처음에 꺼져 있음. */
(function(){
  if(Date.now()>new Date('2027-02-28T23:59:59+09:00').getTime())return;
  var KEY='mate_snow',on,cv,ctx,flakes=[],raf=0,W=0,H=0,dpr=1,last=0;
  try{var v=localStorage.getItem(KEY);on=v===null?!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches):v==='1'}catch(e){on=true}
  var st=document.createElement('style');
  st.textContent='#snow-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1900}'
    +'#snow-btn{position:fixed;left:16px;bottom:calc(var(--kk-b,18px) + env(safe-area-inset-bottom,0px));z-index:690;display:flex;align-items:center;gap:6px;height:44px;padding:0 14px 0 12px;border-radius:99px;border:1px solid rgba(0,0,0,.1);background:rgba(255,255,255,.94);color:#234;font:700 13px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.16)}'
    +'#snow-btn i{font-style:normal;font-size:17px;color:#4A90D9}#snow-btn.off{color:#888}#snow-btn.off i{color:#AAA}'
    +'@media print{#snow-cv,#snow-btn{display:none}}';
  document.head.appendChild(st);
  function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=window.innerWidth;H=window.innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
  function mk(top){var r=1.4+Math.random()*2.8;return {x:Math.random()*W,y:top?-10:Math.random()*H,r:r,v:18+r*14+Math.random()*14,a:Math.random()*6.3,s:.4+Math.random()*.9,o:.55+Math.random()*.4}}
  function fill(){var n=Math.max(26,Math.min(70,Math.round(W*H/22000)));flakes=[];for(var i=0;i<n;i++)flakes.push(mk(false))}
  function tick(t){
    var dt=Math.min((t-last)/1000||0,.05);last=t;
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<flakes.length;i++){var f=flakes[i];
      f.y+=f.v*dt;f.a+=f.s*dt;f.x+=Math.sin(f.a)*14*dt;
      if(f.y>H+8){flakes[i]=mk(true);continue}
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.2832);
      ctx.fillStyle='rgba(255,255,255,'+f.o+')';ctx.fill();
      ctx.lineWidth=1;ctx.strokeStyle='rgba(120,160,210,'+(f.o*.55)+')';ctx.stroke();   /* 흰 바탕에서도 보이게 옅은 하늘색 테두리 */
    }
    raf=requestAnimationFrame(tick);
  }
  function start(){
    if(!cv){cv=document.createElement('canvas');cv.id='snow-cv';cv.setAttribute('aria-hidden','true');ctx=cv.getContext('2d');document.body.appendChild(cv);window.addEventListener('resize',function(){size()})}
    cv.style.display='';size();fill();last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(raf);raf=0;if(cv){ctx.clearRect(0,0,W,H);cv.style.display='none'}}
  function mount(){
    var b=document.createElement('button');b.type='button';b.id='snow-btn';
    function label(){b.className=on?'':'off';b.innerHTML='<i aria-hidden="true">❄</i>'+(on?'눈 끄기':'눈 켜기');b.setAttribute('aria-pressed',String(on))}
    b.addEventListener('click',function(){on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}label();on?start():stop()});
    label();document.body.appendChild(b);if(on)start();
    document.addEventListener('visibilitychange',function(){if(!on)return;if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(!raf){last=0;raf=requestAnimationFrame(tick)}});
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
