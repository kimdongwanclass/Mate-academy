/* 두 관 네이버 블로그의 최근 글(각 50개)을 받아 와서 'mate-blog' 신호로 알려 줌 → js/site.js 가 강사 소개·후기·학원 소식에 씀
   - 데이터: /api/blog?id=… (netlify/functions/blog.mjs)
   - 마지막으로 받은 글을 기기에 저장해 두고 먼저 보여 줌. 한쪽 블로그만 실패하면 그쪽은 저장해 둔 글을 그대로 씀 */
(function(){
  const IDS=['edumate_mokdong','yourmate_gimpo'],KEY='mate_blog_posts';
  let had={};try{had=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  const send=()=>document.dispatchEvent(new CustomEvent('mate-blog',{detail:IDS.flatMap(id=>(had[id]||[]).map(p=>({...p,blog:id})))
    .filter(p=>p.title&&/^https:\/\/(m\.)?blog\.naver\.com\//.test(p.link)).sort((a,b)=>new Date(b.date)-new Date(a.date))}));
  send();
  if(location.protocol==='file:')return;
  Promise.all(IDS.map(id=>fetch('/api/blog?id='+id).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.items&&d.items.length)had[id]=d.items}).catch(()=>{})))
    .then(()=>{try{localStorage.setItem(KEY,JSON.stringify(had))}catch(e){}send()});
})();
