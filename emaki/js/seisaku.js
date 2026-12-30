/* © mitsulab. 制作のくわしい頁の実例。押したその時に替わるよう、次の画は先に読んでおく */
(()=>{'use strict';
const $$=(s,e=document)=>[...e.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
$$('.kiru').forEach(k=>{
 const B=$$('button',k),e=k.closest('.e_'),h=e.querySelector('.hito_k'),n=e.querySelector('.na_'),q=e.querySelector('.nani'),G=$$('.kae_ img',e);
 const f=i=>{B.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(n)n.dataset.m=B[i].dataset.m;G.forEach((m,j)=>m.classList.toggle('on',i===j));if(q)q.classList.toggle('on',i===1);if(h)h.textContent=B[i].dataset.t||''};
 B.forEach((b,i)=>b.onclick=()=>f(i));f(Math.max(0,B.findIndex(b=>b.getAttribute('aria-pressed')==='true')))});
/* 手順：一つの区切りをくり返す */
const D=document.querySelector('.dan_');
if(D){
 const B=$$('button',D),e=D.closest('.e_'),V=$$('video',e),h=e.querySelector('.hito_k');let ima=0,mi=false;
 const f=(i,osu)=>{ima=i;B.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));V.forEach((v,j)=>{v.style.visibility=i===j?'':'hidden';if(i!==j)v.pause()});h.textContent=B[i].dataset.t;
  if(!mi)return;for(const v of[V[i],V[(i+1)%V.length]])if(!v.src)v.src=v.dataset.v;
  if(!still||osu){if(V[i].readyState)V[i].currentTime=0;V[i].play().catch(()=>{})}};
 B.forEach((b,i)=>b.onclick=()=>{mi=true;f(i,true)});
 new IntersectionObserver(([x])=>{if(x.isIntersecting===mi)return;mi=x.isIntersecting;if(mi)f(ima);else V[ima].pause()},{rootMargin:'200px 0px'}).observe(e);f(0)}
/* 字をかくす */
$$('.toi>div').forEach(d=>{const b=d.querySelector('button'),v=d.querySelector('video'),t=b.textContent;
 b.onclick=()=>{const a=d.classList.toggle('ake');b.textContent=a?'かくす':t;b.setAttribute('aria-pressed',a)};
 if(!still)new IntersectionObserver(([x])=>{if(x.isIntersecting){if(!v.src)v.src=v.dataset.v;v.play().catch(()=>{})}else v.pause()},{rootMargin:'100px 0px'}).observe(d)});
})();
