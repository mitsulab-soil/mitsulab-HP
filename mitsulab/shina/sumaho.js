/* スマホで見せる見本：横に送ると、まんなかの1枚が大きくなって動く（2026-12-24）
   ・トップ：ul.sumaho（中に .gamen）。ul.iku(i) で i 番目へ。まんなかが替わると 'ima' を知らせる。'tome' を受けると止まる
   ・制作ページ：.mo-narabi（PCでは横に3枚。スマホだけ、絵と動画を縦長 assets/sp/・moshi-*-sp に差し替えて横に送る） */
(()=>{'use strict';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,sp=matchMedia('(max-width:700px)');
const hajime=ul=>{
 const L=[...ul.children],top=ul.classList.contains('sumaho'),G=top?L.map(l=>l.querySelector('video')):[],h0=+ul.dataset.hajime||0;let ima=-1,mi=false,tm=still,t=0,sawari=false;
 const f=()=>G.forEach((v,i)=>{if(i===ima&&mi&&!tm&&!document.hidden){if(!v.src)v.src=v.dataset.sp;v.play().then(()=>{const d=()=>v.classList.add('ugoku');v.requestVideoFrameCallback?v.requestVideoFrameCallback(d):d()}).catch(()=>{})}else v.pause()});
 const yoko=()=>ul.scrollWidth>ul.clientWidth+4;
 const miru=()=>{t=0;if(!ul.offsetWidth)return;if(!yoko()){if(ima>=0){L[ima].classList.remove('ima');ima=-1}return}const c=ul.getBoundingClientRect(),m=c.left+c.width/2;let b=0,d=1e9;L.forEach((l,i)=>{const r=l.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-m);if(q<d){d=q;b=i}});if(b===ima)return;ima=b;L.forEach((l,i)=>l.classList.toggle('ima',i===b));f();ul.dispatchEvent(new CustomEvent('ima',{detail:b,bubbles:true}))};
 /* scrollBy だと、となりの1枚で止まる */
 ul.iku=(i,sugu)=>{const c=ul.getBoundingClientRect(),r=L[i].getBoundingClientRect();ul.scrollTo({left:ul.scrollLeft+r.left+r.width/2-c.left-c.width/2,behavior:still||sugu?'instant':'smooth'})};
 ul.addEventListener('scroll',()=>{t=t||requestAnimationFrame(miru)},{passive:true});addEventListener('resize',miru);
 for(const e of['pointerdown','touchstart','wheel','keydown'])ul.addEventListener(e,()=>sawari=true,{passive:true});
 /* となりの1枚を押したら、ひらく前に、まんなかへ */
 L.forEach((l,i)=>l.addEventListener('click',e=>{if(i!==ima&&yoko()&&e.target.closest('a')){e.preventDefault();ul.iku(i)}}));
 new IntersectionObserver(([e])=>{mi=e.isIntersecting;if(h0&&!sawari&&ul.offsetWidth)ul.iku(h0,1);miru();f()},{threshold:top?.2:0,rootMargin:top?'0px':'300px'}).observe(ul);
 document.addEventListener('visibilitychange',f);document.addEventListener('tome',e=>{tm=e.detail;f()});if(h0&&ul.offsetWidth)ul.iku(h0,1);miru()};
/* 制作ページ：縦長の絵と動画へ。横長へもどしたら、もとの絵へ */
const kae=()=>{const s=sp.matches;document.querySelectorAll('.mo-narabi .mo-v').forEach(v=>{const n=(v.dataset.src.match(/moshi-([a-z]+)/)||[])[1],q=`assets/moshi-${n}${s?'-sp':''}`;if(!n||v.dataset.src===q+'.mp4?v=k1226a')return;v.dataset.src=q+'.mp4?v=k1226a';v.poster=q+'.webp?v=k1225y';v.style.background='url('+v.poster+') center/cover';if(v.src){v.removeAttribute('src');v.load()}});
 document.querySelectorAll('.mo-narabi .mo-fuda>a>img').forEach(m=>{const k=(m.getAttribute('src').match(/(?:card-|sp\/)([a-z]+-\d)/)||[])[1];if(!k)return;const q=s||!/^(denki|doboku|kenchiku|setsubi|tosou|zoen)-/.test(k)?`assets/sp/${k}.webp?v=k1224`:`assets/card-${k}.jpg?v=k1228`;if(m.getAttribute('src')!==q)m.src=q})};
const h=()=>{kae();sp.addEventListener('change',kae);const g=document.getElementById('design-industry');if(g)g.addEventListener('change',()=>{kae();const n=document.getElementById('simple');n&&n.iku&&n.scrollWidth>n.clientWidth+4&&n.iku(0)});document.querySelectorAll('.sumaho,.mo-narabi').forEach(hajime);
 /* 直す前と後を、なぞって見くらべる。はじめに一度だけ、ひとりでに動いて見せる */
 document.querySelectorAll('.kurabe').forEach(k=>{const n=k.querySelector('input'),g=()=>k.style.setProperty('--k',n.value+'%');let z=0;n.oninput=()=>{z=1;g()};if(still)return;new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now(),f=now=>{if(z)return;const t=Math.min(1,(now-t0)/2600);n.value=50+38*Math.sin(t*Math.PI*2)*(1-t*.4);g();if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)},{threshold:.6}).observe(k)})};document.readyState==='loading'||document.readyState==='interactive'?addEventListener('DOMContentLoaded',h):h()})();
