/* © mitsulab. 入口の頁の、札まわり：札の動画・画の先読み・ふちのこびっと・上の帯。（mitsulab/js/hello.js から、入口の頁で使う分だけ） */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],yasumu=matchMedia('(prefers-reduced-motion: reduce)').matches,koko=document.currentScript.src;
/* 帯：下へ読むときは隠れ、戻ると出る */
const ob=$('.mt-obi');let sy=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-sy)<6)return;ob.classList.toggle('kakure',y>sy&&y>140&&!$('#mt-nav').classList.contains('aku'));ob.classList.toggle('ue',y<40);sy=y},{passive:true});ob.classList.toggle('ue',sy<40);
/* 冒頭が動き出したあと、手の空いた時に、札の最初の画を軽い順に読んでおく（章へ飛んだ時に空に見えないように） */
if(!navigator.connection?.saveData){const L=$$('.ga[data-kb]').sort((a,b)=>a.dataset.kb-b.dataset.kb).map(e=>$('img',e)),hima=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:900}):setTimeout(f,60);
 const yomu=()=>{const i=L.shift();if(!i)return;if(i.complete&&i.naturalWidth)return yomu();const n=()=>hima(yomu);i.addEventListener('load',n,{once:true});i.addEventListener('error',n,{once:true});i.loading='eager'};
 const hajime=()=>setTimeout(()=>{for(let k=0;k<3;k++)hima(yomu)},1200);document.readyState==='complete'?hajime():addEventListener('load',hajime,{once:true})}
/* 動画が並んでも、画面の動きを1秒60こまに保つ（わけは hayasa.js に） */
if(!yasumu&&!window.HAYASA){const s=document.createElement('script');s.src=new URL('hayasa.js?v=1',koko);document.head.append(s)}
/* 札の動画：見えている間だけ。音なし */
if(!yasumu){const io=new IntersectionObserver(l=>l.forEach(({target:v,isIntersecting:s})=>{if(s){if(!v.src){v.src=matchMedia('(max-width:760px)').matches&&v.dataset.vs||v.dataset.v;v.onplaying=()=>v.classList.add('on')}v.play().catch(()=>{})}else if(v.src)v.pause()}),{threshold:.35});$$('video[data-v]:not(.kyu video)').forEach(v=>io.observe(v))}
/* ふちのこびっと：近づいたら読み、見えている間だけ動く */
{const io=new IntersectionObserver(l=>l.forEach(({target:e,isIntersecting:s})=>{if(s&&!e.dataset.z){e.style.setProperty('--b',`url(${new URL(e.dataset.b,document.baseURI)})`);e.dataset.z=1}e.classList.toggle('iru',s)}),{rootMargin:'240px'});$$('.ko_').forEach(e=>io.observe(e))}
})();
